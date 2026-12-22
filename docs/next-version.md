# Next version

Everything planned for the next version. Each entry has an ID `W-NNN` (never reused) and a marker `<!-- @W-NNN -->`. Search for the marker and read only that entry. After the build, every entry is checked against the built version and its result goes into `docs/versions.md`; entries that are not fully met stay here (user decisions 2026-11-25, questions 67a, 68a, 69a).

<!-- @index -->
## Index

Last ID: W-013. Last built version: v1.20.0 (see `docs/versions.md`).

| ID | Short title | Decided | State |
|---|---|---|---|
| W-001 | Delete cached images: missing test (rest) <!-- de: Bilder löschen: fehlender Test (Rest) --> | 87a, 75a | partly met in v1.20.0 |
| W-010 | Fix steps address the person who makes the change <!-- de: Schritte richten sich an die Person, die die Änderung macht --> | sync 86a from website-general-check (157a, 159a, 162a, 163a, 164a) | open |
| W-011 | Dashes as sentence separators in existing report texts <!-- de: Striche als Satztrenner in bestehenden Berichtstexten --> | F-0127b | open |
| W-012 | Remaining edge cases of the word detection in URH-01 <!-- de: Restliche Grenzfälle der Worterkennung bei URH-01 --> | F-0128b | open |
| W-013 | Help menu with language question (`/website-legal-check-de help`) <!-- de: Hilfemenü mit Sprachfrage --> | user rule 2026-12-19, via the chat for the global rules | open |

The list started on 2026-11-25. W-001 to W-009 were built in v1.20.0 (W-001 partly, its rest stands below); their full entries stand in `docs/versions.md` under `@v1.20.0`.

<!-- @entries -->
## Entries

<!-- @W-001 -->
### W-001 – Delete cached images: missing test (rest)
- Built in v1.20.0; the full entry stands in `docs/versions.md` under `@v1.20.0`. Open is one of the four tests it asks for.
- Done when: a browser test builds both PDFs, deletes `daten/belege/` with `scripts/delete-images.mjs` and shows that the PDFs still contain their photos.

<!-- @W-010 -->
### W-010 – Fix steps address the person who makes the change
- Synced 2026-11-27 from website-general-check (rule 86a; there decisions 157a and 159a of 2026-11-27). Occasion, user's words: „Die Anleitung ist für die Person gedacht die die Änderungen durchführen kann und diese benötigt die konkreten Schritte.“ (A finding there had only „der Person, die das Plugin betreut, Bescheid geben“ as its step.)
- Decision 157a: the steps always address the person who makes the change. Where no setting exists (own plugin, own code), they name where the file is (e.g. WordPress „Plugins → Plugin-Datei-Editor“ or the project folder), what to search for, what to change and how to check the result. If the cause is uncertain, first check steps per possible cause, then the fix per cause. The build rejects hand-over sentences such as „Bescheid geben“ or „beauftragen“ in the steps.
- Checked 2026-11-27: no earlier decision of this skill contradicts it; today no step text in `scripts/`, `references/` or `SKILL.md` contains „Bescheid geben“ or „beauftragen“.
- Synced 2026-11-27 from website-general-check (rule 86a; there decisions 162a, 163a, 164a of 2026-11-27). Finding there after four checks: no word pattern can safely tell a hand-over apart from a correct text draft or a correct step on an agency, developer or maintenance website.
  1. Decision 162a: before the build the agent rereads every step and every short fix and asks whether the reader can carry it out alone (self-check).
  2. Decision 163a: the field `fix` (short fix) is checked like the steps.
  3. Decision 164a (replaces „the build rejects“ of 157a): the build never stops because of a suspected hand-over. It lists each one as a notice in its output (`handoverNotices`: location and text). The agent works through every notice: it rewrites the step or says in one sentence why it is correct.
- Done when: SKILL.md (step for fix steps) states the rule and the self-check of 162a; the report build lists suspected hand-overs in steps and `fix` as `handoverNotices` without stopping; a test covers a notice for a step, a notice for `fix`, a build that still finishes, and a step for own code with file location, search, change and check.

<!-- @W-011 -->
### W-011 – Dashes as sentence separators in existing report texts
- Decision F-0127b (2026-12-15): put off to v1.21.0. Review finding of v1.20.0: report texts such as „Entwurf – keine Rechtsberatung“ and „… – abgerufen am …“ use dashes as sentence separators, against the user's rule for texts for others. Most come from earlier versions.
- Done when: no dash used as a sentence separator (` - `, ` – `, ` — `) remains in the report texts (`templates/`, `scripts/lib/report/`, text sets); hyphens in words and ranges like „3–5“ stay; the text tests are adjusted to the new wording and a test finds such separators in the report texts.

<!-- @W-012 -->
### W-012 – Remaining edge cases of the word detection in URH-01
- Decision F-0128b (2026-12-15): put off to v1.21.0 (the question offered „W-011“; that number went to F-0127b first). Found in the third review of v1.20.0, all marked as light:
  1. False hits after single letters or codes that end a real sentence („lit. d.“, „Anlage B.“, „ca.“, „bzw.“ at the end), after a bracket or quote behind the full stop, and before „§“ or a digit as sentence start.
  2. Hits with the opposite meaning: „Wir behalten uns vor, Ihre Beiträge für das Training von KI zu verwenden“, „We reserve the right to use your content to train AI models“, „vorbehaltlich“, an English „table reservation“, a service opt-out worded as „untersagt“. `tests/urh-01.test.mjs` today expects a hit for „We reserve the right to use of this content for AI training.“
  3. The scan joins all white space into single spaces, so headings without a full stop merge with the next text; a passage over 2000 characters without a sentence end cuts off a later reservation.
- Done when: each case of 1 to 3 has a test with the expected result, and the detection meets them; a test uses `bodyText` with joined white space as the scan delivers it.

<!-- @W-013 -->
### W-013 – Help menu with language question
- Planned for v1.21.0. User's wish of 2026-12-19, passed on by the chat for the global rules: `/<skill> help` first asks for the language (German first, English as the second choice) and then explains „was man mit dem Skill machen kann und was man eingeben muss. Also so eine Art kleine erste Schritt-für-Schritt-Anleitung“.
- Rule and pattern: skills-managing 2.11.0 (`SKILL.md`, rule on the help menu; `references/help.md`).
- Today: the section "Called without a URL" in `SKILL.md` shows a help in German without a language question. It is aligned with the new help menu; none of its content may get lost.
- Done when: `references/help.md` exists in English (what one can do, what to type, what happens then, at least two example calls, where the details are; at most about 30 lines); `SKILL.md` holds the help line of the rule word for word; every point of today's help is still found in the skill, checked point by point; the skill validation shows no V12 finding.
