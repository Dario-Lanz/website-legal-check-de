// W-011: no dash as a sentence separator in the report texts (text sets, report templates, text drafts). Hyphens in words, ranges such
// as "3–5" and the list dashes at the start of a line (statutory model withdrawal form, Anlage 2 to Art. 246a EGBGB) stay.

import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { test } from 'node:test';

const ROOT = new URL('../', import.meta.url);
const read = (file) => readFile(new URL(file, ROOT), 'utf8');
/** A dash between two spaces with text before it. A line start is a list item and no separator. */
const SEPARATOR = /\S[ \u00a0]+(?:[–—]|&[nm]dash;)(?=[ \u00a0]|$)|\S[ \u00a0]+-[ \u00a0]/m;
const separators = (text) => text.split('\n').filter((line) => SEPARATOR.test(line));
/** Source text without comments; a minus between two values is code, so only real dashes and quoted text count there. */
const withoutComments = (source) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/;\s+\/\/.*$/gm, ';');

test('the pattern finds separators and leaves hyphens, ranges and list items alone', () => {
  for (const text of ['Entwurf – keine Beratung', 'Entwurf — Text', 'Entwurf - Text', 'a &ndash; b']) assert.equal(separators(text).length, 1, text);
  for (const text of ['Vorher-nachher-Bild', '3–5 Seiten', '- Listenpunkt', '– Datum', 'Anmelde- und Zahlungsfunktionen']) assert.equal(separators(text).length, 0, text);
});

test('templates/ holds no dash as a sentence separator', async () => {
  const files = ['templates/mockup.html', 'templates/mockup-en.html', ...(await readdir(new URL('templates/texte/', ROOT))).map((f) => `templates/texte/${f}`)];
  assert.ok(files.length > 10);
  for (const file of files) assert.deepEqual(separators(await read(file)), [], file);
});

test('scripts/lib/report/ holds no dash as a sentence separator, text sets included', async () => {
  for (const file of await readdir(new URL('scripts/lib/report/', ROOT))) {
    const source = withoutComments(await read(`scripts/lib/report/${file}`));
    assert.deepEqual(source.split('\n').filter((line) => /[ \u00a0}][–—][ \u00a0$]|&[nm]dash;/.test(line)), [], file);
  }
  const { texts } = await import('../scripts/lib/report/i18n.mjs');
  const walk = (value, where) => {
    if (typeof value === 'string') assert.ok(!SEPARATOR.test(value), `${where}: ${value}`);
    else if (value && typeof value === 'object') for (const [key, inner] of Object.entries(value)) walk(inner, `${where}.${key}`);
  };
  for (const lang of ['de', 'en']) walk(texts(lang), lang);
});

test('the wordings that SKILL.md and the checklist prescribe for the report hold no such dash', async () => {
  for (const file of ['SKILL.md', 'references/checklist.md']) {
    const text = await read(file);
    assert.ok(!text.includes('Entwurf – keine Rechtsberatung'), file);
  }
  const checklist = await read('references/checklist.md');
  const quoted = [...checklist.matchAll(/^- \*\*Report:\*\*.*$/gm)].flatMap(([line]) => [...line.matchAll(/„[^“]*“/g)].map((m) => m[0]));
  assert.ok(quoted.length > 20, `${quoted.length} prescribed wordings`);
  assert.deepEqual(quoted.filter((q) => SEPARATOR.test(q)), []);
});
