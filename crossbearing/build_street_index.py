#!/usr/bin/env python3
"""Embed named OSM roads in the standalone CrossBear HTML (python, osmium, shapely)."""

import argparse
import base64
import gzip
import json
import math
import re
import textwrap
from pathlib import Path

import osmium
from shapely import STRtree, from_wkb, make_valid, points
from shapely.geometry import LineString


def read_extract(path):
    with osmium.io.Reader(str(path)) as reader:
        timestamp = reader.header().get('osmosis_replication_timestamp')
    boundaries, postcodes, roads = [], [], []
    seen_boundaries = set()
    factory = osmium.geom.WKBFactory()
    boundary_filter = osmium.filter.TagFilter(('boundary', 'administrative'), ('boundary', 'postal_code'))
    processor = osmium.FileProcessor(str(path)).with_areas(boundary_filter)
    for feature in processor:
        tags = feature.tags
        if feature.is_area():
            boundary = tags.get('boundary')
            level = tags.get('admin_level')
            name = tags.get('name', '')
            postcode = tags.get('postal_code', '')
            if boundary == 'postal_code' and re.fullmatch(r'\d{5}', postcode):
                item, target = postcode, postcodes
            elif boundary == 'administrative' and name and level in {'6', '8'}:
                item, target = (int(level), name), boundaries
            elif boundary == 'administrative' and level == '4' and name in {'Bremen', 'Hamburg'}:
                item, target = (4, name), boundaries
            else:
                continue
            if feature.id in seen_boundaries:
                continue
            try:
                geometry = from_wkb(factory.create_multipolygon(feature))
            except (RuntimeError, ValueError):
                continue
            if not geometry.is_valid:
                geometry = make_valid(geometry)
            if not geometry.is_empty and geometry.area > 0:
                target.append((geometry, item))
                seen_boundaries.add(feature.id)
        elif (feature.is_way() and tags.get('highway') and tags.get('name') and
              tags.get('highway') not in {'construction', 'proposed', 'platform', 'raceway'} and
              tags.get('area') != 'yes'):
            coordinates = [(n.lon, n.lat) for n in feature.nodes if n.location.valid()]
            if len(coordinates) < 2:
                continue
            line = LineString(coordinates)
            length = line.length
            if length <= 0:
                continue
            midpoint = line.interpolate(0.5, normalized=True)
            roads.append((tags['name'].strip(), midpoint.x, midpoint.y, length, line.bounds))
    return timestamp, boundaries, postcodes, roads


def lookup_regions(coordinates, regions, order):
    result = [''] * len(coordinates)
    if regions:
        tree = STRtree([geometry for geometry, _ in regions])
        ranks = [order(item, geometry.area) for geometry, item in regions]
        best = {}
        origins, matches = tree.query(coordinates, predicate='covered_by')
        for position, region in zip(origins.tolist(), matches.tolist()):
            if position not in best or ranks[region] < ranks[best[position]]:
                best[position] = region
        for position, region in best.items():
            result[position] = regions[region][1]
    return result


def street_entries(boundaries, postcodes, roads):
    coordinates = points([(x, y) for _, x, y, _, _ in roads])
    municipalities = lookup_regions(coordinates, boundaries, lambda item, area: (-item[0], area))
    postal_areas = lookup_regions(coordinates, postcodes, lambda _, area: area)
    groups = {}
    for road, municipality, postcode in zip(roads, municipalities, postal_areas):
        name, x, y, length, (left, bottom, right, top) = road
        place = municipality[1] if municipality else ''
        key = (name, place, postcode)
        group = groups.get(key)
        if group is None:
            groups[key] = (x, y, length, left, bottom, right, top)
            continue
        gx, gy, glength, gleft, gbottom, gright, gtop = group
        if length > glength:
            gx, gy, glength = x, y, length
        groups[key] = (gx, gy, glength, min(left, gleft), min(bottom, gbottom), max(right, gright), max(top, gtop))

    for (name, place, postcode), (x, y, _, left, bottom, right, top) in sorted(groups.items()):
        east_west = max(x - left, right - x) * 111320 * math.cos(math.radians(y))
        north_south = max(y - bottom, top - y) * 111320
        precision = max(25, math.ceil(math.hypot(east_west, north_south) / 25) * 25)
        yield [name, place, postcode, round(x * 100000), round(y * 100000), precision]


def pack_entries(entries):
    street_names = sorted({row[0] for row in entries})
    places = sorted({row[1] for row in entries})
    street_ids = {name: i for i, name in enumerate(street_names)}
    place_ids = {name: i for i, name in enumerate(places)}
    packed = []
    previous_x = previous_y = 0
    for name, place, postcode, x, y, tolerance in sorted(entries, key=lambda row: (row[1], row[3], row[4])):
        packed.append([street_ids[name], place_ids[place], int(postcode or 0), x - previous_x, y - previous_y, tolerance])
        previous_x, previous_y = x, y
    return {'streetNames': street_names, 'places': places, 'entries': packed}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('html', type=Path)
    parser.add_argument('extract', nargs='+', type=Path, help='Geofabrik regional .osm.pbf files')
    args = parser.parse_args()

    timestamps, boundaries, postcodes, roads = [], [], [], []
    for path in args.extract:
        timestamp, municipalities, postal_areas, named_ways = read_extract(path)
        print(f'{path.name}: {len(named_ways):,} ways, {len(municipalities):,} boundaries, '
              f'{len(postal_areas):,} postal areas ({timestamp})', flush=True)
        timestamps.append(timestamp)
        boundaries.extend(municipalities)
        postcodes.extend(postal_areas)
        roads.extend(named_ways)

    entries = list(street_entries(boundaries, postcodes, roads))
    data = {'source': '© OpenStreetMap contributors via Geofabrik',
            'license': 'https://opendatacommons.org/licenses/odbl/1-0/',
            'date': min(timestamps)[:10],
            'columns': ['street', 'municipality', 'postcode', 'longitude_e5', 'latitude_e5', 'tolerance_m'],
            **pack_entries(entries)}
    encoded = base64.b64encode(gzip.compress(json.dumps(data, ensure_ascii=False, separators=(',', ':')).encode(), mtime=0)).decode()
    html = args.html.read_text(encoding='utf-8')
    pattern = r'(?<=<script id="streetData" type="application/octet-stream">).*?(?=</script>)'
    html, count = re.subn(pattern, '\n' + '\n'.join(textwrap.wrap(encoded, 120)) + '\n', html, flags=re.S)
    if count != 1:
        parser.error('Expected one streetData script tag in the HTML.')
    args.html.write_text(html, encoding='utf-8')
    print(f'Embedded {len(entries):,} offline street records ({len(encoded):,} encoded bytes).')


if __name__ == '__main__':
    main()
