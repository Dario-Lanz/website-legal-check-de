// v1.20.0 report side: W-005 (order in a finding), W-006 (purpose sentences, shorter lists in "Prüfumfang"),
// W-003/W-008 (field "wishes" in both PDFs and the AI prompt), W-009 (unconfirmed assumptions are marked).

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderKiPrompt } from '../scripts/lib/report/ki-prompt.mjs';
import { renderKurzbericht } from '../scripts/lib/report/kurzbericht.mjs';
import { renderLangfassung } from '../scripts/lib/report/langfassung.mjs';
import { buildModel } from '../scripts/lib/report/model.mjs';
import { texts } from '../scripts/lib/report/i18n.mjs';

const finding = (over) => ({
  prio: 1, kind: 'gap', title: 'T', what: 'W', where: 'X', law: '§ 25 TDDDG', fix: 'F', evidence: 'E', summary: 'S', plain: { where: 'pw', law: 'pl', evidence: 'pe' }, ...over,
});
const base = (over = {}) => ({ site: 'example.de', date: '26.11.2026', pagesScanned: 3, checklistStatus: '26.11.2026', findings: [finding({})], ...over });
const WISHES = [
  { wish: 'Cookie-Abfrage besonders prüfen', handling: 'Zuerst geprüft, siehe Befund 1.' },
  { wish: 'Schrift <b>größer</b>', handling: 'Prüft dieser Skill leider nicht.' },
];

test('W-005: in every finding the order is profile, figures (evidence, then before/after image), steps, text draft, sources', () => {
  for (const language of ['de', 'en']) {
    const model = buildModel(base({ language, findings: [finding({
      steps: ['Schritt eins'], draft: 'Textentwurf X', figures: [{ src: 'data:image/jpeg;base64,AA==', caption: 'Beleg-Bild' }],
      sources: [{ title: 'Quelle', url: 'https://x.example/', use: 'u', retrieved: '26.11.2026' }],
    })] }));
    Object.assign(model.findings[0], { mockup: { description: 'Vorher' }, mockupImage: 'data:image/png;base64,AA==' });
    const html = renderLangfassung(model);
    const chapter = html.slice(html.indexOf('id="bef-1"'));
    const t = texts(language).long;
    const at = (needle) => chapter.indexOf(needle);
    const order = [`Steckbrief`, 'Beleg-Bild', t.mockup, t.steps, t.draft, t.officialSources].map((n) => (n === 'Steckbrief' ? at(t.profile(1)) : at(n)));
    assert.ok(order.every((i) => i > 0), `${language}: all parts present ${order}`);
    assert.deepEqual([...order].sort((a, b) => a - b), order, `${language}: fixed order`);
  }
});

test('W-006: every h1 chapter of the long report opens with a purpose sentence, in German and English', () => {
  for (const language of ['de', 'en']) {
    const html = renderLangfassung(buildModel(base({ language, findings: [finding({ prio: 1 }), finding({ prio: 2 }), finding({ prio: 3 })], assumptions: [{ question: 'Q', assumption: 'A', evidence: 'E', consequence: 'C', confirmed: true }], upcoming: [] })), { promptChapter: true });
    const t = texts(language).long;
    for (const [id, lead] of [['kurzzeichen', t.abbreviationsLead], ['prio-1', texts(language).prio[1].lead], ['prio-2', texts(language).prio[2].lead], ['prio-3', texts(language).prio[3].lead], ['ki-prompt', t.promptLead], ['manuell', t.manualLead], ['umfang', t.scopeLead], ['kommend', t.upcomingLead], ['abbildungen', t.figuresLead], ['tabellen', t.tablesLead], ['quellen', t.sourcesLead], ['rechtshinweis', t.disclaimerLead]]) {
      const section = html.slice(html.indexOf(`id="${id}"`));
      const h1End = section.indexOf('</h1>');
      assert.ok(h1End > 0 && section.slice(h1End, h1End + lead.length + 40).includes(lead), `${language}/${id}: purpose sentence right after the heading`);
    }
  }
});

test('W-006 (91a): checks without finding are one comma-separated line; discarded hits stay one sentence each', () => {
  const html = renderLangfassung(buildModel(base({ okChecks: ['IMP-01 Impressum verlinkt', 'DSE-01 Datenschutz verlinkt'], dropped: ['UWG-02: Fachartikel mit Umweltwort, daher verworfen.'] })));
  const scope = html.slice(html.indexOf('id="umfang"'), html.indexOf('id="kommend"'));
  assert.ok(scope.includes('<p>IMP-01 Impressum verlinkt, DSE-01 Datenschutz verlinkt</p>'));
  assert.ok(!scope.includes('<li>IMP-01'));
  assert.ok(scope.includes('<li>UWG-02: Fachartikel mit Umweltwort, daher verworfen.</li>'));
});

test('W-003: "wishes" is validated, listed under the assumptions in the long report (escaped) and in one line in the short report', () => {
  assert.doesNotThrow(() => buildModel(base({ wishes: WISHES })));
  assert.doesNotThrow(() => buildModel(base()));
  for (const bad of ['text', [], [{ wish: 'x' }], [{ handling: 'x' }], [{ wish: ' ', handling: 'x' }], ['x'], Array.from({ length: 31 }, () => WISHES[0])]) {
    assert.throws(() => buildModel(base({ wishes: bad })), /"wishes"/, JSON.stringify(bad).slice(0, 40));
  }
  for (const [language, title, head] of [['de', 'Besondere Wünsche und Anweisungen', /Wunsch<\/th><th>Umsetzung/], ['en', 'Special wishes and instructions', /Wish<\/th><th>How it was handled/]]) {
    const model = buildModel(base({ language, wishes: WISHES, assumptions: [{ question: 'Q?', assumption: 'A', evidence: 'E', consequence: 'C', confirmed: true }] }));
    const manual = renderLangfassung(model);
    const part = manual.slice(manual.indexOf('id="manuell"'));
    assert.ok(part.includes(`<h3>${title}</h3>`), language);
    assert.match(part, head);
    assert.ok(part.indexOf(`<h3>${texts(language).long.assumptions}</h3>`) < part.indexOf(`<h3>${title}</h3>`), 'after the assumptions');
    assert.ok(part.includes('Schrift &lt;b&gt;größer&lt;/b&gt;'));
    assert.match(renderKurzbericht(model), language === 'de' ? /<strong>Wünsche:<\/strong> Cookie-Abfrage besonders prüfen \(Zuerst geprüft/ : /<strong>Wishes:<\/strong> Cookie-Abfrage/);
  }
  assert.ok(!renderLangfassung(buildModel(base())).includes('Besondere Wünsche'));
  assert.ok(!renderKurzbericht(buildModel(base())).includes('Wünsche:'));
});

test('W-008: the AI prompt names the wishes and how they were handled, line breaks turned into spaces; without wishes no section', () => {
  for (const language of ['de', 'en']) {
    const p = texts(language).prompt;
    const prompt = renderKiPrompt(buildModel(base({ language, wishes: [{ wish: 'Zeile eins\nZeile zwei', handling: 'ok\r\nweiter' }] })));
    assert.ok(prompt.includes(`## ${p.wishes}`), language);
    assert.ok(prompt.includes(p.wishLine(1, 'Zeile eins Zeile zwei')));
    assert.ok(prompt.includes(`${p.wishHandling}: ok weiter`));
    assert.ok(!renderKiPrompt(buildModel(base({ language }))).includes(p.wishes));
  }
});

test('W-009: an assumption with confirmed false is marked "nicht bestätigt" in both PDFs; confirmed true stays unmarked; a missing field and other values are refused (F-0126a)', () => {
  const assumptions = [
    { question: 'Verkauf an Verbraucher?', assumption: 'Ja.', evidence: 'E1', consequence: 'C1', confirmed: false },
    { question: 'Blog?', assumption: 'Nein.', evidence: 'E2', consequence: 'C2', confirmed: true },
    { question: 'Shop?', assumption: 'Ja.', evidence: 'E3', consequence: 'C3', confirmed: true },
  ];
  const model = buildModel(base({ assumptions }));
  const long = renderLangfassung(model);
  const rows = long.slice(long.indexOf('id="manuell"')).split('<tr>').filter((r) => r.includes('Verkauf an') || r.includes('Blog?') || r.includes('Shop?'));
  assert.equal(rows.length, 3);
  assert.ok(rows[0].includes('nicht bestätigt') && !rows[1].includes('nicht bestätigt') && !rows[2].includes('nicht bestätigt'));
  const short = renderKurzbericht(model);
  assert.equal(short.match(/nicht bestätigt/g).length, 1);
  assert.ok(renderLangfassung(buildModel(base({ language: 'en', assumptions }))).includes('not confirmed'));
  assert.throws(() => buildModel(base({ assumptions: [{ ...assumptions[0], confirmed: 'yes' }] })), /confirmed/);
  assert.throws(() => buildModel(base({ assumptions: [{ ...assumptions[0], confirmed: undefined }] })), /assumptions\[0\]\.confirmed/);
  assert.throws(() => buildModel(base({ assumptions: [null] })), /assumptions\[0\]\.confirmed/);
  assert.throws(() => buildModel(base({ assumptions: {} })), /assumptions must be a list/);
});

test('W-009: the AI prompt marks an unconfirmed assumption, in German and English', () => {
  for (const [language, mark] of [['de', '(nicht bestätigt)'], ['en', '(not confirmed)']]) {
    const prompt = renderKiPrompt(buildModel(base({ language, assumptions: [
      { question: 'Q1?', assumption: 'A1', evidence: 'E', consequence: 'C', confirmed: false },
      { question: 'Q2?', assumption: 'A2', evidence: 'E', consequence: 'C', confirmed: true },
    ] })));
    assert.ok(prompt.includes(`- Q1? A1 ${mark}`), language);
    assert.ok(prompt.includes('- Q2? A2\n'), language);
  }
});
