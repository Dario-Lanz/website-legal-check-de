# Versions

Every built version, newest first. Each version heading carries a marker `<!-- @vX.Y.Z -->`. Search for the marker and read only that section. After each build, every entry of `docs/next-version.md` gets a line in "Reconciliation": met, partly met or not built, with evidence (test, click test or visual check). Entries that are not fully met stay in `docs/next-version.md` (user decisions 2026-11-25, questions 67a, 68a, 69a).

Versions up to v1.19.0 are taken from the commit messages on 2026-11-25. They have no reconciliation, because they predate the version list. Version numbers before 1.0.0 were renumbered to 1.x on GitHub (user decision of 2026-11-11).

<!-- @index -->
## Index

| Version | Date | Commit | Marker |
|---|---|---|---|
| v1.21.0 | 2026-12-22 | commit titled „v1.21.0“ | `@v1.21.0` |
| v1.20.0 | 2026-12-22 | ee16415 | `@v1.20.0` |
| v1.19.0 | 2026-11-21 | d4514fb | `@v1.19.0` |
| v1.18.0 | 2026-11-21 | f077b11 | `@v1.18.0` |
| v1.17.1 | 2026-11-16 | b9c51dd | `@v1.17.1` |
| v1.17.0 | 2026-11-16 | a10b964 | `@v1.17.0` |
| v1.16.1 | 2026-11-16 | 8294d54 | `@v1.16.1` |
| v1.16.0 | 2026-11-15 | 122c0da | `@v1.16.0` |
| v1.15.1 | 2026-11-14 | 15cf5d4 | `@v1.15.1` |
| v1.15.0 | 2026-11-14 | df2970f | `@v1.15.0` |
| v1.14.1 | 2026-11-14 | 2e8c02f | `@v1.14.1` |
| v1.14.0 | 2026-11-14 | 1260550 | `@v1.14.0` |
| v1.13.0 | 2026-11-14 | 6d61abe | `@v1.13.0` |
| v1.12.0 | 2026-11-11 | ab44de1 | `@v1.12.0` |
| v1.11.1 | 2026-11-10 | a92a79f | `@v1.11.1` |
| v1.11.0 | 2026-11-09 | adf1631 | `@v1.11.0` |
| v1.10.2 | 2026-11-09 | 2a99883 | `@v1.10.2` |
| v1.10.1 | 2026-11-09 | 62b54bf | `@v1.10.1` |
| v1.10.0 | 2026-11-09 | 74d0410 | `@v1.10.0` |
| v1.9.6 | 2026-11-08 | dc41bb1 | `@v1.9.6` |
| v1.9.5 | 2026-11-08 | 483f2ef | `@v1.9.5` |

<!-- @v1.21.0 -->
## v1.21.0 (2026-12-22, help menu, steps for the person who makes the change)

### Reconciliation
Checked with the full `npm test` in the Playwright container on 2026-12-22 (all tests passed, exit code 0). "Tests" are files in `tests/`.

| ID | Result | Evidence |
|---|---|---|
| W-001 | met (rest from v1.20.0) | `delete-images.test.mjs`: both PDFs are built, `daten/belege/` is deleted, both files stay unchanged, the long report holds at least two embedded images (evidence photo and before/after image; the short report has none by design) |
| W-010 | met | `handover-steps.test.mjs`: notice for a step, notice for `fix`, the build finishes, steps for own code give no notice; rule and self-check in `SKILL.md` step 4 |
| W-011 | met | `report-dashes.test.mjs`; the list dashes of the statutory model withdrawal form stay |
| W-012 | met | `urh-01.test.mjs`, tests named W-012: sentence ends, other meanings, joined white space, long passages |
| W-013 | met | `skill-help.test.mjs`: fixed line, language question, every point of the former help; skill validation without V12 |
| W-014, W-015 | not built | only noted, not decided yet |

### Other changes
- Decision F-0130: names of checked websites in tests, comments and one example replaced by example names, after a search for every website checked so far. They remain in the Git history.
- The options „with 40 subpages“ and „without the deep check“ are named as English input.

### Functions of v1.20.0 compared
Unchanged: questions 1 to 7 with cancel, update check, scan with its options, reuse, checks, evidence digest, source check, both PDFs, AI prompt, deletion of images, translation, before/after images, several websites. Changed on purpose: a call without a URL asks for the language before it shows the help (until v1.20.0 the help came in German at once); a call without a URL but with another request asks only for the address; the wording of the draft notice („Entwurf, keine Rechtsberatung. Vor Veröffentlichung prüfen lassen.“). Nothing was removed.

### Full entries
#### W-001 – Delete cached images: missing test (rest)
- Built in v1.20.0; the full entry stands in `docs/versions.md` under `@v1.20.0`. Open is one of the four tests it asks for.
- Done when: a browser test builds both PDFs, deletes `daten/belege/` with `scripts/delete-images.mjs` and shows that the PDFs still contain their photos.

#### W-010 – Fix steps address the person who makes the change
- Synced 2026-11-27 from website-general-check (rule 86a; there decisions 157a and 159a of 2026-11-27). Occasion, user's words: „Die Anleitung ist für die Person gedacht die die Änderungen durchführen kann und diese benötigt die konkreten Schritte.“ (A finding there had only „der Person, die das Plugin betreut, Bescheid geben“ as its step.)
- Decision 157a: the steps always address the person who makes the change. Where no setting exists (own plugin, own code), they name where the file is (e.g. WordPress „Plugins → Plugin-Datei-Editor“ or the project folder), what to search for, what to change and how to check the result. If the cause is uncertain, first check steps per possible cause, then the fix per cause. The build rejects hand-over sentences such as „Bescheid geben“ or „beauftragen“ in the steps.
- Checked 2026-11-27: no earlier decision of this skill contradicts it; today no step text in `scripts/`, `references/` or `SKILL.md` contains „Bescheid geben“ or „beauftragen“.
- Synced 2026-11-27 from website-general-check (rule 86a; there decisions 162a, 163a, 164a of 2026-11-27). Finding there after four checks: no word pattern can safely tell a hand-over apart from a correct text draft or a correct step on an agency, developer or maintenance website.
  1. Decision 162a: before the build the agent rereads every step and every short fix and asks whether the reader can carry it out alone (self-check).
  2. Decision 163a: the field `fix` (short fix) is checked like the steps.
  3. Decision 164a (replaces „the build rejects“ of 157a): the build never stops because of a suspected hand-over. It lists each one as a notice in its output (`handoverNotices`: location and text). The agent works through every notice: it rewrites the step or says in one sentence why it is correct.
- Done when: SKILL.md (step for fix steps) states the rule and the self-check of 162a; the report build lists suspected hand-overs in steps and `fix` as `handoverNotices` without stopping; a test covers a notice for a step, a notice for `fix`, a build that still finishes, and a step for own code with file location, search, change and check.

#### W-011 – Dashes as sentence separators in existing report texts
- Decision F-0127b (2026-12-15): put off to v1.21.0. Review finding of v1.20.0: report texts such as „Entwurf – keine Rechtsberatung“ and „… – abgerufen am …“ use dashes as sentence separators, against the user's rule for texts for others. Most come from earlier versions.
- Done when: no dash used as a sentence separator (` - `, ` – `, ` — `) remains in the report texts (`templates/`, `scripts/lib/report/`, text sets); hyphens in words and ranges like „3–5“ stay; the text tests are adjusted to the new wording and a test finds such separators in the report texts.

#### W-012 – Remaining edge cases of the word detection in URH-01
- Decision F-0128b (2026-12-15): put off to v1.21.0 (the question offered „W-011“; that number went to F-0127b first). Found in the third review of v1.20.0, all marked as light:
  1. False hits after single letters or codes that end a real sentence („lit. d.“, „Anlage B.“, „ca.“, „bzw.“ at the end), after a bracket or quote behind the full stop, and before „§“ or a digit as sentence start.
  2. Hits with the opposite meaning: „Wir behalten uns vor, Ihre Beiträge für das Training von KI zu verwenden“, „We reserve the right to use your content to train AI models“, „vorbehaltlich“, an English „table reservation“, a service opt-out worded as „untersagt“. `tests/urh-01.test.mjs` today expects a hit for „We reserve the right to use of this content for AI training.“
  3. The scan joins all white space into single spaces, so headings without a full stop merge with the next text; a passage over 2000 characters without a sentence end cuts off a later reservation.
- Done when: each case of 1 to 3 has a test with the expected result, and the detection meets them; a test uses `bodyText` with joined white space as the scan delivers it.

#### W-013 – Help menu with language question
- Planned for v1.21.0. User's wish of 2026-12-19, passed on by the chat for the global rules: `/<skill> help` first asks for the language (German first, English as the second choice) and then explains „was man mit dem Skill machen kann und was man eingeben muss. Also so eine Art kleine erste Schritt-für-Schritt-Anleitung“.
- Rule and pattern: skills-managing 2.11.0 (`SKILL.md`, rule on the help menu; `references/help.md`).
- Today: the section "Called without a URL" in `SKILL.md` shows a help in German without a language question. It is aligned with the new help menu; none of its content may get lost.
- Done when: `references/help.md` exists in English (what one can do, what to type, what happens then, at least two example calls, where the details are; at most about 30 lines); `SKILL.md` holds the help line of the rule word for word; every point of today's help is still found in the skill, checked point by point; the skill validation shows no V12 finding.

<!-- @v1.20.0 -->
## v1.20.0 (2026-12-22, ee16415)
Same intake structure as website-general-check, reservation against AI training (URH-01), booking widgets and Product data.

### Reconciliation
Checked with the full `npm test` in the Playwright container (Node, Chromium) on 2026-12-22: 421 of 421 passed. "Tests" names the file in `tests/`. What the skill text tells the agent to do is checked as text only; there was no run on a real website.

| ID | Result | Evidence |
|---|---|---|
| W-001 | partly met | `delete-images.test.mjs` (deletes only `daten/belege/`, refusals, new photos on reuse), `skill-questions.test.mjs` (wording, position). Built as its own script `scripts/delete-images.mjs`, not as an option of the build. Open: no test yet that the built PDFs keep their photos after the deletion; stays in `docs/next-version.md` |
| W-002 | met | `skill-questions.test.mjs` (hint in every question, cancel words, behaviour) |
| W-003 | met | `skill-questions.test.mjs` (wording, last question), `v120-report.test.mjs` (`wishes` in both PDFs) |
| W-004 | met | `urh-01.test.mjs`; remaining edge cases of the word detection: W-012 |
| W-005 | met | `v120-report.test.mjs` (order in every finding) |
| W-006 | met | `v120-report.test.mjs` (purpose sentences, short lists) |
| W-007 | met | `skill-questions.test.mjs` (no user-facing text calls a single-spot image „Mock-up“) |
| W-008 | met | `v120-report.test.mjs` (wishes in the AI prompt) |
| W-009 | met | `skill-questions.test.mjs` (question), `v120-report.test.mjs` (unconfirmed assumptions marked; a missing `confirmed` is refused, F-0126a) |
| W-010 to W-013 | not built | planned for v1.21.0, see `docs/next-version.md` |

### Also in this version
- Booking widgets (e.g. Calendly, Doctolib) give a BTN-01 hint when bookings are paid there; „Anzahlung“, „Vorauszahlung“ and „Barzahlung“ count too, also negated (98a, 115a, 116a, F-0124a): `v120-booking-products.test.mjs`, `v120-booking-products-browser.test.mjs`.
- Product data (JSON-LD, Microdata) types a page as product page, also on reuse (117a, 118a, 120a to 122a): the same two files and `reuse.test.mjs`.
- `references/formatting.md` brought to design-applying-rules 1.17.1.
- `docs/wishlist.md` removed, its entry is covered by W-004 (F-0198a).

### Entries built in this version

<!-- @W-001 -->
#### W-001 – Delete cached images after the documents are built
- Wish (2026-11-25): „Kann der Skill so gebaut werden das er die zwischengespeicherten Bilder nach der Erstellung der Enddokumente wieder löscht?“
- Decided 2026-11-25 („Wie bei 87“, i.e. the same as question 87a of website-general-check, its W-017): a start question `Zwischengespeicherte Bilder nach dem Erstellen der Dokumente löschen? (Y/N)` (English: `Delete the cached images after the documents are built? (Y/N)`). With Y the skill deletes only `daten/belege/` of the current run, after both PDFs are built and checked. `scan.json` and `report.json` stay, so reuse keeps working; on reuse the pages are photographed again, not analysed again. If building the PDFs fails, nothing is deleted. Only files the run created are deleted.
- Effects in this skill that the build must handle:
  1. Reuse (question 1b, `references/run-options.md`): unchanged pages today point to the photos of the earlier run (`../../<earlier run>/daten/belege/…`, decision 32a). Where those photos were deleted, the scan must photograph the page again instead of pointing to a missing file.
  2. Mock-up pages in `daten/` show the current state with a photo from `belege/`. After deletion a rebuild of the PDFs has no photos; the final message must say so.
- Position decided 2026-11-25 (question 75a): question 5b, directly before question 6, asked only if 2 or 3 = Y; question 6 (mock-ups) stays the last question.
- Done when (W-001): with Y, `daten/belege/` is gone after a successful build and both PDFs still contain their photos; with N nothing changes; a failed build deletes nothing; a reuse of a run without photos takes new photos; tests cover all four cases.

<!-- @W-002 -->
#### W-002 – Command „Abbruch“ to leave the skill, named in every question
- Wish (2026-11-26): „Der Befehlt Abbruch soll auch in den Skill eingebaut werden. Man soll den Hinweis in jeder Frage erhalten das man durch Abbruch raus aus dem Skill findet.“ (The same wish is W-020 in website-general-check.)
- Decided 2026-11-26:
  1. Question 77a: the hint stands at the end of the answer options in the brackets of every question, e.g. `PDF Kurzfassung gewünscht? (Y/N, Abbruch = beenden)`; English `(Y/N, Cancel = quit)`. This also applies to the language questions (e.g. `(G/E, Abbruch = beenden)`).
  2. Question 78a: „Abbruch“, „abbrechen“, „Cancel“ and „Stop“ count as cancel, in any upper or lower case.
  3. Question 79a: during the questions the skill ends at once with one sentence and creates nothing. During a running scan or report build it stops its own processes and leaves the started folder in place, with a note that it is incomplete.
- Done when: every intake question in SKILL.md (and the English wording) carries the hint; the cancel words are listed once in SKILL.md; the behaviour during questions and during a run is described; the consistency test checks that every question line carries the hint.

<!-- @W-003 -->
#### W-003 – Last question with free text for extra wishes, can be skipped
- Wish (2026-11-26): „Der Skill soll auch eine Frage mit Freitext stellen in der der Anwender noch extra Wünsche formulieren kann z. B. was besonders untersucht werden soll oder Desing oder welche Unterseiten ins Mock Up sollen. Also ganz ans Ende. Kann auch übersprungen werden.“
- Fixed by the wish: free text, the very last question, can be skipped.
- Consequence: question 6 (mock-ups) is today „always the last question“ (SKILL.md); that rule changes.
- Decided 2026-11-26:
  1. Wording: „Ohne Design.“ (question 80), then the user's model wording „Noch besondere Wünsche? Zum Beispiel was besonders untersucht werden soll, Wünsche zum Design oder welche Unterseiten ins Mock-up sollen. (Text eintippen, N = keine, Abbruch = beenden)“ („Sowas ähnliches“). Following „Ohne Design.“ the design example is left out in this skill: `Noch besondere Wünsche? Zum Beispiel was besonders untersucht werden soll oder welche Unterseiten ins Mock-up sollen. (Text eintippen, N = keine, Abbruch = beenden)`; English `Any special wishes? For example what should be looked at closely or which pages should go into the mock-ups. (Type text, N = none, Cancel = quit)`.
  2. Question 81a: an empty answer, „nein“, „N“, „keine“ or „weiter“ skips the question.
  3. Question 82: for a wish this skill does not cover (e.g. design, SEO) the skill says in one sentence that it unfortunately does not check that, and works on the other wishes.
  4. Question 83a: asked for each website separately, as the last question of its block.
  5. Synced 2026-11-26 from website-general-check (rule 86a; there W-021, decisions 106a, 107a): a typed wish is an instruction for the run, not a note, and takes precedence over the defaults; a topic to examine is examined first and answered on its own. The report lists every wish in the user's words with how it was handled, under the assumptions in both PDFs (field `wishes` in `report.json`).
  6. Decided 2026-11-26 (question 87a: no whole-page mock-up in this skill): the example reads „welche Stellen ein Vorher-nachher-Bild bekommen sollen“ (W-007). Wording: `Noch besondere Wünsche? Zum Beispiel was besonders untersucht werden soll oder welche Stellen ein Vorher-nachher-Bild bekommen sollen. (Text eintippen, N = keine, Abbruch = beenden)`; English `Any special wishes? For example what should be looked at closely or which spots should get a before/after image. (Type text, N = none, Cancel = quit)`.
  7. Decided 2026-11-26 (question 97a): when a wish names a spot for a before/after image and question 6 was answered N, the wish wins and the image is made (long report only).
- Done when: the question is the last one per website in SKILL.md (question 6 loses „always the last question“); skip words, the out-of-scope sentence and how wishes steer the run (topics to check more closely, pages for mock-ups) are described.

<!-- @W-004 -->
#### W-004 – AI crawler block in robots.txt as reservation against text and data mining (§ 44b UrhG)
- Origin: decision 79a of 2026-11-25 in website-general-check (its W-015): „the legal question whether blocking AI crawlers in robots.txt counts as a reservation against text and data mining (§ 44b UrhG) goes to the wish list of the sister skill; this skill stays technical (KI-01 unchanged).“ Handed over by that skill's session on 2026-11-26; the file `docs/wishlist.md` it mentions was not found in this repository.
- Research 2026-11-26 (question 90b):
  1. § 44b Abs. 3 UrhG (https://www.gesetze-im-internet.de/urhg/__44b.html, fetched 2026-11-26, official): TDM uses are allowed only if the rights holder has not reserved them; for works accessible online a reservation is effective only „in maschinenlesbarer Form“.
  2. OLG Hamburg, 5 U 104/24 (appeal against LG Hamburg 310 O 227/23), reported by heise on 11.12.2025 (https://www.heise.de/en/news/AI-Training-Plain-language-reservation-of-use-not-sufficient-for-OLG-Hamburg-11111575.html, fetched 2026-11-26, **secondary**): a reservation written only in natural language in the source code and the terms of use was not effective for § 44b; revision to the BGH was allowed. Whether a revision was filed or decided: UNVERIFIED (not found). The court's own press release could not be read.
  3. Whether robots.txt rules for AI crawlers, `tdmrep.json` or meta tags count as a machine-readable reservation: no court decision and no official statement found. The EU GPAI Code of Practice reportedly commits signatories to follow robots.txt (secondary sources only; official page not reachable): UNVERIFIED.
  4. This is no legal duty of the site owner; it concerns protecting the owner's own rights.
- Decided 2026-11-26 (question 95a): a hint with priority 3, without the warning-letter marker. It appears when the imprint, terms or privacy policy state a reservation against AI training or text and data mining in words, but no machine-readable form is found: robots.txt rules for AI crawlers, `/.well-known/tdmrep.json`, or a meta tag `tdm-reservation`. The hint says that OLG Hamburg (5 U 104/24, secondary source) held a reservation in words alone not effective, that the BGH may still decide (revision allowed), and that it is open which machine-readable format suffices. Without a reservation in the text there is no finding.
- Build notes (main session, 2026-11-26): new check ID `URH-01` with a checklist entry; the AI crawler tokens come from the sister skill's `data/ai-crawlers.json` (training crawlers, with that file's sources named); sources SRC for § 44b UrhG (official) and heise (secondary) in `references/sources.md`.
- Decided 2026-12-11 (F-0197a, from the chat for the global rules): `User-agent: *` with `Disallow: /` counts as a machine-readable reservation.
- Decided 2026-12-15 (F-0125a): this does not apply when an AI training crawler has a group of its own without a Disallow of the root; that crawler is allowed explicitly.
- Decided 2026-12-11 (F-0198a): the wish list entry of 2026-11-25 in `docs/wishlist.md` (reservation against text and data mining for AI crawlers, research and reporting open) is covered by this entry; `docs/wishlist.md` is removed.
- Done when: tests cover a reservation in words without a machine-readable form (hint), with robots.txt rules for AI crawlers or for all crawlers (no hint), with `tdmrep.json` (no hint), and without any reservation (no hint).

<!-- @W-005 -->
#### W-005 – Fixed order in every finding of the long report
- Origin (2026-11-26): hint from website-general-check (same report build): figures stand partly before and partly after „So gehen Sie vor“. Checked here: today the order is profile → evidence figures → steps → text draft → mock-up (before/after) → sources, so the mock-up comes after the steps (`scripts/lib/report/langfassung.mjs`, `findingChapter`).
- Decided 2026-11-26 (question 84a): fixed standard in every finding: profile → figures (evidence, then mock-up) → „So gehen Sie vor“ → text draft → sources. Same as in website-general-check.
- Done when: `findingChapter` renders this order for every finding; a report test checks the order for a finding with evidence figure, mock-up and draft.

<!-- @W-006 -->
#### W-006 – Long report focused on implementation
- Origin (2026-11-26): the user's aim, quoted from website-general-check: „Es soll also einfach und unkompliziert sein die Dinge schnell Umzusetzen. Jegliche überflüssige Information kann raus fallen. Alles muss logisch und begründet sein und das soll in jedem Schritt schnell und einfach erkennbar sein.“ Page breaks before every chapter and finding already exist here.
- Decided 2026-11-26 (question 85a): every chapter gets a short sentence saying what it is for (today the abbreviation table and the chapter „Prüfumfang“ have none). In „Prüfumfang“ the lists of checks without finding and of discarded hits are shortened. The lists of figures and tables stay (earlier formatting decision).
- Done when: every chapter of the long report opens with its purpose sentence (German and English texts in `i18n.mjs`); the two lists in „Prüfumfang“ are shorter; a report test checks the purpose sentences.
- Decided 2026-11-26 (question 91a): „Prüfpunkte ohne Befund“ becomes one line with ID and short name, separated by commas; „Verworfene Treffer“ becomes one sentence per hit: what and why.

<!-- @W-007 -->
#### W-007 – Terms: „Vorher-nachher-Bild“ instead of „Mock-up“ for single spots
- Synced 2026-11-26 from website-general-check (rule 86a; there W-032, decision 122a): „Mock-up“ means only the clickable draft of whole pages. Images of single corrected spots are called „Vorher-nachher-Bild“ (English „before/after image“). This skill's current mock-ups are such images, so they are renamed everywhere (SKILL.md, report texts in `i18n.mjs`, README, references, W-005).
- Question 6 becomes, in the pattern of website-general-check's question 10 and with W-002: `Vorher-nachher-Bilder zu den Befunden in die Langfassung? (Bilder, die zeigen, wie eine korrigierte Stelle aussehen kann, z. B. eine Cookie-Abfrage mit „Alle ablehnen“) (Y/N, Abbruch = beenden)`; English `Add before/after images of the findings to the long report? (Images showing how a corrected spot could look, e.g. a cookie banner with "Reject all") (Y/N, Cancel = quit)`.
- Done when: no user-facing text calls a single-spot image „Mock-up“; tests that check question wording and report headings are updated.

<!-- @W-008 -->
#### W-008 – AI prompt contains the wishes
- Synced 2026-11-26 from website-general-check (rule 86a; there W-025, decision 114a, the part about wishes): the AI prompt (long report chapter and text file) names the user's wishes of W-003 and how they were handled. The part „mock-up as target picture“ is not taken over, because this skill has no whole-page mock-up (question 87a).
- Done when: a report with wishes shows them in the prompt; a test covers it.

<!-- @W-009 -->
#### W-009 – Confirm offering and clientele after the scan (scope assumptions)
- Origin: website-general-check W-012 (decision 75a there: derived offering and clientele, confirmed by the user before any proposal), sent under rule 86a.
- Decided 2026-11-26 (question 88a): taken over as confirmation of the scope assumptions (e.g. shop selling to consumers, B2B only, blog), because legal duties depend on them. The „Leitgedanke“ of website-general-check (W-016) is not taken over, because it is a design idea.
- Changes an earlier rule: SKILL.md today says „Ask no other questions during the run (scope questions are decided as assumptions, step 4)“. With W-009 one confirmation question follows the scan.
- Decided 2026-11-26 (question 92a): wording `Erkannt: <Angebot>, Kundschaft <z. B. Verbraucher>, <Annahmen, z. B. Online-Shop mit Versand>. Stimmt das? (Y = ja, sonst Korrektur eintippen, Abbruch = beenden)`; a typed correction changes the assumptions before the report is written.
- Done when: after the scan the skill shows the derived offering, clientele and scope assumptions and asks for confirmation; corrections change the assumptions before the report is written; the report marks unconfirmed assumptions.

<!-- @v1.19.0 -->
## v1.19.0 (2026-11-21, d4514fb)
Legal pages always scanned, fewer false findings, full links.

<!-- @v1.18.0 -->
## v1.18.0 (2026-11-21, f077b11)
Faster evaluation with evidence digest, report skeleton and source check.

<!-- @v1.17.1 -->
## v1.17.1 (2026-11-16, b9c51dd)
README with step-by-step installation.

<!-- @v1.17.0 -->
## v1.17.0 (2026-11-16, a10b964)
Update check every three months with two Y/N questions; warning-letter gaps are priority 1.

<!-- @v1.16.1 -->
## v1.16.1 (2026-11-16, 8294d54)
Legal references re-checked against official sources.

<!-- @v1.16.0 -->
## v1.16.0 (2026-11-15, 122c0da)
Review fixes and five additions.

<!-- @v1.15.1 -->
## v1.15.1 (2026-11-14, 15cf5d4)
README names the SkillSpector security check; the author is responsible for AI-assisted code and texts.

<!-- @v1.15.0 -->
## v1.15.0 (2026-11-14, df2970f)
AI assistance by Claude named visibly on page 1 and machine-readable in the PDF properties of both reports.

<!-- @v1.14.1 -->
## v1.14.1 (2026-11-14, 2e8c02f)
README notes that code and texts are created with Claude (AI) and reviewed by the author.

<!-- @v1.14.0 -->
## v1.14.0 (2026-11-14, 1260550)
Small clickable LinkedIn QR code next to the repository line on the first page of both PDFs.

<!-- @v1.13.0 -->
## v1.13.0 (2026-11-14, 6d61abe)
Repository copyright next to the repository link in both PDFs.

<!-- @v1.12.0 -->
## v1.12.0 (2026-11-11, ab44de1)
109 known services with provider and country, IMP-04 (imprint details), DSE-03 (Art. 13 elements), quarterly self-update.

<!-- @v1.11.1 -->
## v1.11.1 (2026-11-10, a92a79f)
Uniform answer hints in the intake questions.

<!-- @v1.11.0 -->
## v1.11.0 (2026-11-09, adf1631)
TDD-08 Shopify script tags (no longer injected from 1 March 2027).

<!-- @v1.10.2 -->
## v1.10.2 (2026-11-09, 2a99883)
The report intro names only what the report contains.

<!-- @v1.10.1 -->
## v1.10.1 (2026-11-09, 62b54bf)
Consent runs prefer content pages.

<!-- @v1.10.0 -->
## v1.10.0 (2026-11-09, 74d0410)
Consent runs with reject and accept.

<!-- @v1.9.6 -->
## v1.9.6 (2026-11-08, dc41bb1)
Separate document language, language code in names.

<!-- @v1.9.5 -->
## v1.9.5 (2026-11-08, 483f2ef)
Oldest version on GitHub (history squashed on 2026-11-08).
