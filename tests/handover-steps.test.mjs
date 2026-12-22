// W-010 (157a, 162a, 163a, 164a of the sister skill): steps are for the person who makes the change. Suspected handovers are listed
// as notices of the build (`handoverNotices`), never as an error, because no pattern can tell a handover from a correct text draft.

import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { buildReports } from '../scripts/build-reports.mjs';
import { buildModel } from '../scripts/lib/report/model.mjs';
import { isHandover } from '../scripts/lib/report/handover-steps.mjs';

const finding = (over) => ({ prio: 1, kind: 'gap', title: 'Zähl-Cookie vor der Einwilligung', what: 'W', where: '/x/', law: '§ 25 TDDDG', fix: 'F', evidence: 'E', summary: 'S', plain: { where: 'pw', law: 'pl', evidence: 'pe' }, ...over });
const report = (findings) => ({ site: 'example.de', date: '22.12.2026', pagesScanned: 1, checklistStatus: '22.12.2026', findings });

const HANDOVERS = [
  'Der Person, die das WordPress-Plugin „mein-formular“ betreut, Bescheid geben.',
  'Die betreuende Person bitten, das Skript zu entfernen.',
  'Das muss jemand mit Programmierkenntnissen ändern.',
  'Den Entwickler (z. B. per E-Mail) bitten, das Cookie zu entfernen.',
  'Wenden Sie sich an den Entwickler des Plugins.',
  'Beauftragen Sie eine Agentur mit der Umstellung.',
  'Ask your developer to remove the script.',
  'Forward this to whoever maintains the plugin.',
];

/** Steps for own code: file location, what to search for, what to change, how to check (157a). */
const OWN_CODE = [
  'In WordPress „Plugins → Plugin-Datei-Editor“ öffnen und das Plugin „mein-formular“ wählen.',
  'In den .js-Dateien nach „gtag(“ und „googletagmanager“ suchen.',
  'Die gefundene Zeile löschen und „Datei aktualisieren“ anklicken.',
  'Prüfen: Die Website in einem privaten Fenster öffnen. Vor dem Klick auf „Alle akzeptieren“ darf kein Cookie „_ga“ erscheinen.',
];
const CONCRETE = [
  ...OWN_CODE,
  'Den Textentwurf vor der Veröffentlichung rechtlich prüfen lassen.',
  'Den Text „Wir beauftragen nur geprüfte Handwerker“ unter die Überschrift setzen.',
  'Die Entwickler-Tools des Browsers mit F12 öffnen und die Seite neu laden.',
];

test('suspected handovers are found; concrete steps, also for own code, give no notice', () => {
  for (const step of HANDOVERS) assert.equal(isHandover(step), true, step);
  for (const step of CONCRETE) assert.equal(isHandover(step), false, step);
});

test('a notice for a step and a notice for `fix`, each with location and text; own-code steps give none', () => {
  const model = buildModel(report([finding({ fix: HANDOVERS[0], steps: [OWN_CODE[0], HANDOVERS[1]] })]));
  assert.deepEqual(model.handoverNotices, [
    { where: 'findings[0] ("Zähl-Cookie vor der Einwilligung").fix', text: HANDOVERS[0] },
    { where: 'findings[0] ("Zähl-Cookie vor der Einwilligung").steps[1]', text: HANDOVERS[1] },
  ]);
  assert.deepEqual(buildModel(report([finding({ steps: CONCRETE })])).handoverNotices, []);
});

test('the build finishes in spite of a suspected handover and lists it in its output; without one the key is absent', async () => {
  const run = await mkdtemp(path.join(tmpdir(), 'wlc-handover-'));
  try {
    const file = path.join(run, 'report.json');
    await writeFile(file, JSON.stringify(report([finding({ steps: [HANDOVERS[1]] })])));
    const result = await buildReports(file, '20261222_example', { short: true });
    assert.ok(result.Kurzbericht.pages >= 1);
    assert.equal(result.handoverNotices.length, 1);
    await writeFile(file, JSON.stringify(report([finding({ steps: OWN_CODE })])));
    assert.equal('handoverNotices' in await buildReports(file, '20261222_example', { short: true }), false);
  } finally {
    await rm(run, { recursive: true, force: true });
  }
});

test('long and hostile text is checked quickly', () => {
  const start = Date.now();
  for (const text of ['„'.repeat(50_000), 'betreuende Person '.repeat(5_000), 'Person, die das Plugin '.repeat(5_000), "'".repeat(50_000), 'Den Entwickler '.repeat(5_000)]) isHandover(text);
  assert.ok(Date.now() - start < 2000, `${Date.now() - start} ms`);
});

test('SKILL.md states the rule, the self-check (162a) and what happens with a notice (164a)', async () => {
  const skill = await readFile(new URL('../SKILL.md', import.meta.url), 'utf8');
  assert.match(skill, /steps always address the person who makes the change/i);
  assert.match(skill, /Plugin-Datei-Editor/);
  assert.match(skill, /reread every step and every `fix`/i);
  assert.match(skill, /`handoverNotices`/);
  assert.match(skill, /one sentence why it is correct/i);
});
