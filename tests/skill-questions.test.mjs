// W-002, W-001, W-003, W-007, W-009: the questions of SKILL.md. Every question names the cancel command inside its brackets,
// the new questions stand where the decisions put them, the free-text question is the very last one of step 0, and single-spot
// images are called "Vorher-nachher-Bild", not "Mock-up".

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFile(path.join(ROOT, file), 'utf8');
const skill = await read('SKILL.md');
const FILES = ['SKILL.md', 'references/run-options.md', 'references/update-check-flow.md'];
const HINT_IN_BRACKETS = /\([^()]*(Abbruch = beenden|Cancel = quit)[^()]*\)/;
/** The language question of the help is fixed word for word and carries no cancel hint (W-013); tests/skill-help.test.mjs checks it. */
const HELP_LINE = /^Help: when `help` is the only argument .* a\) Deutsch b\) English" and wait for the answer; .*$/m;
/** Every inline code span with a question mark is a question text the skill asks. */
const questionSpans = (text) => [...text.matchAll(/`([^`\n]*\?[^`\n]*)`/g)].map((m) => m[1]);
const line = (n) => skill.split('\n').find((l) => l.startsWith(`${n}. `)) ?? '';

test('W-002: every question carries "Abbruch = beenden" resp. "Cancel = quit" inside its brackets', async () => {
  let total = 0;
  for (const file of FILES) {
    const text = (await read(file)).replace(HELP_LINE, '');
    for (const span of questionSpans(text)) {
      total += 1;
      assert.match(span, HINT_IN_BRACKETS, `${file}: no cancel hint in: ${span}`);
    }
    for (const l of text.split('\n').filter((x) => /`[^`\n]*\?[^`\n]*`/.test(x) && !/^\s*-\s+`\/website-legal-check-de/.test(x))) {
      assert.ok(l.includes('Abbruch = beenden') && l.includes('Cancel = quit'), `${file}: the line needs the German and the English hint: ${l.slice(0, 80)}`);
    }
  }
  assert.ok(total >= 28, `found ${total} question texts`);
});

test('W-002: the words that cancel, and what happens during the questions and during a run', () => {
  for (const word of ['„Abbruch“', '„abbrechen“', '„Cancel“', '„Stop“']) assert.ok(skill.includes(word), word);
  assert.match(skill, /any letter case/);
  assert.match(skill, /during the questions[^\n]*one sentence[^\n]*creates? nothing/i);
  assert.match(skill, /stops? (all )?(its )?(own )?processes[^\n]*incomplete/i);
});

test('the questions of step 0 stand in order: 5b (deletion) before 6, and the free text 7 is the last', () => {
  const questions = skill.slice(skill.indexOf('**Questions per website**'), skill.indexOf('**Wishes (question 7'));
  const numbers = [...questions.matchAll(/^(\d+[a-z]?)\. /gm)].map((m) => m[1]);
  assert.deepEqual(numbers, ['1', '1a', '1b', '2', '3', '3b', '4', '5', '5b', '6', '7']);
  assert.ok(!/always the last question/.test(questions), 'question 6 is no longer the last one');
});

test('W-001: the deletion question has the decided wording and position; the closing message names the consequence', () => {
  assert.ok(skill.includes('Zwischengespeicherte Bilder nach dem Erstellen der Dokumente löschen? (Y/N, Abbruch = beenden)'));
  assert.ok(skill.includes('Delete the cached images after the documents are built? (Y/N, Cancel = quit)'));
  assert.match(line('5b'), /Only if 2 or 3 = Y/);
  assert.ok(skill.includes('scripts/delete-images.mjs'));
  assert.ok(!skill.includes('--delete-images` for question 5b'), 'the build has no deletion flag');
  assert.match(line('5b'), /only after every requested PDF is built AND checked/);
  assert.match(skill, /rebuild of the PDFs is no longer possible without a new scan/);
  assert.ok((skill.match(/rebuild of the PDFs is no longer possible without a new scan/g) ?? []).length >= 2, 'in question 5b and in the closing message');
});

test('W-007: question 6 has the decided wording; no user-facing text calls a single-spot image "Mock-up"', async () => {
  const q6 = line('6');
  assert.ok(q6.includes('`Vorher-nachher-Bilder zu den Befunden in die Langfassung? (Bilder, die zeigen, wie eine korrigierte Stelle aussehen kann, z. B. eine Cookie-Abfrage mit „Alle ablehnen“) (Y/N, Abbruch = beenden)`'));
  assert.ok(q6.includes('`Add before/after images of the findings to the long report? (Images showing how a corrected spot could look, e.g. a cookie banner with "Reject all") (Y/N, Cancel = quit)`'));
  assert.match(q6, /Only if 3 = Y/);
  assert.ok(!/always the last question/.test(q6));
  const files = ['SKILL.md', 'README.md', 'references/checklist.md', 'references/mockup-components.md', 'references/report-json.md', 'references/run-options.md', 'references/formatting.md', 'templates/mockup.html', 'templates/mockup-en.html', 'scripts/lib/report/i18n.mjs'];
  for (const file of files) {
    const hits = (await read(file)).split('\n').filter((l) => /mock-?ups?/i.test(l) && !/Mockup-<Thema>|Mockup-Cookieabfrage|"mockup"|mockup\.(html|file)|mockup-components|`mockup`|mockup:|mockupImage|mockupCaption|introMockups|\{\{|references\/mockup|templates\/mockup/.test(l));
    assert.deepEqual(hits.map((l) => l.slice(0, 100)), [], `${file} still says "Mock-up" for a single spot`);
  }
});

test('W-003: the free-text question has the decided wording; the wishes become instructions', () => {
  const q7 = line('7');
  assert.ok(q7.includes('Noch besondere Wünsche? Zum Beispiel was besonders untersucht werden soll oder welche Stellen ein Vorher-nachher-Bild bekommen sollen. (Text eintippen, N = keine, Abbruch = beenden)'));
  assert.ok(q7.includes('Any special wishes? For example what should be looked at closely or which spots should get a before/after image. (Type text, N = none, Cancel = quit)'));
  for (const skip of ['„nein“', '„keine“', '„weiter“']) assert.ok(q7.includes(skip), skip);
  assert.match(q7, /last question of its (website's )?block/i);
  assert.ok(skill.includes('`wishes`'));
  assert.match(skill, /unfortunately does not check/);
  assert.match(skill, /unfortunately|leider/);
  assert.match(skill, /take precedence over the (defaults|settings)/);
  assert.match(skill, /under the assumptions in both PDFs/);
});

test('W-009: after the scan one question confirms offering, clientele and scope assumptions; a correction changes them', () => {
  assert.ok(skill.includes('Erkannt: <Angebot>, Kundschaft <z. B. Verbraucher>, <Annahmen, z. B. Online-Shop mit Versand>. Stimmt das? (Y = ja, sonst Korrektur eintippen, Abbruch = beenden)'));
  assert.match(skill, /Detected: <offering>, clientele <[^>]+>, <[^>]+>\. Is that right\? \(Y = yes, otherwise type a correction, Cancel = quit\)/);
  assert.ok(!skill.includes('Ask no other questions during the run (scope questions are decided as assumptions'));
  assert.ok(!/are not put to the user, because the user often does not know the site/.test(skill));
  assert.match(skill, /confirmed/);
});
