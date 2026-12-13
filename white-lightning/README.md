# MOwlSINT White Lightning — lokale Rohdatendestillerie

**Zweck:** E-Mails, First Alerts, Berichte und PDFs in ein textuelles Rohdatendestillat überführen. White Lightning erstellt **kein Lagebild**, keine Zusammenfassung, keine neue Faktenbehauptung und keine KI-Übersetzung.

**Web:** `https://mowlsint.github.io/toolz/white-lightning/`

**Bedienungshilfe direkt im Tool:** [Hilfe im Browser](hilfe.html) · [Versionierte Bedienungsanleitung als Markdown](ANLEITUNG.md). Die Hilfe enthält anklickbare Kapitel für Import, OCR, Ereignisdatum, Artikelgrenzen, Übersetzung und Export.

**Anschluss an Moonshine:** Die erste [Moonshine-Lagebildredaktion (Version 4.4, Testfassung)](../moonshine/) kann White-Lightning-JSON und das markierte Markdown direkt einlesen. [Gemeinsame Bedienungsanleitung](../moonshine/ANLEITUNG.md).

**White Lightning 1.4.0** verwendet [White Lightning Core 1.0.0](CORE.md). Der PDF- und DOCX-Import läuft lokal. Mailabschnitte, Quellenrollen und Datumsherkunft bleiben im Austauschformat erhalten.

Die Outlook-Drag-and-drop-Funktionen aus Version 1.3.1 bleiben verfügbar. Outlook-Dateien können alternativ als MSG oder EML gespeichert und ausgewählt werden.

## Formate

- `.msg`: Microsoft Outlook MSG Compound File; Unicode- und ANSI-Text, MAPI-Sende- und Empfangszeit sowie reguläre Dateianhänge (z. B. PDF).
- `.eml`: RFC-822-Mails einschließlich Multipart-MIME und regulärer Dateianhänge. Komplexes S/MIME/TNEF wird derzeit nicht unterstützt.
- `.pdf`: Text-PDFs via PDF.js 5.4.624 aus dem lokalen Paket. Textspalten werden anhand von Koordinaten als vorläufige Kandidaten getrennt; das ist **keine** verlässliche Einzelartikel-Erkennung. Spaltenübergreifende Überschriften, Tabellen, Mehrspaltenartikel und wechselnde Layouts bleiben prüfpflichtig. Ohne Textschicht bleibt ein OCR-Hinweis.
- `.docx`: Text, Überschriften, Tabellen und Hyperlinks aus unterstützten OpenXML-Dokumenten.
- `.txt`, `.md`, `.html`, `.csv`, `.tsv`, `.json`, `.jsonl`: lokale Texte und strukturierte Meldungen. Bei Markdown können wiederholte `#`/`##`-Überschriften, bei TXT wiederholte explizit nummerierte Meldungsüberschriften und bei beiden `---`-Trennzeilen in **prüfpflichtige** Einzelabschnitte aufgeteilt werden. YAML-Frontmatter und Codeblöcke sind vor dem Trennen geschützt.

Rohdaten, PDF.js und sein Worker bleiben während der Verarbeitung im lokalen Browser. Für die spätere Bearbeitung stehen TXT, Markdown und JSON zur Verfügung.

## Redaktionelle Korrektur von Artikelgrenzen

- Bei einem falsch zusammengefügten Artikel den Rohtext der Meldung öffnen und `[[WL-TRENNEN]]` auf eine **eigene Zeile** zwischen zwei Textteile setzen; dann **Am Marker aufteilen** wählen. Der Trennmarker wird nicht in die Teilmeldungen übernommen.
- Bei einem über Spalten/Seiten aufgeteilten Artikel einen passenden Abschnitt **derselben Quelldatei, Originalsprache und Datensatzart** im Dropdown auswählen und **Ausgewählte Abschnitte zusammenführen** klicken. Die Kombination erfolgt in ursprünglicher Importreihenfolge, **nicht** nach einer automatischen Behauptung, dass beide Teile denselben Artikel bilden.
- Beide Aktionen vergeben neue Meldungs-IDs. Ausgangskennungen stehen in `derived_from_ids`, Fundstellen und Zeitstände aller Quellabschnitte in `source_origins`. Die Daten stehen im JSON; im MD erscheinen Quellabschnitte und ursprüngliche Kennungen.
- Ein bei manueller Teilung zuvor angenommenes Ereignisdatum wird wieder **prüfpflichtig und ohne Wert**; bei Zusammenführung voneinander abweichende Daten werden **ambiguous** und nicht überschrieben.
- Meldungen mit vorhandenen deutschen Übersetzungen müssen vor einer Grenzkorrektur gesichert und die Übersetzung entfernt werden; es erfolgt keine stille Änderung oder Löschung einer Übersetzung.
- **Letzte Teilung / Zusammenführung rückgängig** hält bis zu acht Bearbeitungsschritte lokal im Browser vor. Bei neuem Import oder Löschen der Arbeitsliste verfällt diese Undo-Historie. Vor umfangreicher Redaktion JSON sichern.

## Exportformate und Moonshine-Schnittstelle

- **TXT**: unkompliziertes Textdestillat zum manuellen Kopieren.
- **MD**: lesbarer Markdown-Export mit Überschriften, `<!-- WL_RECORD_START id="..." variant="..." -->` und `<!-- WL_RECORD_END -->` für **jeden Datensatz**, eindeutiger `Meldungs-ID`, Sprachabschnitt A deutsch/B englisch/C ungeklärt, Quelldatei, Seite, Extraktionsart, sämtlichen Datumswerten samt Status und Prüfvermerken. Im Markdown stehen die Originaltexte in variablen Text-Codeblöcken, damit Überschriften innerhalb der Quelle keine neuen Meldungen erzeugen. Vorhandene deutsche Übersetzungen stehen in A, das englische Original bleibt mit **gleicher ID** in B.
- **JSON** (`mowlsint.white_lightning.bundle.v1`): verbindliches, maschinenlesbares Austauschformat für Moonshine und kompatible Anwendungen. Die ursprünglichen Datums- und Herkunftsobjekte samt Kandidaten, Evidenz und Bearbeitungshistorie bleiben vollständig erhalten. Moonshine hält Ereignisdatum, Datumsherkunft und Kontext getrennt.

Die Schnittstellenfestlegung steht in [`MOONSHINE_IMPORT.md`](MOONSHINE_IMPORT.md). Der Export ist weiterhin **kein Lagebild**. MD und TXT können vollständige Artikel enthalten und dürfen nicht ohne entsprechende Rechte verbreitet werden.

## Datumsvertrag v1

| Feld | Zweck | Unbekannte Angabe |
| --- | --- | --- |
| `event_date` | Datum des Sachverhalts mit optionalem Zeitpunkt | `{value:null,status:"unknown"}` |
| `report_date` | Datum der versandten/gemeldeten Nachricht | `{value:null,status:"unknown"}` |
| `reported_at` | Zeitstempel des Mailversands, ISO-8601 UTC | `null` |
| `received_at` | Zeitstempel des Maileingangs, ISO-8601 UTC | `null` |
| `publication_date` | Publikationsdatum einer Quelle | `{value:null,status:"unknown"}` |

Der in `value` gespeicherte Tageswert nutzt `YYYY-MM-DD`. Bei Unsicherheit gelten `unknown`, `partial`, `ambiguous` bzw. `unverified`, ergänzt durch `candidates`, `evidence`, `basis`, `review_required`. **Ein fehlendes Datum wird nie durch das heutige Datum oder den Dateinamen ersetzt.** Die Textausgabe druckt explizite Platzhalter. Manuell korrigierte Daten werden als solche gekennzeichnet. Keine Zeitzone wird erfunden. Bei MSG werden `PR_CLIENT_SUBMIT_TIME` und `PR_MESSAGE_DELIVERY_TIME` getrennt erfasst. Ein PDF-Dokumentkopf gilt ggf. als Publikationsdatum, nicht als Ereignisdatum.

Der JSON-Export (`mowlsint.white_lightning.bundle.v1`) enthält `items` mit Einträgen nach Schema `mowlsint.white_lightning.event.v1` und dient Moonshine, HonkyTonk und Greybook als gemeinsamer Datenvertrag. Die Texte bleiben in der Originalsprache; eine heuristische Sprachkennung ist nur ein Hinweis.

## Grenzen und Prüfsicherheit

- Die Datumsverknüpfung ist konservativ, aber nur heuristisch. Erkannte Ereignisdaten müssen nachgeprüft werden.
- PDF-Spaltenblöcke sind **keine** fertigen Einzelartikel, mehrspaltige Texte benötigen Prüfung. Gescannten Seiten fehlt ohne OCR die Textebene.
- **OCR-Weg:** Bei Scan-PDF im bestehenden MD/PDF-Studio (Link auf der White-Lightning-Oberfläche) lokal OCR ausführen, Markdown exportieren und bei White Lightning importieren. Die OCR des MD/PDF-Studios ist technisch wiederverwendbar, benötigt aber Tesseract.js und Sprachmodelle aus dem Internet. Wenn dienstliche Filter das verhindern, muss die OCR vorher mit einer dienstlich genehmigten Software erfolgen; keine Uploads an unautorisierte Dienste. White Lightning selbst lädt **keine** OCR-Bibliothek und **keine** Sprachmodelle nach.
- Strukturierte Berichte mit wiederholten Eintragsköpfen `[YYYY-MM-DD HH:MM]` werden nur bei mindestens zwei solchen Markern getrennt und können über PDF-Seitengrenzen weiterlaufen. Die Kopfzeit ist ein unbewerteter Meldungs-/Eintragshinweis, **keine UTC- und keine Ereigniszeit**. Dokumentköpfe tragen `record_kind: document_context` und sind ausdrücklich keine Ereignisse.
- `.md` und `.txt` werden ohne externe Bibliotheken geladen; ein fehlender Titel oder eine unsichere Abschnittsgrenze erhält einen Prüfhinweis statt erfundener Fakten.
- Wortgleiche Kopien werden bei passender Herkunft zusammengeführt. Unabhängige Berichte und Updates behalten ihre Identität.
- E-Mail-Footer werden nur in wenigen klaren Fällen entfernt, um keine Fakten zu zerstören.
- MSG mit Verschlüsselung, eingebetteten MSG-Objekten, S/MIME oder TNEF werden nicht vollständig gelesen.
- Nur Dateien verarbeiten, für die eine zulässige Nutzung und lokale Verarbeitung besteht. Bei lizenzierten Zeitungen keine Volltexte in öffentliche Repositories übernehmen.

## Tests

Der [Core-Leitfaden](CORE.md) enthält den Synchronisierungs- und Testbefehl. Die gemeinsamen Regressionsdaten sind synthetisch. Echte MSG-Beispiele können optional lokal über WL_MSG_FIXTURE_DIR geprüft werden.

## Zweisprachiger Ausgabe- und Übersetzungsweg (Version 1.1)

- Abschnitt A des TXT-Exports enthält zuerst deutschsprachige Originalmeldungen und optional manuell eingefügte deutsche Übersetzungen englischer Meldungen.
- Abschnitt B enthält anschließend **alle englischen Originalmeldungen**, auch wenn bereits eine deutsche Übersetzung hinzugefügt wurde. Gleiche `id`: kein neuer, unabhängiger Sachverhalt.
- Abschnitt C enthält Meldungen mit gemischter oder nicht zuverlässig erkannter Sprache zur manuellen Prüfung. Die Sprachzuordnung kann im Browser angepasst werden.
- White Lightning bietet für englische Originalmeldungen **Originaltext kopieren**, **deutsche Überschrift** und **deutschen Text einfügen** an. Dies ist ein manueller Copy/Paste-Workflow mit einem separat zugelassenen **dienstlichen Übersetzungsprogramm**.
- Es werden **keine Übersetzungsprogramme, Browser-Erweiterungen oder Sprachmodelle heruntergeladen** und keine Texte an Übersetzungsdienste gesendet. Auf dem Dienstrechner sind die dort geltenden Regeln zur Weitergabe in die Übersetzungssoftware einzuhalten.
- `translation_de` ist ein optionales Objekt am bestehenden Ereignis: `{title, text, status, method, reviewed}`. `external_unreviewed` bedeutet **extern eingefügt und nicht geprüft**; nur eine bewusste manuelle Prüfung setzt `reviewed`. Das Original bleibt unabhängig davon erhalten.
- Die automatische Sprachkennung ist heuristisch und bei sehr kurzen First Alerts möglicherweise unsicher. Unklare Sprache bleibt als Prüfgruppe erhalten, statt stillschweigend deutsch oder englisch angenommen zu werden.
