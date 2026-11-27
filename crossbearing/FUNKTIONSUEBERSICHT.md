# CrossBear / KreuzPeilo · Funktionsübersicht für die Polizei

**Version 1.2.0 · 27. November 2026**

CrossBear unterstützt die Aufnahme, Auswertung und Dokumentation visueller Drohnensichtungen. Zwei oder mehr Beobachtende erfassen ihren jeweiligen Standort, eine rechtweisende Peilung und die Zeit. Die Anwendung stellt die Beobachtungen auf einer Karte dar und schätzt aus den Peilrichtungen eine horizontale Position. Sie lässt sich beispielsweise bei Streifenmeldungen, bei Veranstaltungen oder an einer Landesgrenze einsetzen. Die Rechner funktionieren mit der heruntergeladenen HTML-Datei offline.

## Ablauf anhand einer Übungslage

1. Zwei Streifen melden eine Drohne nahe einem Sportplatz. Jede Streife erfasst ihren Standort, den Zeitpunkt, die Peilung und die erkennbaren Merkmale. Standort und Peilung können über die Karte oder aus einer Meldung übernommen werden.
2. Beide geben die Unsicherheiten ihrer Peilungen an. KreuzPeilo zeigt Peillinien, den geschätzten Schnittpunkt, die Empfindlichkeitsellipse und bei geschlossener Geometrie den gemeinsamen Bereich der Peilsektoren.
3. Bei einer horizontalen Entfernung von 200 m und einem gemessenen Winkel von 10° ergibt der Höhenwinkelrechner rund 35 m über Augenhöhe. Die Daumenmethode kann die sichtbare Breite mit manueller Entfernung oder einer Entfernung aus der Kreuzpeilung schätzen.
4. Die Streifen speichern die Beobachtungen und die Analyse für den Vorgang. Falls eine Aufzeichnung aus einem bauartgeeigneten Remote-ID-Empfänger vorliegt, lässt sich ihre Spur als eigene Datenquelle lokal abgleichen.

Ordne Beobachtungen zum selben Ereignis derselben Peilrunde zu. Pro Beobachter-ID kannst du Peilung 2 und 3 ergänzen. Der Standort wird aus der vorherigen Peilung übernommen und kann für jede Peilung separat geändert werden. „Jetzt“ übernimmt den aktuellen Zeitpunkt in der gewählten Zeitbasis. Die optionalen Objekthöhen über Grund (AGL) und über mittlerem Meeresspiegel (AMSL) werden dokumentiert.

## Funktionen und Stand

| Funktion | Stand in 1.2.0 | Bedienung und Grenzen |
| --- | --- | --- |
| Kreuzpeilung | Implementiert | Zwei bis 30 Beobachtungen mit rechtweisenden Peilungen. Standortwahl per Klick, Koordinate, eingebetteter Suche oder Geräteposition. Eine Karte mit verschiebbaren Griffen stellt die Peilungen dar. Die Analyse gewichtet die Strahlen anhand der Eingabeunsicherheit. |
| Peilunsicherheit und Schnittbereich | Implementiert | Unsicherheitswinkel pro Beobachtung mit Vorschlägen ±2°, ±5° und ±10°. Fehlende Winkel gehen mit ±3° in die Rechnung ein. Der gemeinsame Bereich nutzt die Winkel bei festen Standorten. Ein offener, leerer oder flächenloser Schnitt wird gemeldet. Die Empfindlichkeitsellipse berücksichtigt zusätzlich die Standorttoleranz. |
| Geometrie- und Zeitwarnungen | Implementiert | Die Analyse nennt den besten Schnittwinkel, die größte Basis, Zeitunterschiede und seitliche Abweichungen. Unter 8° Schnittwinkel oder unter 10 m Basis gibt sie keine Positionsschätzung aus. Zwischen 8° und 20° warnt sie vor empfindlicher Geometrie. Der regionale Berechnungsbereich beträgt maximal 100 km. |
| Sichtbare Breite per Daumenmethode | Implementiert | Daumenmaße speichern, Daumenanteil auswählen oder frei eingeben, optional eine Spanne eingeben. Entfernung manuell oder aus einem gültigen Peilresultat. Ein verlässlicher Höhenwinkel oder eine bekannte Höhendifferenz zum Auge erlaubt den Übergang zur Schrägentfernung. Die Rückrechnung schätzt die Entfernung bei bekannter sichtbarer Breite. |
| Daumensprung und Handwinkel | Implementiert | Der Daumensprung verwendet zwei Augen und einen stationären Bezug zur groben Entfernungsschätzung. Die Handwinkelskala wandelt eine persönliche Finger- oder Handbreite in einen Winkel um. Beide Verfahren haben eigene Einsatzbeispiele und sind über ein lokales Kalibrierprofil einstellbar. |
| Höhenbestimmung mit Referenzobjekt | Implementiert für sichtbare Ober- und Unterkanten | Bekannte Höhe und zwei horizontale Distanzen unterstützen den Vergleich, etwa zwischen Gebäude und Mast. Mit Geländehöhen kann das Werkzeug den Geländebezug berücksichtigen. Für die Flughöhe einer frei fliegenden Drohne ist der Höhenwinkel die passende Berechnungsfunktion. |
| Höhenwinkel und Entfernung | Implementiert | Höhenwinkel und horizontale Entfernung ergeben die Höhe relativ zum Auge. Mit passendem Geländebezug sind Höhe über mittlerem Meeresspiegel (AMSL) und über Grund (AGL) möglich. Die Rückrichtung nutzt einen gemessenen vertikalen Sehwinkel und die bekannte Höhe eines festen Referenzobjekts. Weitere Entfernungshilfen sind Strichbild, Daumensprung, Horizont und Versegelungspeilung. |
| Flugrichtung und Geschwindigkeit aus Sichtungen | Fehlt | Die Anwendung zeigt importierte Flugspuren. Sie berechnet aus zwei zeitlich getrennten eigenen Sichtungen weder eine Bewegungsrichtung noch eine Geschwindigkeit. Die vorhandene Versegelungspeilung betrifft eine **bewegte Beobachtungsperson und einen festen Bezugspunkt**. |
| Beobachtungsprotokoll und Herkunft der Werte | Implementiert, mit Grenzen | Je Beobachtung Standort mit Quelle, Peilung, Zeit, optionale Messwerte und Freitext. Für die Peilung sind „Gemessen“, „Geschätzt“ und „Berechnet“ wählbar. Rohdaten und geometrische Auswertung stehen getrennt im Bericht. Ergebnisse aus den separat geöffneten Rechnern werden bei Bedarf als Notiz übernommen. |
| Ortszeit und UTC | Implementiert | Eingabe beginnt in der Zeitzone des Geräts. Umschalten auf UTC erhält den erfassten Zeitpunkt. Die Exportzeit der Beobachtung ist UTC. Ursprüngliche Zeiteingabe, gewählte Zeitbasis und Gerätezeitzone werden für neue Eingaben zusätzlich festgehalten. Bei mehrdeutiger Zeit während der Zeitumstellung UTC verwenden. |
| Geografische und projizierte Koordinaten | Implementiert | Dezimalgrad mit Komma oder Punkt, Grad und Dezimalminuten (DDM), Grad/Minuten/Sekunden (DMS), UTM, MGRS/UTMREF, deutsches Gauß–Krüger (DHDN, Streifen 2–5), Maidenhead sowie Plus Codes. Verkürzte Plus Codes brauchen einen Orts- oder Koordinatenbezug. Bei mehrdeutigen Formaten gezielt das Eingabeformat wählen. |
| Straßen- und Ortssuche | Teilweise | 181.984 eingebettete OSM-Straßeneinträge für Niedersachsen, Bremen und Hamburg, Datenstand 26.11.2026. Ein Treffer zeigt einen näherungsweisen Punkt an der Straße. Eigene Hausnummerndaten können als Adressdatei importiert werden. what3words wird über den ausdrücklich geöffneten Fremddienst aufgelöst. |
| Offline-Karte | Implementiert, regional | Die eingebettete Vektorkarte umfasst Niedersachsen, Bremen, die Deutsche Bucht und benachbarte Küstengebiete. Die vier ergänzten Grenzbereiche umfassen bis etwa 20 km jenseits der Landesgrenze in den Niederlanden, Nordrhein-Westfalen, Hessen und Sachsen-Anhalt. 145.594 Linien benannter Ortsstraßen und 3.116 zusätzliche Ortsnamen werden ab Kartenzoom 12 angezeigt. Die Grenzdaten erweitern die Kartendarstellung. Die Straßensuche verwendet ihren bisherigen regionalen Index. |
| Online-Karten, Luftbilder und Seezeichen | Implementiert, netzabhängig | OpenStreetMap, OpenTopoMap und Esri World Imagery sind als Grundkarten umschaltbar. Seezeichen von OpenSeaMap können einzeln zugeschaltet werden. Eingebettete maritime Orientierungspunkte gehören weiterhin zur regionalen Vektorkarte. |
| dipul | Implementiert, netzabhängig | Der WMS zeigt aktuelle UAS-Gebiete in Deutschland und ab bestimmten Zoomstufen ergänzende Gebietstypen. Historische Sperrungen, im Ausland geltende Regeln und die Rechtmäßigkeit eines konkreten Flugs werden damit nicht ermittelt. |
| Aktueller und historischer Luftverkehr | Teilweise | ADSB.lol kann als externer Kartenaufruf oder als Replay zum gewählten Sichtungszeitpunkt geöffnet werden. Weitere Dienste sind verlinkt. Die Kartenansicht der HTML-Datei zeigt lokal importierte Tracks. Es gibt keinen integrierten Live-Feed und keinen automatischen Archivabruf. |
| Import aus Detektionsanwendungen | Implementiert für unterstützte Dateien | DroneScout/Remote ID per GPX oder kompatiblem CSV, Flugspuren als KML, CSV, GeoJSON oder JSON einschließlich readsb. Gzip benötigt Browserunterstützung. Maximal 8 MiB je Trackdatei, 12 Dateien pro Auswahl, 50.000 Trackpunkte insgesamt. Der Abgleich verwendet bei vorhandener Zeit ein Fenster von ±5 Minuten und einen wählbaren Umkreis. |
| Import und Export von Beobachtungen | Implementiert | Beobachtungen als JSON, CSV oder GeoJSON. Separate lokale Importe für Adressen und GeoJSON-Kartenoverlays, Kalibrierprofil als JSON. Importierte Beobachtungen werden zur Neuberechnung geöffnet. |
| Karte und Dokumentation exportieren | Implementiert, je nach Ansicht | Beobachtungsbericht über den Browser-Druckdialog als PDF, Beobachter und Ergebnisgeometrien als GeoJSON. Karten-PNG bei geladenen Flugspuren über „Flugverkehr“ mit Offline-Grundkarte. Offline-OSM-Vektoren und Straßenverzeichnis sind separat exportierbar. |
| Download und mobile Nutzung | Implementiert | Über „Export → Eigenständige HTML herunterladen“. Die rund 11,3 MB große Datei enthält Oberfläche, Berechnungen, Karte, Straßenindex und benötigte Bibliotheken. Bedienung am Rechner und auf schmalen Bildschirmen. Lokale Profile setzen Browser-Speicherzugriff voraus. |

## Einordnung der Schätzwerte

- **Zeit:** Die Peilung setzt dasselbe Objekt und annähernd dieselbe Position zu den jeweiligen Beobachtungszeiten voraus. Schon wenige Sekunden können bei einer bewegten Drohne relevant sein.
- **Richtung:** Rechtweisende Peilung bezieht sich auf geografisch Nord. Bei einer magnetischen Ablesung müssen Deklination und Instrumentfehler berücksichtigt werden.
- **Fläche:** Die Peilsektoren zeigen die Folgen der eingegebenen Winkel. Die Ellipse zeigt die Empfindlichkeit gegenüber Positions- und Peilfehlern. Sie gibt keine statistische Aufenthaltswahrscheinlichkeit an. Unbekannte systematische Fehler oder falsche Zuordnungen können außerhalb beider Darstellungen liegen.
- **Höhe und Breite:** Der Höhenbezug gehört zum Wert. Die Daumenmethode beschreibt die sichtbare Breite aus einer Blickrichtung. Bei Dunkelheit begrenzen Ausrichtung, Entfernung und die Lage der Positionslichter die Aussagekraft. Eine Modellidentifizierung ist daraus nicht möglich.
- **Spuren:** Ein passender Track ist ein Anhaltspunkt. Empfangslücken, fehlende Kennungen und Zeitfehler sind möglich. Die Anwendung erfasst selbst keine Funksignale und kann aus fehlenden Tracks keine Aussage über die Anwesenheit einer Drohne ableiten.

## Datenverbindungen

| Aktion | Verbindung und übertragener Kontext |
| --- | --- |
| Offline-Vektorkarte, Kreuzpeilung, Daumenmethode, Suche und lokale Dateiimporte | Datenverarbeitung im Browser. Rechner und Standardeinstellung der Offline-Karte stellen keine Karten- oder Analyseanfragen. Beobachtungen bleiben bis zum Export in der Sitzung. Kalibrierwerte können im Browser gespeichert werden. |
| Online-Grundkarte oder Seezeichen auswählen | Kartenkacheln für die sichtbare Region von OpenStreetMap, OpenTopoMap, Esri oder OpenSeaMap. Sichtbarer Ausschnitt, Zoom und übliche HTTP-Verbindungsdaten sind für den Anbieter erkennbar. |
| dipul aktivieren | WMS-Anfrage an uas-betrieb.de mit Kartenausschnitt, Bildgröße und ausgewählten Themen. |
| ADSB.lol-Replay öffnen | Der Browser öffnet den Fremddienst mit Zeit und ungefährem Kartenmittelpunkt. Andere verlinkte Drittangebote öffnen auf Aktion der Person. |
| what3words öffnen | Der Browsereintrag mit den drei Wörtern wird im offiziellen Fremddienst geöffnet. Die GPS-Koordinaten können anschließend in CrossBear übernommen werden. |
| Geräteposition anfordern | Die Position kommt über den Standortdienst des Browsers nach Freigabe. Dessen Verhalten und Netzwerkzugriffe hängen von Gerät und Browser ab. |

Die Kartendaten stammen unter anderem von OpenStreetMap (ODbL 1.0) und Marine Regions/VLIZ (CC BY 4.0). Der ergänzte Grenzausschnitt basiert auf Geofabrik-Auszügen vom 26.11.2026. Die HTML-Datei enthält die Kartenattribution und Quellen in der integrierten Hilfe.
