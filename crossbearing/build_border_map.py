#!/usr/bin/env python3
"""Bundle named local OSM roads and settlements within 20 km of Lower Saxony."""

import argparse
import base64
import gzip
import json
import math
import re
import textwrap
from collections import defaultdict
from pathlib import Path

import osmium
from shapely import affinity, make_valid, prepare, union_all
from shapely.geometry import LineString, Point, Polygon, shape

LONGITUDE_SCALE = math.cos(math.radians(52.5))
ROAD_TYPES = ("residential", "living_street", "unclassified")
PLACE_TYPES = ("city", "town", "village", "suburb", "hamlet", "locality")


def scaled(geometry, inverse=False):
    factor = 1 / LONGITUDE_SCALE if inverse else LONGITUDE_SCALE
    return affinity.scale(geometry, xfact=factor, yfact=1, origin=(0, 0))


def partition_polygon(path):
    included, excluded = [], []
    with path.open() as source:
        next(source)
        for name in source:
            name = name.strip()
            if name == "END":
                break
            ring = []
            for line in source:
                if line.strip() == "END":
                    break
                x, y = map(float, line.split())
                ring.append((x, y))
            (excluded if name.startswith("!") else included).append(make_valid(Polygon(ring)))
    return union_all(included).difference(union_all(excluded))


def border_band(states_path, netherlands_path):
    features = json.loads(states_path.read_text())["features"]
    states = {f["properties"]["id"]: make_valid(shape(f["geometry"])) for f in features}
    niedersachsen = states["DE-NI"]
    netherlands = partition_polygon(netherlands_path).difference(union_all(list(states.values())))
    neighbours = union_all([netherlands, states["DE-NW"], states["DE-HE"], states["DE-ST"]])
    band = scaled(scaled(niedersachsen).buffer(20 / 111.2), inverse=True).intersection(neighbours)
    prepare(band)
    return band


def packed_line(points):
    last_x = last_y = 0
    result = []
    for x, y in points:
        x, y = round(x * 100000), round(y * 100000)
        if result and (x, y) == (last_x, last_y):
            continue
        result.extend((x - last_x, y - last_y))
        last_x, last_y = x, y
    return result if len(result) > 2 else []


def line_parts(geometry):
    if geometry.geom_type == "LineString":
        yield geometry
    elif hasattr(geometry, "geoms"):
        for part in geometry.geoms:
            yield from line_parts(part)


def extract(path, band, roads, labels, existing_places):
    left, bottom, right, top = band.bounds
    with osmium.io.Reader(str(path)) as reader:
        data_date = reader.header().get("osmosis_replication_timestamp")
    selected = osmium.filter.TagFilter(
        *(("highway", kind) for kind in ROAD_TYPES),
        *(("place", kind) for kind in PLACE_TYPES),
    )
    records = osmium.FileProcessor(str(path)).with_locations().with_filter(selected)
    for feature in records:
        name = feature.tags.get("name")
        if not name:
            continue
        if feature.is_node():
            x, y = feature.location.lon, feature.location.lat
            if not (left <= x <= right and bottom <= y <= top and band.covers(Point(x, y))):
                continue
            if any(abs(x-a) < .01 and abs(y-b) < .01 for a,b in existing_places[name]):
                continue
            kind = feature.tags.get("place")
            labels[feature.id] = [kind, name, round(x * 100000), round(y * 100000)]
        elif feature.is_way() and feature.id not in roads and feature.tags.get("highway") in ROAD_TYPES:
            if feature.tags.get("area") == "yes":
                continue
            coords = [(n.lon, n.lat) for n in feature.nodes if n.location.valid()]
            if len(coords) < 2 or max(x for x, _ in coords) < left or min(x for x, _ in coords) > right:
                continue
            if max(y for _, y in coords) < bottom or min(y for _, y in coords) > top:
                continue
            geometry = LineString(coords)
            if band.intersects(geometry):
                parts = [packed_line(p.simplify(.000035).coords) for p in line_parts(band.intersection(geometry))]
                roads[feature.id] = [line for line in parts if line]
    print(f"{path.name}: {len(roads):,} distinct roads and {len(labels):,} additional place labels so far.", flush=True)
    return data_date[:10]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("html", type=Path)
    parser.add_argument("states", type=Path, help="German state boundaries as GeoJSON")
    parser.add_argument("netherlands", type=Path, help="Geofabrik Netherlands .poly file")
    parser.add_argument("extracts", type=Path, nargs="+", help="Geofabrik OSM PBF files for the four border areas")
    args = parser.parse_args()

    html = args.html.read_text()
    original = re.search(r'(?<=id="offlineData">).*?(?=</script>)', html, re.S)
    if original is None:
        parser.error("Missing offlineData script tag")
    existing_places = defaultdict(list)
    for _, name, x, y in json.loads(gzip.decompress(base64.b64decode(original[0])))["poi"]:
        existing_places[name].append((x/100000,y/100000))
    band = border_band(args.states, args.netherlands)
    roads, labels = {}, {}
    dates = [extract(path,band,roads,labels,existing_places) for path in args.extracts]
    data = {"localRoad": [line for road_id in sorted(roads) for line in roads[road_id]],
            "poi": [labels[key] for key in sorted(labels)], "date": min(dates)}
    compressed = gzip.compress(json.dumps(data,separators=(",",":"),ensure_ascii=False).encode(),mtime=0)
    tag = '<script type="text/plain" id="borderData">\n' + '\n'.join(textwrap.wrap(base64.b64encode(compressed).decode(),120)) + "\n</script>"
    pattern = r'<script type="text/plain" id="borderData">.*?</script>'
    if re.search(pattern, html, re.S):
        html = re.sub(pattern, lambda _: tag, html, count=1, flags=re.S)
    else:
        html = html[:original.end()+len("</script>")] + "\n" + tag + html[original.end()+len("</script>"):]
    args.html.write_text(html)
    print(f"Embedded {len(data['localRoad']):,} road geometries and {len(data['poi']):,} labels ({len(compressed):,} compressed bytes).")


if __name__ == "__main__":
    main()
