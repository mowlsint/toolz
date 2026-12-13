# White Lightning Core 1.0.0

Toolz verwaltet die Referenz. HonkyTonk und LG_Generator liefern denselben Kern im Anwendungsverzeichnis white-lightning aus. Die Dateien in core-manifest.json sind über SHA-256 gebunden. Die Anwendungen starten aus einer lokalen Kopie, von ihrer jeweiligen Domain oder im Build-Paket des Projekts.

## Verarbeitung

- wl-dates.js validiert Kalender, Zeitzonen und Datumsrollen. Tagesdaten bleiben in der angegebenen Kalenderperspektive erhalten. Bei belegtem Offset enthält timestamp zusätzlich den UTC-Zeitpunkt. Mehrdeutige Tages- und Monatsreihenfolgen sowie Kurzjahre bleiben offen. Adress-, URL- und Diagnosebestandteile werden bei der Datumssuche ausgeblendet.
- wl-mail.js und wl-msg.js lesen Outlook-MSG, EML, MIME und weitergeleitete Nachrichten. Anhänge und technische Abschnitte behalten ihre Fundstelle. Episoden von DataMinr, First Alert und Talkwalker erhalten eigene Aussagen und Quelllinks, soweit Segmentgrenzen im Material erkennbar sind.
- wl-document.js und wl-files.js extrahieren Text aus PDF, DOCX, Markdown, HTML und Klartext. PDF.js 5.4.624 ist mit Lizenz lokal enthalten. DOCX nutzt den XML-Parser des Browsers und DecompressionStream für ZIP-Teile.
- wl-ingest.js liest auch CSV/TSV, JSON/JSONL, HonkyTonk-Markdown und kompatible VoodooWhiskers- und Magic-Paws-Meldungsexporte. Die Auswahl für den Prompt verwendet nur Meldungskandidaten. Kontext, technische Ausschlüsse und durch Einstellungen zurückgestellte Einträge sind lokal einsehbar.
- wl-evidence.js bewertet Quellzuordnung und technische Lesbarkeit getrennt von Themenbezug und Verifikationsstatus. Behörden-Domain, Mailabsender, Weiterleitung und Aggregator beschreiben unterschiedliche Rollen. Die Einstufungen sind lokale Heuristiken. Original-URLs werden erhalten. Für Vergleichsschlüssel werden bekannte Trackingparameter entfernt.
- Das Dublettenverfahren prüft Text, Quell- und Zeitbezug und vorhandene Schiffsidentifikatoren. Identische Kopien, Mehrfachübermittlungen und identische Syndication-Texte mit hinreichender Länge können gruppiert werden. Unabhängige Quellen und erkennbare Updates bleiben als eigene Datensätze mit prüfpflichtigem Bezug erhalten.

## Datenvertrag und Migration

Das Austauschformat bleibt "mowlsint.white_lightning.bundle.v1". "core_version" kommt zur Versionsangabe hinzu. Die bestehende Struktur "items[]" und die Meldungskennungen älterer JSON-Bundles bleiben lesbar. Meldungskandidaten, Dokumentkontext und technische Ausschlüsse stehen im Feld "record_kind". Originaltitel, Originaltext, Sprache, URLs, Fundstelle und übernommene Bearbeitungshistorie bleiben im JSON. Dubletten bewahren ihre Herkunft unter "duplicate_sources".

"event_date", "publication_date", "update_date", "report_date", "sent_date", "received_date", "import_date" und "export_date" haben eigene Felder. Ein Exportzeitpunkt wird nur als Exportmetadatum ausgewertet. Das JSON bewahrt Evidenz, Rohwert, Zeitzone, Parse-Status und lokale Prüfhinweise. TXT und markiertes Markdown bleiben lesbar. Moonshine stellt Kontext und technische Ausschlüsse zur Sichtung bereit. Vorhandene Übersetzungen bleiben mit dem Original verknüpft.

## Synchronisieren und prüfen

Den Kern zuerst in Toolz ändern und bei veröffentlichten Änderungen seine Version aktualisieren. Anschließend das Manifest im Toolz-Checkout neu erzeugen, die Dateien synchronisieren und die drei Manifeste und Dateihashes vergleichen.

~~~sh
node white-lightning/sync-core.mjs stamp
node white-lightning/sync-core.mjs sync ../HonkyTonk/white-lightning ../LG_Generator/white-lightning
node white-lightning/sync-core.mjs check ../HonkyTonk/white-lightning ../LG_Generator/white-lightning
node --test white-lightning/tests/*.cjs moonshine/tests/test.cjs docs/check-guides.cjs geo-converter/tests/converter.test.cjs
~~~

Die beiden Verbraucher führen denselben synthetischen Testbestand in ihren bestehenden Prüfbefehlen aus. Für den PDF.js-Neubau dienen die beiden Dateien aus legacy/build des festgelegten npm-Tarballs als Eingang. Esbuild 0.28.1 bündelt sie mit browser, ES2022, IIFE und inline erhaltenen Lizenzkommentaren unter den globalen Namen pdfjsLib und pdfjsWorker. Die Ausgaben und die Lizenzdatei werden mit dem Kern versioniert.

## Datenschutz und Grenzen

White Lightning verarbeitet Dateien bis 40 MB je Eingabe lokal. PDFs brauchen eine Textschicht. Scans benötigen vorab OCR in einem zugelassenen Werkzeug. Verschlüsselte E-Mails, OLE-Objekte in MSG, TNEF, proprietäre Outlook-Drag-Daten und PDF-/DOCX-Sonderfälle können eine erneute lokale Konvertierung erfordern. Abweichende Alert-Vorlagen, uneindeutige Quellen und unklare Artikelgrenzen bleiben Gegenstand der Sichtung. Die Browserläufe verwenden synthetische Dateien. Die optionalen privaten MSG-Tests laufen nur bei lokaler Angabe eines Fixture-Verzeichnisses.

Die Anwendung lädt Scripts und PDF-Worker aus ihrem eigenen Paket. Die drei Oberflächen erlauben das bewusste lokale Kopieren und Exportieren der Ergebnisse. Datenschutzgrenzen der davon getrennten Karten-, Freigabe- und Versandfunktionen gelten weiterhin.
