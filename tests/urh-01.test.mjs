// W-004 (decision 95a): URH-01, a hint (priority 3, no warning-letter marker) when the imprint, terms or privacy policy
// reserve the use of the content for AI training / text and data mining in words only, and no machine-readable
// reservation is found (robots.txt rules for AI training crawlers, /.well-known/tdmrep.json, meta tag tdm-reservation).

import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { checkReservation, hasMachineReadableReservation, RESERVATION_TOPIC, RESERVATION_VERB, statesReservation } from '../scripts/lib/checks/reservation.mjs';
import { AI_TRAINING_TOKENS, hasTdmReservation, parseRobotsAiRules, probeReservation } from '../scripts/lib/reservation-probe.mjs';
import { runChecks } from '../scripts/lib/checks/index.mjs';
import { serveFixture } from './helpers.mjs';

const WORDS = 'Die Nutzung der Inhalte für das Training von KI-Systemen sowie Text und Data Mining ist ausdrücklich vorbehalten (§ 44b UrhG).';
const page = (index, pageType, bodyText, extra = {}) => ({ index, url: `https://example.de/${pageType}`, pageType, status: 200, screenshots: {}, facts: { bodyText, footerText: '', buttons: [], title: pageType, links: [], forms: [], prices: [], ...extra } });
const scanWith = (pages, reservation) => ({ startUrl: 'https://example.de/', host: 'example.de', pages, requests: [], cookies: [], transport: {}, reservation });
const NONE = { robots: { fetched: true, trainingDisallowed: [] }, tdmrep: false };
const hint = (scan) => checkReservation(scan).filter((f) => f.check === 'URH-01');

test('a reservation in words only: one hint with the pages and no machine-readable form', () => {
  const found = hint(scanWith([page(0, 'privacy', WORDS), page(1, 'imprint', 'Impressum')], NONE));
  assert.equal(found.length, 1);
  assert.equal(found[0].status, 'hint');
  assert.deepEqual(found[0].pages, ['https://example.de/privacy']);
  assert.deepEqual(found[0].evidence.machineReadable, { robots: [], tdmrep: false, metaTag: false });
});

test('robots.txt rules that disallow AI training crawlers: no hint', () => {
  const scan = scanWith([page(0, 'terms', WORDS)], { robots: { fetched: true, trainingDisallowed: ['GPTBot'] }, tdmrep: false });
  assert.deepEqual(hint(scan), []);
});

test('/.well-known/tdmrep.json: no hint', () => {
  assert.deepEqual(hint(scanWith([page(0, 'imprint', WORDS)], { robots: { fetched: true, trainingDisallowed: [] }, tdmrep: true })), []);
});

test('the meta tag tdm-reservation: no hint; a value of 0 does not count', () => {
  assert.deepEqual(hint(scanWith([page(0, 'privacy', WORDS), page(1, 'other', 'x', { tdmReservation: '1' })], NONE)), []);
  assert.equal(hint(scanWith([page(0, 'privacy', WORDS), page(1, 'other', 'x', { tdmReservation: '0' })], NONE)).length, 1);
});

test('no reservation in the legal texts: no finding, also without any machine-readable form; ordinary mentions of "training" are no reservation', () => {
  assert.deepEqual(hint(scanWith([page(0, 'privacy', 'Wir bieten Training für Ihr Team an. Datenschutz.'), page(1, 'imprint', 'Impressum')], NONE)), []);
  assert.deepEqual(hint(scanWith([page(0, 'other', WORDS)], NONE)), [], 'only imprint, terms and privacy pages count');
  assert.equal(hint(scanWith([page(0, 'terms', WORDS)], undefined)).length, 1, 'a scan from before v1.20.0 has no probe data: the hint is possible, the evidence says unknown');
});

test('English wording and robots.txt unreachable: hint with robots fetched false', () => {
  const found = hint(scanWith([page(0, 'privacy', 'We reserve all rights to text and data mining and the use of this content for AI training.')], { robots: { fetched: false, trainingDisallowed: [] }, tdmrep: false }));
  assert.equal(found.length, 1);
  assert.equal(found[0].evidence.robotsFetched, false);
});

test('runChecks includes URH-01', () => {
  const result = runChecks(scanWith([page(0, 'privacy', WORDS)], NONE));
  assert.ok(result.findings.some((f) => f.check === 'URH-01'));
});

test('helpers: words pattern and machine-readable decision', () => {
  assert.match(WORDS, RESERVATION_TOPIC);
  assert.match(WORDS, RESERVATION_VERB);
  assert.equal(hasMachineReadableReservation(scanWith([], NONE)).any, false);
});

test('robots.txt parser: training tokens in a group with a Disallow of the root count; * groups, Allow-only groups and other tokens do not', () => {
  const robots = [
    'User-agent: *', 'Disallow: /private/', '',
    'User-agent: GPTBot', 'User-agent: ClaudeBot', 'Disallow: /', '',
    'user-agent: google-extended', 'Disallow: /', '',
    'User-agent: CCBot', 'Disallow: /', '',
    'User-agent: Applebot-Extended', 'Allow: /', 'Disallow:', '',
  ].join('\n');
  assert.deepEqual(parseRobotsAiRules(robots), ['ClaudeBot', 'GPTBot', 'Google-Extended']);
  assert.deepEqual(parseRobotsAiRules(''), []);
  for (const token of ['GPTBot', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended']) assert.ok(AI_TRAINING_TOKENS.includes(token), token);
  assert.ok(!AI_TRAINING_TOKENS.includes('ChatGPT-User') && !AI_TRAINING_TOKENS.includes('CCBot'));
});

test('common German wordings count: „behält sich … vor“, „verboten“, „nicht zulässig“, „Trainieren von KI“, abbreviations such as „z. B.“', () => {
  for (const text of [
    'Der Betreiber behält sich eine Nutzung der Inhalte für kommerzielles Text- und Data-Mining im Sinne von § 44b UrhG ausdrücklich vor.',
    'Die Nutzung zum Training künstlicher Intelligenz ist verboten.',
    'Das Training von KI-Systemen (z. B. Sprachmodelle) mit unseren Inhalten ist untersagt.',
    'Eine Verwendung zum Trainieren von KI-Modellen ist untersagt.',
    'Text und Data Mining i. S. d. § 44b Abs. 3 UrhG ist nicht zulässig.',
  ]) assert.equal(statesReservation(text), true, text);
  assert.equal(statesReservation('Wir behalten uns Änderungen vor. Wir nutzen KI-Training nicht.'), false);
  for (const text of [
    'Der Betreiber behält sich die Nutzung für Text und Data Mining gem. § 44b Abs. 3 UrhG ausdrücklich vor.',
    'Wir behalten uns alle Rechte bzgl. Text und Data Mining vor.',
    'Wir behalten uns gemäß § 44b Abs. 3 UrhG i. V. m. Art. 4 DSM-Richtlinie das Text und Data Mining ausdrücklich vor.',
    'Wir behalten uns das sog. Text und Data Mining ausdrücklich vor.',
    'Wir behalten uns die Nutzung i. S. v. Text und Data Mining vor.',
    'Wir behalten uns alle Rechte inkl. Text und Data Mining vor.',
    'Der Anbieter behält sich die Nutzung der Inhalte, insb. KI-Training, vor.',
    'Text und Data Mining behält sich die Muster GmbH & Co. KG ausdrücklich vor.',
  ]) assert.equal(statesReservation(text), true, text);
});

test('no reservation: „Reservierung“, an opt-out of a service, and real sentence ends after „usw.“, „etc.“ or „lit. a.“', () => {
  for (const text of [
    'Bei der Reservierung eines Tisches nutzen wir kein Training von KI.',
    'Ihre Daten werden nicht zum Training von KI-Modellen verwendet (Opt-out bei einem Dienst aktiviert).',
    'Dabei nutzen wir kein KI-Training usw. Änderungen und Irrtümer vorbehalten.',
    'Dabei nutzen wir kein KI-Training etc. Änderungen und Irrtümer vorbehalten.',
    'Rechtsgrundlage für das Training von KI ist Art. 6 Abs. 1 lit. a. Änderungen dieser Erklärung bleiben vorbehalten.',
  ]) assert.equal(statesReservation(text), false, text);
  assert.equal(statesReservation('We reserve the right to use of this content for AI training.'), true);
});

test('meta tag tdm-reservation counts only with the value 1', () => {
  assert.equal(hint(scanWith([page(0, 'privacy', WORDS), page(1, 'other', 'x', { tdmReservation: '' })], NONE)).length, 1);
  assert.equal(hint(scanWith([page(0, 'privacy', WORDS), page(1, 'other', 'x', { tdmReservation: 'ja' })], NONE)).length, 1);
  assert.deepEqual(hint(scanWith([page(0, 'privacy', WORDS), page(1, 'other', 'x', { tdmReservation: ' 1 ' })], NONE)), []);
});

test('robots.txt parser: "User-agent: *" with "Disallow: /" counts as a machine-readable reservation (decision F-0197a)', () => {
  assert.deepEqual(parseRobotsAiRules('User-agent: *\nDisallow: /\n'), ['*']);
  assert.deepEqual(parseRobotsAiRules('User-agent: *\nDisallow: /*\n\nUser-agent: GPTBot\nDisallow: /\n'), ['*', 'GPTBot']);
});

test('robots.txt parser: "*" does not count when an AI training crawler is explicitly allowed (decision F-0125a)', () => {
  assert.deepEqual(parseRobotsAiRules('User-agent: *\nDisallow: /\n\nUser-agent: GPTBot\nAllow: /\n'), []);
  assert.deepEqual(parseRobotsAiRules('User-agent: *\nDisallow: /\n\nUser-agent: GPTBot\nDisallow:\n'), []);
  assert.deepEqual(parseRobotsAiRules('User-agent: *\nDisallow: /\n\nUser-agent: GPTBot\nDisallow: /wp-admin/\n'), [], 'own group without a root rule overrides "*"');
  assert.deepEqual(parseRobotsAiRules('User-agent: GPTBot\nAllow: /\n\nUser-agent: ClaudeBot\nDisallow: /\n\nUser-agent: *\nDisallow: /\n'), ['ClaudeBot']);
  assert.deepEqual(parseRobotsAiRules('User-agent: *\nDisallow: /\n\nUser-agent: Googlebot\nAllow: /\n'), ['*'], 'a search crawler allowed is no AI training crawler');
});

test('robots.txt parser: an Allow of the root of the same length wins, product tokens may carry a version, lone CR ends a line', () => {
  assert.deepEqual(parseRobotsAiRules('User-agent: *\nAllow: /\nDisallow: /\n'), []);
  assert.deepEqual(parseRobotsAiRules('User-agent: GPTBot\nDisallow: /\nAllow: /\n'), []);
  assert.deepEqual(parseRobotsAiRules('User-agent: GPTBot\nAllow: /\nDisallow: /*\n'), ['GPTBot'], 'the longer rule wins');
  assert.deepEqual(parseRobotsAiRules('User-agent: GPTBot/1.1\nDisallow: /\n'), ['GPTBot']);
  assert.deepEqual(parseRobotsAiRules('User-agent: *\nDisallow: /\n\nUser-agent: GPTBot/1.1\nAllow: /\n'), []);
  assert.deepEqual(parseRobotsAiRules('User-agent: GPTBot\rDisallow: /\r'), ['GPTBot']);
  assert.deepEqual(parseRobotsAiRules('User-agent: *\nDisallow: /wp-admin/\n'), []);
  const scan = scanWith([page(0, 'terms', WORDS)], { robots: { fetched: true, trainingDisallowed: ['*'] }, tdmrep: false });
  assert.deepEqual(hint(scan), []);
});

test('probe: reads robots.txt and tdmrep.json of a local site; invalid JSON, an HTML answer or a tdmrep.json without reservation is no tdmrep.json', async () => {
  const root = await mkdtemp(path.join(tmpdir(), 'wlc-urh-'));
  await mkdir(path.join(root, '.well-known'));
  await writeFile(path.join(root, 'robots.txt'), 'User-agent: GPTBot\nDisallow: /\n');
  await writeFile(path.join(root, '.well-known', 'tdmrep.json'), '[{"location": "/", "tdm-reservation": 1}]');
  const server = await serveFixture(root);
  try {
    assert.deepEqual(await probeReservation(new URL(server.base), { allowInternal: true }), { robots: { fetched: true, trainingDisallowed: ['GPTBot'] }, tdmrep: true });
    await writeFile(path.join(root, '.well-known', 'tdmrep.json'), '<html>nicht gefunden</html>');
    assert.equal((await probeReservation(new URL(server.base), { allowInternal: true })).tdmrep, false);
    await rm(path.join(root, 'robots.txt'));
    assert.deepEqual((await probeReservation(new URL(server.base), { allowInternal: true })).robots, { fetched: false, trainingDisallowed: [] });
  } finally {
    await server.close();
    await rm(root, { recursive: true, force: true });
  }
});

test('data/ai-crawlers.json: training tokens only from the sister skill list, with its sources named', async () => {
  const data = JSON.parse(await readFile(new URL('../data/ai-crawlers.json', import.meta.url), 'utf8'));
  assert.match(data._comment, /developers\.openai\.com\/api\/docs\/bots/);
  assert.match(data._comment, /rfc-editor\.org\/rfc\/rfc9309/);
  assert.ok(data.tokens.every((t) => t.category === 'training' || t.robotsControl));
  assert.deepEqual(AI_TRAINING_TOKENS, data.tokens.map((t) => t.token));
});

test('false positives: a word that merely ends in "ki"/"ai", a reservation verb in another sentence, and visitors\' rights are no reservation', () => {
  for (const text of [
    'Unser Ski-Training für Kinder. Änderungen vorbehalten.',
    'Wir nutzen Ihre Daten nicht zum Training von KI. Sie können der Verarbeitung widersprechen.',
    'Taiki training für Anfänger. Alle Rechte vorbehalten.',
    'Mai Training im Park. Änderungen vorbehalten.',
    'Text und Data Mining ist ein Forschungsfeld. Preisänderungen vorbehalten.',
  ]) assert.equal(statesReservation(text), false, text);
  for (const text of [
    'Wir behalten uns die Nutzung für das Training von KI ausdrücklich vor, sie ist vorbehalten.',
    'Die Nutzung der Inhalte für KI-Training ist untersagt.',
    'Text and data mining is reserved (§ 44b UrhG).',
  ]) assert.equal(statesReservation(text), true, text);
  const scan = scanWith([page(0, 'privacy', 'Unser Ski-Training für Kinder. Änderungen vorbehalten.')], NONE);
  assert.deepEqual(hint(scan), []);
});

test('robots.txt: a rule for one folder is no reservation; "/*" counts as the root', () => {
  assert.deepEqual(parseRobotsAiRules('User-agent: GPTBot\nDisallow: /wp-admin/\n'), []);
  assert.deepEqual(parseRobotsAiRules('User-agent: GPTBot\nDisallow: /wp-admin/\nDisallow: /\n'), ['GPTBot']);
  assert.deepEqual(parseRobotsAiRules('User-agent: ClaudeBot\nDisallow: /*\n'), ['ClaudeBot']);
});

test('tdmrep.json: only an entry with tdm-reservation 1 counts; {}, [], 0 and non-JSON do not', () => {
  assert.equal(hasTdmReservation('[{"location": "/", "tdm-reservation": 1}]'), true);
  assert.equal(hasTdmReservation('[{"location": "/a/", "tdm-reservation": 0}, {"location": "/", "tdm-reservation": 1}]'), true);
  for (const text of ['{}', '[]', '[{"location": "/", "tdm-reservation": 0}]', '{"tdm-reservation": 1}', '[null]', '<html>', '']) assert.equal(hasTdmReservation(text), false, text);
});

test('W-012: a single letter or a code that ends a sentence splits it; abbreviations inside a sentence do not', () => {
  for (const text of [
    'Rechtsgrundlage für das KI-Training ist Art. 6 Abs. 1 lit. d. Alle Rechte vorbehalten.',
    'Zum KI-Training siehe Anlage B. Jede Vervielfältigung der Fotos ist untersagt.',
    'Das KI-Training dauert zwei Tage ca. Jede Vervielfältigung der Fotos ist untersagt.',
    'Wir nutzen KI-Training bzw. Änderungen und Irrtümer vorbehalten.',
    'Wir nutzen kein KI-Training (auch nicht bei Dienstleistern.) Alle Fotos sind geschützt, Kopien sind verboten.',
    'Wir sagen „Kein KI-Training.“ Jede Vervielfältigung der Fotos ist untersagt.',
    'Wir nutzen kein KI-Training. § 5 Änderungen dieser Bedingungen bleiben vorbehalten.',
    'Wir nutzen kein KI-Training. 7. Kopien der Fotos sind verboten.',
  ]) assert.equal(statesReservation(text), false, text);
  for (const text of [
    'KI-Training bzw. Text und Data Mining ist untersagt.',
    'Text und Data Mining i. S. d. Art. 4 der Richtlinie (EU) 2019/790 ist vorbehalten.',
    'Das Training von KI (Sprachmodelle usw.) Dritter mit unseren Inhalten ist untersagt.',
    'Gemäß Abs. 3 und vgl. § 44b UrhG ist Text und Data Mining vorbehalten.',
    'Alle Rechte vorbehalten, auch für Text und Data Mining.',
  ]) assert.equal(statesReservation(text), true, text);
});

test('W-012: wordings with the opposite or another meaning are no reservation', () => {
  for (const text of [
    'Wir behalten uns vor, Ihre Beiträge für das Training von KI zu verwenden.',
    'Wir behalten uns das Recht vor, Ihre Eingaben zum Training von KI-Modellen auszuwerten.',
    'We reserve the right to use your content to train AI models.',
    'Vorbehaltlich Ihrer Einwilligung nutzen wir Ihre Daten für das Training von KI.',
    'Wir behalten uns vor, Nutzerbeiträge für das Training von KI zu verwenden.',
    'Wir behalten uns das Recht vor, die von Ihnen eingegebenen Daten für KI-Training zu verwenden.',
    'Text und Data Mining ist nicht verboten.',
    'We do not reserve any rights regarding text and data mining.',
    'Your table reservation is never used for AI training.',
    'Reserve a table online; we do not use your data for AI training.',
    'Wir haben dem Anbieter die Nutzung Ihrer Eingaben zum Training von KI untersagt.',
    'Das Training von KI mit Ihren Daten ist dem Dienstleister vertraglich untersagt.',
    'We have prohibited the provider from using your data for AI training.',
  ]) assert.equal(statesReservation(text), false, text);
  for (const text of [
    'We reserve the right to use of this content for AI training.',
    'Wir behalten uns das Recht vor, Text und Data Mining zu untersagen.',
    'Wir behalten uns vor, Ihre Beiträge für KI-Training zu verwenden; Text und Data Mining durch Dritte ist untersagt.',
    'Die Nutzung unserer Inhalte und Ihrer Beiträge zum Training von KI ist untersagt.',
    'Text und Data Mining ist ohne Zustimmung durch den Anbieter untersagt.',
    'Das Recht zum Text und Data Mining ist dem Anbieter vorbehalten.',
    'The provider reserves all rights, including text and data mining.',
    'Any use for text and data mining without the prior consent of the provider is prohibited.',
    'Den Anbietern generativer KI ist Text und Data Mining untersagt.',
    'Wir nutzen Ihre Daten nicht für KI-Training; Text und Data Mining ist untersagt.',
    'Text und Data Mining unter Nutzung Ihrer Zugangsdaten ist untersagt.',
    'AI training on content from The Example Company is prohibited.',
    'For your information, the provider reserves all text and data mining rights.',
    'For your information: the provider prohibits AI training.',
    'AI training using Our Services is prohibited.',
    'Text und Data Mining Wir untersagen jede solche Nutzung.',
    'AI training We expressly prohibit any such use.',
    'Wir behalten uns vor, Nutzern und Dritten das KI-Training zu untersagen und Verstöße zu speichern.',
    'Text und Data Mining ist nicht erlaubt und nicht gestattet.',
    'Preisänderungen sowie Text und Data Mining bleiben vorbehalten.',
    'The TDM reservation applies to all content of this website.',
  ]) assert.equal(statesReservation(text), true, text);
});

test('W-012: bodyText as the scan delivers it, with all white space joined into single spaces', () => {
  const joined = (...lines) => lines.join('\n').replace(/\s+/g, ' ').trim();
  assert.equal(statesReservation(joined('KI-Training', 'Die Vervielfältigung der Fotos ist untersagt.')), false, 'a heading without a full stop is no part of the next sentence');
  assert.equal(statesReservation(joined('Text und Data Mining', 'Änderungen dieser Erklärung bleiben vorbehalten.')), false);
  assert.equal(statesReservation(joined('AI training', 'The copying of photos is prohibited.')), false);
  assert.equal(statesReservation(joined('Nutzungsvorbehalt', 'Die Nutzung der Inhalte für Text und Data Mining bleibt vorbehalten.')), true);
  const menu = 'Leistungen Preise Termine Anfahrt '.repeat(120);
  assert.ok(menu.length > 4000);
  assert.equal(statesReservation(joined(menu, 'Text und Data Mining ist ausdrücklich vorbehalten.')), true, 'a reservation after a long passage without a sentence end');
  assert.deepEqual(hint(scanWith([page(0, 'imprint', joined('Impressum', 'Muster GmbH', WORDS))], NONE)).length, 1);
});

test('W-012: long texts stay fast', () => {
  const start = Date.now();
  for (const part of ['KI-Training ', 'Wir behalten uns vor, Ihre ', 'Änderungen ', 'z. B. ', 'a. ', 'reserve the right to use your ']) statesReservation(part.repeat(20_000));
  assert.ok(Date.now() - start < 4000, `${Date.now() - start} ms`);
});
