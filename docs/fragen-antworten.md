# Fragen und Antworten

Rückfragen an den Nutzer und seine Antworten. Neue Rückfragen werden sofort mit „offen“ eingetragen; nach der Antwort wird die Zeile auf die Antwort umgestellt (Nutzer 27.11.2026, übernommen aus website-general-check nach Regel 86a).

| Nr | Frage | Antwort |
|---|---|---|
| 84 | Reihenfolge in jedem Befund der Langfassung | a) Profil → Abbildungen (Beleg, dann Vorher-nachher-Bild) → „So gehen Sie vor“ → Textentwurf → Quellen (W-005) |
| 85 | Wie umsetzungsorientiert wird die Langfassung? | a) Jedes Kapitel mit Zwecksatz, Listen im „Prüfumfang“ gekürzt (W-006) |
| 86 | Welche Entscheidungen gelten automatisch für beide Skills? | a) Entscheidungen zur Form gelten für beide, Prüfungen, Quellen und Prioritäten bleiben getrennt |
| 87 | Mock-up ganzer Seiten auch in diesem Skill? | a) Nein, nur Vorher-nachher-Bilder einzelner Stellen |
| 88 | Leitgedanke und „Angebot und Kundschaft“ auch hier? | a) Nur die Bestätigung von Angebot, Kundschaft und Annahmen zum Umfang, kein Leitgedanke (W-009) |
| 89 | Was passiert mit der angefangenen v1.20.0-Arbeit? | a) Wird mitgenommen und mit v1.20.0 veröffentlicht |
| 90 | Recherche zu § 44b UrhG (KI-Crawler-Sperre als Nutzungsvorbehalt) | b) Erst recherchieren, dann entscheiden (W-004) |
| 91 | Kürzung der zwei Listen im „Prüfumfang“ | a) Prüfpunkte ohne Befund in einer Zeile, verworfene Treffer je ein Satz (W-006) |
| 92 | Wortlaut der Bestätigungsfrage nach dem Scan | a) „Erkannt: <Angebot>, Kundschaft <…>, <Annahmen>. Stimmt das? (Y = ja, sonst Korrektur eintippen, Abbruch = beenden)“ (W-009) |
| 93 | Lokale Testumgebung: Testserver | a) Vom Nutzer eingerichtet |
| 94 | Weg für den Push zu GitHub | b) Bestehender Weg bleibt |
| 95 | Wie geht der Skill mit § 44b UrhG um? | a) Hinweis mit Priorität 3 ohne Abmahnmarker, wenn ein Vorbehalt nur in Worten steht (URH-01) |
| 96 | Lokale Testumgebung: Browser-Tests | Beantwortet; ersetzt durch F-0123 |
| 97 | Wunsch nennt Stelle für Vorher-nachher-Bild, Frage 6 ist N | a) Der Wunsch gewinnt, das Bild wird erstellt (nur Langfassung) |
| 98 | „Anzahlung“, „Vorauszahlung“, „Barzahlung“ als Zahlungswörter bei Buchungs-Widgets | a) Ja, zählen mit |
| 99 | Regel für deutsche Kurztitel in die Projekt-CLAUDE.md | a) Ja, eingetragen |
| 100 | Regel zu dieser Datei in die Projekt-CLAUDE.md | a) Ja, eingetragen |
| 101 | Ältere Rückfragen 1 bis 83 nachtragen | b) Nein, die Datei beginnt mit Frage 84 |
| 115 | Eingebettete Buchungs-Widgets bei der Prüfung der Bestellschaltfläche | a) Ein sichtbarer Rahmen eines bekannten Buchungsdienstes gibt einen Hinweis mit dem Namen des Dienstes |
| 116 | Wann zählt ein Buchungs-Widget? | a) Nur auf einer Website mit Preisen oder mit Zahlungswörtern im Seitentext außerhalb von Fußzeile und Cookie-Banner |
| 117 | Produktdaten (schema.org Product) als Erkennungsmerkmal | a) Eine Seite mit Product-Daten gilt als Produktseite, auch bei wiederverwendetem Scan |
| 118 | Wix-Pfad /product-page/ | a) Gilt als Produktseite, auch mit einem Rechtswort im Seitennamen |
| 119 | (Wortlaut nicht mehr auffindbar) | a) |
| 120 | Produktseite nur wegen Product-Daten | a) Braucht einen Preis auf derselben Seite, weil SEO-Plugins Dienstleistungsseiten für Bewertungssterne als Product auszeichnen |
| 121 | Product-Daten auf Kontakt- und Kontoseiten | a) Product-Daten gehen vor; Rechts-, Warenkorb-, Kassen-, Shop- und Blogseiten behalten ihren Typ |
| 122 | ProductGroup-Daten | a) Zählen wie Product |
| F-0123 | Weg für den vollen Testlauf von v1.20.0 | a) Image `mcr.microsoft.com/playwright:v1.65.0-noble` laden, Tests im Container über die Warteschlange |
| F-0124 | Verneinte Zahlungswörter bei Buchungs-Widgets | a) Zählen weiter; nur Hinweis mit Priorität 3, Claude prüft jeden Treffer am Text |
| F-0125 | robots.txt: Sperre für alle Crawler, aber KI-Crawler ausdrücklich erlaubt | a) Zählt dann nicht als Vorbehalt |
| F-0126 | Annahme ohne Angabe, ob bestätigt | a) Der Bau lehnt sie mit klarer Meldung ab |
| F-0127 | Striche als Satztrenner in bestehenden Berichtstexten | b) Für v1.21.0 vorgemerkt (W-011) |
| F-0128 | Restliche Grenzfälle der Worterkennung bei URH-01 | b) Für v1.21.0 vorgemerkt (W-012, weil W-011 schon vergeben war) |
| F-0129 | Darf der bestehende Test zu Annahmen ohne `confirmed` für F-0126a umgeschrieben werden? | a) Ja, der Test verlangt jetzt die Ablehnung |
| F-0130 | Namen echter Websites in Tests und Kommentaren ersetzen? | a) Mit v1.21.0 durch Beispielnamen ersetzt; in der Git-Historie bleiben sie sichtbar (nach Empfehlung, Vorgabe des Nutzers vom 22.12.2026, weitergegeben über den Chat für die globalen Regeln) |
| F-0131 | Backup-ZIP für v1.20.0 anfertigen? | a) Ja (nach Empfehlung, Vorgabe des Nutzers vom 22.12.2026, weitergegeben über den Chat für die globalen Regeln) |
| F-0132 | Aufruf ohne Adresse, wenn es ein Hilfemenü gibt? | a) Dieselbe Hilfe mit Sprachfrage, danach wartet der Skill auf die Adresse; steht ein anderer Wunsch da, fragt er nur nach der Adresse (abgeglichen mit website-general-check, dort F-0177) |
| F-0133 | README nach der gemeinsamen Systematik umbauen (W-014)? | a) Ja, in der nächsten Version (vom Nutzer bestätigt am 22.12.2026 im Chat „Globale CLAUDE.md“, dort F-0338 a: „Alle nach Empfehlung“) |
| F-0134 | Weitere Verbotsformeln bei URH-01 erkennen (W-015)? | a) Ja, in der nächsten Version (vom Nutzer bestätigt am 22.12.2026 im Chat „Globale CLAUDE.md“, dort F-0338 a: „Alle nach Empfehlung“) |
| F-0135 | Backup-ZIP für v1.21.0 anfertigen? | a) Ja, im selben Ordner wie das von v1.20.0, das erhalten bleibt (vom Nutzer bestätigt am 22.12.2026 im Chat „Globale CLAUDE.md“, dort F-0338 a: „Alle nach Empfehlung“) |

Die Zeilen 115 bis 122 stammen aus einem früheren Chat; ihr Wortlaut ist dort nicht mehr auffindbar und wurde am 2026-12-11 aus den Code-Kommentaren und der Prüfliste rekonstruiert.
