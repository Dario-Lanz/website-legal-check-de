# website-legal-check-de

**Website-Check für deutsches Recht als Skill für [Claude Code](https://claude.com/claude-code):** findet Lücken bei Datenschutz, Cookies, Impressum, Preisangaben, Widerruf und Barrierefreiheit. Zu jeder Lücke gibt es Beleg, Priorität und die Behebung gleich dazu.

- **Belegt statt vermutet:** Der Skill lädt die Website wie ein Erstbesucher, der in der Cookie-Abfrage noch nichts angeklickt hat, und hält fest, was wirklich geladen wird: Tracker, Schriften, Cookies, Speicher.
- **Klare Wahl für Besucher:** Bei der Cookie-Abfrage zählt nicht nur, dass es sie gibt. Der Skill meldet, wenn „Ablehnen“ fehlt oder schwerer erreichbar ist als „Akzeptieren“. Er klickt außerdem selbst auf „Ablehnen“ und prüft, ob danach trotzdem Tracker laden, etwa weil im Tag Manager eine Einwilligungsbedingung fehlt. Das Vorher-nachher-Bild zeigt eine Abfrage mit gleichwertigen Knöpfen, kurzem Text zum Zweck und dem Weg zum Widerruf. Farben, Ton und Platzierung bestimmt der Betreiber.
- **Priorisiert:** Priorität 1 heißt sofort erledigen. Dazu gehören kritische Lücken und jede bestätigte Lücke bei Pflichten, die häufig abgemahnt werden (⚠).
- **Direkt umsetzbar:** Schritt-für-Schritt-Anleitungen für Laien, zugeschnitten auf das erkannte System (z. B. WordPress, Shopify, Wix), dazu Textentwürfe, Vorher-nachher-Bilder der korrigierten Stelle, amtliche Quellen und auf Wunsch ein Prompt, mit dem Claude Code oder Codex die Lücken im Code behebt.
- **Berichte in jeder Sprache, eine oder mehrere Websites:** Deutsch und Englisch sind fest eingebaut. Andere Sprachen übersetzt Claude bei der Prüfung, mit einem Hinweis im Bericht. Mehrere Websites lassen sich in einem Aufruf prüfen.
- **Kostenlos und lokal:** Open Source (GPL-3.0). Die Prüfung läuft auf dem eigenen Rechner.

**Technische Prüfung, keine Rechtsberatung.**

## Installation Schritt für Schritt

Für macOS und Linux.

1. **Terminal öffnen.** macOS: Programme › Dienstprogramme › Terminal (oder Cmd+Leertaste, „Terminal“ tippen). Linux: meist Strg+Alt+T. Jeder folgende Befehl wird dort eingefügt und mit der Eingabetaste bestätigt.
2. **Node.js prüfen.** Der Skill braucht Node.js 22 oder neuer.
   ```bash
   node --version
   ```
   Erscheint `v22` oder eine höhere Zahl, weiter mit Schritt 3. Sonst die LTS-Version von [nodejs.org](https://nodejs.org) installieren und das Terminal neu öffnen.
3. **Git prüfen.**
   ```bash
   git --version
   ```
   Erscheint eine Versionsnummer, weiter mit Schritt 4. Unter macOS bietet das System sonst an, die Entwicklerwerkzeuge zu installieren; zustimmen und danach den Befehl wiederholen.
4. **Claude Code installieren**, falls noch nicht vorhanden: Anleitung auf [claude.com/claude-code](https://claude.com/claude-code).
5. **Skill herunterladen.**
   ```bash
   git clone https://github.com/Dario-Lanz/website-legal-check-de.git
   cd website-legal-check-de
   ```
   Danach gibt es im aktuellen Ordner den neuen Ordner `website-legal-check-de`, und das Terminal steht darin.
6. **Bestandteile installieren.** Der zweite Befehl lädt den Browser, mit dem der Skill Websites öffnet (rund 100 MB).
   ```bash
   npm ci --ignore-scripts
   npx playwright install chromium
   ```
   Dabei darf keine Fehlermeldung mit `ERR!` erscheinen.
7. **Skill bei Claude Code anmelden.**
   ```bash
   mkdir -p ~/.claude/skills
   ln -s "$PWD" ~/.claude/skills/website-legal-check-de
   ```
   Den Ordner `website-legal-check-de` danach nicht verschieben, sonst findet Claude Code den Skill nicht mehr.
8. **Erste Prüfung starten.** In den Ordner wechseln, in dem die Berichte landen sollen, Claude Code mit `claude` starten und eintippen:
   ```
   /website-legal-check-de www.beispiel.de
   ```

Updates: Alle drei Monate fragt der Skill selbst, ob er sich aktualisieren soll.

Vor der Prüfung fragt der Skill je Website kurz nach, was entstehen soll:

1. `Fragen und Antworten auf Deutsch oder Englisch? / Questions and answers in German or English? (G/E, Abbruch = beenden / Cancel = quit)`: Sprache der weiteren Fragen und der Antwort.
   Alle drei Monate folgen hier zwei Fragen, jede nur bei Bedarf: `Es gibt eine neue Version des Skills (…). Jetzt aktualisieren? (Y/N, Abbruch = beenden)`, wenn auf GitHub eine neuere Version liegt, und `Seit dem Stand des Skills haben sich … Gesetze geändert (…). Sollen die Rechtsgrundlagen für diese Prüfung aktualisiert werden? (Y/N, Abbruch = beenden)`, wenn eine Schnellprüfung geänderte Gesetze findet oder angekündigte Regeln inzwischen gelten.
   Danach: `In welcher Sprache sollen die Dokumente erstellt werden? (G/E, andere Sprache eintippen, z. B. Französisch, Abbruch = beenden)`: Sprache der PDFs und des Prompts. Bei einer anderen Sprache übersetzt Claude die festen Texte aus der englischen Fassung; die PDFs tragen dann einen Hinweis, dass die Übersetzung von einer KI stammt und nicht von einem Menschen geprüft wurde. Die Dateinamen bleiben englisch. Textentwürfe für die Website bleiben immer deutsch.
2. `PDF Kurzfassung gewünscht? (Y/N, Abbruch = beenden)`
3. `PDF Langfassung gewünscht? (Y/N, Abbruch = beenden)`
   Danach: `Uhrzeit der Prüfung im Dokument angeben? (Y/N, Abbruch = beenden)`: Bei Y steht hinter dem Datum die Uhrzeit (HH:MM).
4. Nur bei Langfassung: `Wurde die Website mit KI (Vibe-Coding) erstellt? (Y/N, U = unbekannt, Abbruch = beenden)`, Antwort Y, N oder U: Bei Y enthält die Langfassung einen Prompt zur Behebung. Bei U entscheidet das erkannte System: Bei einem Baukasten oder CMS gibt es keinen Prompt, sonst schon; die Langfassung nennt das als Annahme.
5. Nur bei KI = Y oder U: `Den Prompt zur Behebung mit KI (Auftrag für Claude Code, Codex o. Ä., steht in der Langfassung) zusätzlich als Textdatei (.txt) speichern? (Y/N, Abbruch = beenden)`
   Danach, nur bei mindestens einem PDF: `Zwischengespeicherte Bilder nach dem Erstellen der Dokumente löschen? (Y/N, Abbruch = beenden)`: Bei Y löscht der Skill erst nach dem Bau und der Prüfung beider PDFs den Ordner `daten/belege/` dieses Laufs; `scan.json` und `report.json` bleiben. Danach lassen sich die PDFs ohne neuen Scan nicht mehr neu bauen.
6. Nur bei Langfassung: `Vorher-nachher-Bilder zu den Befunden in die Langfassung? (Bilder, die zeigen, wie eine korrigierte Stelle aussehen kann, z. B. eine Cookie-Abfrage mit „Alle ablehnen“) (Y/N, Abbruch = beenden)`
7. Als letzte Frage je Website, überspringbar: `Noch besondere Wünsche? Zum Beispiel was besonders untersucht werden soll oder welche Stellen ein Vorher-nachher-Bild bekommen sollen. (Text eintippen, N = keine, Abbruch = beenden)`. Die Wünsche gelten als Anweisung für den Lauf und stehen unter den Annahmen in beiden PDFs und im Prompt.

Nach dem Scan fragt der Skill einmal: `Erkannt: <Angebot>, Kundschaft <…>, <Annahmen>. Stimmt das? (Y = ja, sonst Korrektur eintippen, Abbruch = beenden)`. Eine Korrektur ändert die Annahmen, bevor der Bericht entsteht. Mit „Abbruch“, „abbrechen“, „Cancel“ oder „Stop“ lässt sich der Skill in jeder Frage verlassen.

Gibt es im Arbeitsordner einen höchstens 30 Tage alten früheren Scan derselben Website, fragt der Skill, ob er ihn wiederverwenden soll: Dann prüft er jede Seite kurz auf Änderungen, übernimmt unveränderte Seiten samt Belegfotos und bereits geprüften Befunden, ohne die Fotos zu kopieren oder erneut anzusehen, und scannt nur geänderte Seiten neu. Ist für eine Website keine PDF gewünscht, wird sie übersprungen. Bei mehreren Websites stellt der Skill zuerst alle Fragen und prüft danach eine Website nach der anderen; ist eine nicht erreichbar, macht er mit der nächsten weiter. Bei mehr als fünf Websites fragt er beide Sprachen einmal für alle und dann, ob alle gleich untersucht werden sollen. Bei Ja gelten die übrigen Antworten für alle Websites. Nach der Prüfung fragt er, ob die Dateien (PDF, Textdatei) auch in den Chat sollen; dann lassen sie sich z. B. direkt auf dem Smartphone herunterladen. Ob eine Website an Verbraucher verkauft oder wie groß das Unternehmen ist, leitet er aus der Website ab, lässt es nach dem Scan einmal bestätigen (siehe oben) und nennt die Annahmen im Bericht.

| Eingabe | Wirkung |
|---|---|
| `/website-legal-check-de www.beispiel.de` | Startseite und Unterseiten |
| `/website-legal-check-de https://shop.beispiel.de` | Ebenso für einen Shop oder eine Subdomain |
| `/website-legal-check-de www.beispiel.de mit 40 Unterseiten` | Größere Stichprobe (bis zu 200 zusätzliche Seiten) |
| `/website-legal-check-de www.beispiel.de ohne Tiefenprüfung` | Nur die Stichprobe, ohne Auswertung der Sitemap |
| `/website-legal-check-de seite-a.de; seite-b.de` | Mehrere Websites nacheinander |
| `/website-legal-check-de help` | Kurze Anleitung: Der Skill fragt zuerst nach der Sprache (Deutsch oder Englisch) und erklärt dann Schritt für Schritt, was er kann und was einzugeben ist |
| `/website-legal-check-de` | Dieselbe Anleitung, danach wartet der Skill auf die Adresse |

## Was Sie bekommen

Jede Prüfung erhält einen eigenen Ordner im aktuellen Verzeichnis, `JJJJMMTT_<website>_<SPRACHE>/`, mit Bindestrichen statt Punkten und dem Kürzel der Dokumentsprache, z. B. `20261108_beispiel-de_DE/`. Sonst zeigt macOS Ordner wie `…_beispiel.app` als Programm an. Weitere Prüfungen derselben Website am selben Tag sind Revisionen, auch in einer anderen Sprache: `20261108_beispiel-de_FR_Ref2/`. Die Dateinamen folgen derselben Reihenfolge, z. B. `20261108_beispiel_Kurzbericht_DE.pdf` oder `20261108_beispiel_ShortReport_FR_Ref2.pdf`.

| Datei | Inhalt |
|---|---|
| `JJJJMMTT_<projekt>_Kurzbericht_<SPRACHE>.pdf` | Zum Weiterleiten an die Betreiber der Website: alle Befunde je eine Zeile, nach Priorität gegliedert, mit ⚠-Markierung, Annahmen und kommenden Regeln |
| `JJJJMMTT_<projekt>_Langfassung_<SPRACHE>.pdf` | Klickbares Inhaltsverzeichnis, je Befund eine Seite in fester Reihenfolge: Steckbrief (Priorität, Fundstelle als vollständiger, anklickbarer Link, Kurzbeschreibung, Vorschrift, Beleg, jeweils mit einer Erklärung in einfachen Worten), Abbildungen (Beleg, dann Vorher-nachher-Bild), Schritt-für-Schritt-Anleitung, Textentwurf, Quellen; danach Prüfumfang, kommende und diskutierte Regeln, Abbildungs-, Tabellen- und Quellenverzeichnis, Rechtshinweis |
| `JJJJMMTT_<projekt>_KI-Prompt_<SPRACHE>.txt` | Nur auf Wunsch bei KI-erstellten Websites: Auftrag für Claude Code oder Codex, der alle Befunde ohne Rückfragen im Code behebt; Unbekanntes wird als sichtbarer Platzhalter gesetzt |
| `daten/` | Rohdaten und Belege (Bildschirmfotos, Messwerte), damit sich Befunde nachvollziehen lassen |

Auf Englisch heißen die Dateien `…_ShortReport.pdf`, `…_LongReport.pdf` und `…_AI-Prompt.txt`. Beide PDFs beginnen mit einer festen Kurzerklärung, was im Dokument steht (Sätze zu abgewählten Teilen wie Vorher-nachher-Bildern, Prompt oder Langfassung entfallen), und folgen recherchierten Formatierungsregeln (Tabellenüberschrift oben, Abbildungsunterschrift unten, 11 pt mit 1,5-fachem Zeilenabstand, Flattersatz, Schreibweisen nach DIN 5008). Sie nennen das erkannte System, Skill, Version, die KI-Unterstützung durch Claude (sichtbar und maschinenlesbar in den PDF-Eigenschaften), dieses Repository und dessen Copyright, zeigen daneben einen kleinen QR-Code zum LinkedIn-Profil des Autors, nutzen nur die frei lizenzierte Schrift Source Sans 3 und betten Bildschirmfotos verkleinert ein.

## Wie er arbeitet

1. **Aktualität:** Alle drei Monate schaut der Skill, ob es auf GitHub eine neue Version gibt und ob sich die geprüften Gesetze geändert haben. Er fragt dann nacheinander, ob er sich aktualisieren und ob er die Rechtsquellen neu prüfen soll. Bei Ja zur zweiten Frage ruft er die Quellen neu ab und sucht nach Änderungen bei Gesetzen, Rechtsprechung und Leitlinien; Relevantes fließt in den Bericht ein.
2. **Scan:** Ein Browser ohne Fenster (Playwright/Chromium) lädt die Startseite, die verlinkten Rechtsseiten (Impressum, Datenschutz, AGB, Widerruf, Streitschlichtung, Barrierefreiheit; aus Kopf, Fuß und Navigation, höchstens zwei je Art, immer, auch bei sehr vielen Navigationslinks), alle weiteren Seiten aus Kopf, Fuß und Navigation und bis zu 20 weitere Seiten. Die Belegfotos von Seite und Fußzeile entstehen bei ausgeblendeter Cookie-Abfrage (nur per Sichtbarkeit, ohne Klick), das Foto der Cookie-Abfrage zeigt sie unverändert; ob sie die Rechtslinks der Fußzeile verdeckt hat, hält der Scan fest. Gewöhnliche Navigationsseiten in anderen Sprachen als der Startseite (z. B. `/pl/`, `/fr/` bei einer Startseite unter `/de/`) kommen in der Stichprobe ans Ende. Adressen, die sich nur in Varianten-, Filter-, Sortier- oder Tracking-Parametern unterscheiden (z. B. `attribute_…`, `e-filter-…`, `utm_…`), zählen als eine Seite; Parameter, die den Inhalt wählen (`page_id`, `p`, `product`, `id`), halten Seiten auseinander. Danach ergänzt er aus der Sitemap Seitentypen, die noch fehlen (Produkt, Warenkorb, Kasse, Konto, Kontakt, Blog). Die Barrierefreiheit prüft er mit axe-core. Zum Schluss öffnet er die Startseite zweimal in einer frischen Browser-Sitzung, klickt einmal auf „Ablehnen“ und einmal auf „Akzeptieren“ und zeichnet auf, was danach auf der Startseite und zwei Unterseiten geladen wird, bevorzugt Inhaltsseiten statt Impressum oder Datenschutz. Der Scan endet nach höchstens 20 Minuten (einstellbar mit `--max-minutes`) und schreibt auch dann alle bis dahin geprüften Seiten. Weiterleitungen ins lokale Netz (z. B. `localhost`, `fritz.box`, private IP-Adressen) folgt er nicht, und Service Worker sind gesperrt.
3. **Automatische Prüfung und System-Erkennung:** 35 Prüfpunkte aus einer gepflegten Prüfliste liefern Kandidaten für Befunde. Über 100 bekannte Dienste (Analyse, Werbung, Karten, Zahlung, Terminbuchung, Newsletter, Chat und mehr) erkennt er beim Namen, bei den meisten mit Anbieter und Land. Zusätzlich erkennt der Skill, womit die Website gebaut ist (WordPress mit WooCommerce, Divi oder Elementor, Shopify, Wix, Jimdo, Squarespace, Webflow, TYPO3, Shopware, Framer; für Framer ohne belegte Klickwege, die Anleitungen bleiben allgemein).
4. **Kontrolle:** Ein Skript (`scripts/evidence.mjs`) bündelt alle Belege, Prüflisteneinträge und Quellenangaben in einer Übersicht und legt einen Entwurf von `report.json` mit allen mechanischen Angaben an (`scripts/report-skeleton.mjs`). Claude prüft jeden Kandidaten anhand der Belege, verwirft Fehlalarme, vergibt Priorität und ⚠-Markierung, trifft Annahmen zum Geltungsbereich und schreibt die Anleitungen so, dass die Person, die die Änderung macht, sie ohne Rückfrage umsetzen kann, für das erkannte System mit Klickwegen aus dessen offizieller Hilfe (Stand und Quelle je System in `references/platforms.md`); wo die Hilfe nichts belegt, bleiben die Schritte allgemein.
5. **Quellen:** Jede zitierte amtliche Quelle wird während der Prüfung erneut abgerufen (`scripts/check-sources.mjs`, zunächst normal, bei Sperren mit dem Headless-Browser); nicht erreichbare werden nicht zitiert.
6. **Berichte:** Ein Skript erzeugt aus einer Datendatei die gewünschten PDFs und den Prompt, alle in derselben Reihenfolge.

## Was er prüft

- Impressum und Datenschutzerklärung auf jeder Seite erreichbar (§ 5 DDG, Art. 13 DSGVO)
- Impressum: Rechtsform ohne Vertretungsberechtigte oder Registernummer, Kammerberufe ohne Kammer, veralteter Verweis auf § 5 TMG (§ 5 DDG)
- Datenschutzerklärung: fehlende Pflichtangaben wie Speicherdauer, Rechte der Betroffenen oder Beschwerderecht, nicht genanntes Cookie-Tool (Art. 13 DSGVO)
- Tracker, Schriften, Videos, Cookies und Speicher vor der Einwilligung; Cookie-Banner ohne gleichwertiges „Ablehnen“ (§ 25 TDDDG)
- Tracker und Cookies nach dem Klick auf „Ablehnen“ (§ 25 TDDDG); Pings von Google Consent Mode nach dem Ablehnen (`gcs=G100`) als Hinweis zum Prüfen, weil ihre Bewertung nicht abschließend geklärt ist
- Shopify-Shops: Apps, die noch als Script Tag laden und ab 1. März 2027 still wegfallen; Vorrang hat eine Cookie-Abfrage, die so eingebunden ist, weil Tracker im Theme dann ohne Einwilligung laden würden
- Dienste, die nach dem Klick auf „Akzeptieren“ laden, aber in der Datenschutzerklärung fehlen (Art. 13 DSGVO)
- HTTPS, gemischte Inhalte, Formulare über http
- Preisangaben mit Mehrwertsteuer und Versand (PAngV), Bestellknopf (§ 312j BGB), Kündigungsknopf (§ 312k BGB), Online-Widerrufsfunktion (§ 356a BGB), Verbraucherstreitbeilegung (VSBG), veraltete Links zur EU-OS-Plattform, Herstellerangaben (GPSR)
- Barrierefreiheit (WCAG 2.1 A/AA) und Erklärung zur Barrierefreiheit (BFSG)
- Hinweise zu Chatbots (KI-Verordnung), Inhalten von Nutzern (DSA), Newslettern und Umweltaussagen (UWG)
- Vorbehalt gegen KI-Training und Text- und Data-Mining, der nur in Worten im Impressum, in den AGB oder in der Datenschutzerklärung steht, ohne maschinenlesbare Form (§ 44b UrhG); welches Format genügt, ist gerichtlich noch offen
- Buchungs-Widgets (z. B. Calendly, Doctolib) als Hinweis zum Bestellknopf, wenn Buchungen dort bezahlt werden
- Kommende und diskutierte Regeln in einem eigenen Kapitel

Dazu kommen 22 Punkte, die sich von außen nicht prüfen lassen (z. B. Verträge zur Auftragsverarbeitung); sie stehen als Fragen an die Betreiber im Bericht.

## Grenzen

- **Keine Rechtsberatung.** Der Skill beschreibt technische Beobachtungen und den allgemeinen rechtlichen Zusammenhang, er bewertet nicht den Einzelfall. Textentwürfe sind allgemeine Vorlagen und müssen vor der Veröffentlichung geprüft werden.
- Nicht geprüft werden Seiten hinter einer Anmeldung, der letzte Schritt einer Bestellung, interne Abläufe und Verträge.
- Wer fremde Websites gegen Bezahlung prüft, sollte selbst klären, ob das Rechtsdienstleistungsgesetz (RDG) berührt ist.

## Mitmachen

Fehlalarme, übersehene Lücken oder geänderte Rechtslage bitte als [Issue](https://github.com/Dario-Lanz/website-legal-check-de/issues) melden, am besten mit Prüf-ID, betroffener Seite und Quelle.

## Entwicklung

```bash
npm test
```

Die Tests prüfen lokale Testseiten (eine mit eingebauten Lücken, eine ohne) und greifen nie auf das Internet zu. Die Prüfliste (`references/checklist.md`), die Quellen (`references/sources.md`) und die kommenden Regeln (`references/upcoming.md`) tragen ein Stand-Datum; Änderungen werden nach `references/update.md` eingepflegt. Zum Ende jedes Quartals aktualisiert sich der Skill selbst: neue Gesetze und Leitlinien, Prüfung der Quellen, Fehlersuche. Neue Funktionen schlägt er nur vor, veröffentlicht wird nur, wenn alle Tests und Sicherheitsprüfungen bestehen. Jede veröffentlichte Version wird vor der Installation mit [SkillSpector](https://github.com/NVIDIA/skillspector) von NVIDIA auf Sicherheitsrisiken geprüft (statische Prüfung ohne KI-Analyse); jede Meldung wird einzeln bewertet. Die Dateien des Skills selbst sind auf Englisch, alle Ausgaben für Nutzer auf Deutsch.

## Lizenz

Copyright (C) 2026 Dario Lanz

Code und Texte dieses Projekts entstehen mit Unterstützung von Claude (KI); der Autor verantwortet sie.

Dieses Programm ist freie Software: Sie können es unter den Bedingungen der GNU General Public License, wie von der Free Software Foundation veröffentlicht, weitergeben und/oder verändern, entweder gemäß Version 3 der Lizenz oder (nach Ihrer Wahl) jeder späteren Version (GPL-3.0-or-later). Es wird ohne jede Gewährleistung bereitgestellt. Den vollständigen Lizenztext enthält [LICENSE](LICENSE).

Die erzeugten Berichte und PDFs sind keine Bearbeitung des Programms; für sie gilt die GPL nicht. Mitgenutzte Bausteine behalten ihre eigenen Lizenzen (u. a. Playwright: Apache-2.0, axe-core: MPL-2.0, Paged.js und pdf-lib: MIT, Schrift Source Sans 3: SIL Open Font License 1.1).
