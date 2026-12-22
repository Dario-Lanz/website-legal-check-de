// W-001: deleting the cached images is a separate step (scripts/delete-images.mjs) that Claude runs only after the PDFs are built AND checked.
// A rebuild after the deletion is not possible without a new scan. A reused run whose photos were deleted photographs the pages again.

import assert from 'node:assert/strict';
import { cp, mkdir, mkdtemp, readdir, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { deleteRunImages } from '../scripts/lib/report/cleanup.mjs';
import { evidenceExists } from '../scripts/lib/reuse.mjs';
import { scanSite } from '../scripts/lib/scanner.mjs';
import { serveFixture } from './helpers.mjs';

const FIXTURE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures', 'good-site');
const names = async (dir) => (await readdir(dir)).sort();
const SCRIPT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'scripts', 'delete-images.mjs');

test('build-reports has no deletion option: --delete-images is an unknown option, and the source never deletes', async () => {
  const { spawnSync } = await import('node:child_process');
  const result = spawnSync(process.execPath, ['scripts/build-reports.mjs', '--data', 'x', '--prefix', '20261126_example', '--short', '--delete-images'], { cwd: path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), encoding: 'utf8', timeout: 30000 });
  assert.notEqual(result.status, 0);
  const source = await readFile(new URL('../scripts/build-reports.mjs', import.meta.url), 'utf8');
  assert.ok(!/'delete-images'|deleteImages|deleteRunImages/.test(source), 'buildReports has no deletion option');
});

/** A run folder with daten/ (scan.json, belege/a.jpg, report.json) and the given PDFs. */
async function makeRun(base, pdfs = ['20261126_x_Kurzbericht.pdf']) {
  const run = path.join(base, 'run');
  const daten = path.join(run, 'daten');
  await mkdir(path.join(daten, 'belege'), { recursive: true });
  for (const f of ['belege/a.jpg', 'scan.json', 'report.json']) await writeFile(path.join(daten, f), 'x');
  for (const f of pdfs) await writeFile(path.join(run, f), '%PDF-1.7');
  return { run, daten };
}

test('scripts/delete-images.mjs deletes only daten/belege/ and says what it deleted', async () => {
  const { spawnSync } = await import('node:child_process');
  const base = await mkdtemp(path.join(tmpdir(), 'wlc-cli-'));
  try {
    const daten = path.join(base, 'daten');
    await mkdir(path.join(daten, 'belege'), { recursive: true });
    await mkdir(path.join(daten, 'other'));
    for (const f of ['belege/a.jpg', 'scan.json', 'report.json', 'mock.html', 'other/keep.txt']) await writeFile(path.join(daten, f), 'x');
    await writeFile(path.join(base, '20261126_x_Langfassung.pdf'), '%PDF-1.7');
    const run = spawnSync(process.execPath, [SCRIPT, '--data', daten, '--pdf', '20261126_x_Langfassung.pdf'], { encoding: 'utf8', timeout: 30000 });
    assert.equal(run.status, 0, run.stderr);
    assert.deepEqual(JSON.parse(run.stdout.trim().split('\n').pop()), { deleted: ['belege'], skipped: [] });
    assert.deepEqual(await names(daten), ['mock.html', 'other', 'report.json', 'scan.json']);
    assert.deepEqual(await names(path.join(daten, 'other')), ['keep.txt']);
  } finally {
    await rm(base, { recursive: true, force: true });
  }
});

test('scripts/delete-images.mjs refuses when daten is a symbolic link, and without --data', async () => {
  const { spawnSync } = await import('node:child_process');
  const base = await mkdtemp(path.join(tmpdir(), 'wlc-cli2-'));
  try {
    const real = path.join(base, 'real');
    await mkdir(path.join(real, 'belege'), { recursive: true });
    await writeFile(path.join(real, 'belege', 'a.jpg'), 'x');
    await mkdir(path.join(base, 'run'));
    await symlink(real, path.join(base, 'run', 'daten'));
    const run = spawnSync(process.execPath, [SCRIPT, '--data', path.join(base, 'run', 'daten')], { encoding: 'utf8', timeout: 30000 });
    assert.notEqual(run.status, 0);
    assert.match(run.stderr, /symbolic link/i);
    assert.deepEqual(await names(path.join(real, 'belege')), ['a.jpg']);
    assert.notEqual(spawnSync(process.execPath, [SCRIPT], { encoding: 'utf8', timeout: 30000 }).status, 0);
  } finally {
    await rm(base, { recursive: true, force: true });
  }
});

test('scripts/delete-images.mjs refuses a link given with a trailing slash, a folder without scan.json, and a missing or empty PDF', async () => {
  const { spawnSync } = await import('node:child_process');
  const base = await mkdtemp(path.join(tmpdir(), 'wlc-cli3-'));
  const del = (...args) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8', timeout: 30000 });
  try {
    const { run, daten } = await makeRun(base);
    const pdf = ['--pdf', '20261126_x_Kurzbericht.pdf'];
    await mkdir(path.join(base, 'other'));
    await symlink(daten, path.join(base, 'other', 'daten'));
    let result = del('--data', path.join(base, 'other', 'daten') + path.sep, ...pdf);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /symbolic link/i);
    result = del('--data', daten);
    assert.notEqual(result.status, 0, 'without --pdf nothing is deleted');
    result = del('--data', daten, '--pdf', '20261126_x_Langfassung.pdf');
    assert.notEqual(result.status, 0, 'a PDF that was not built: nothing is deleted');
    await writeFile(path.join(run, 'leer.pdf'), '');
    result = del('--data', daten, '--pdf', 'leer.pdf');
    assert.notEqual(result.status, 0, 'an empty PDF: nothing is deleted');
    result = del('--data', daten, '--pdf', '../x.pdf');
    assert.notEqual(result.status, 0, 'a PDF outside the run folder does not count');
    await writeFile(path.join(run, 'notes.txt'), 'text');
    await writeFile(path.join(run, 'fake.pdf'), 'no pdf');
    await mkdir(path.join(run, 'sub.pdf'));
    await symlink(path.join(run, '20261126_x_Kurzbericht.pdf'), path.join(run, 'link.pdf'));
    for (const name of ['notes.txt', 'fake.pdf', 'sub.pdf', 'link.pdf', 'daten']) {
      result = del('--data', daten, '--pdf', name);
      assert.notEqual(result.status, 0, `"${name}" is no PDF file of the run`);
    }
    assert.deepEqual(await names(path.join(daten, 'belege')), ['a.jpg']);
    await rm(path.join(daten, 'scan.json'));
    await writeFile(path.join(base, 'outside.json'), 'x');
    await symlink(path.join(base, 'outside.json'), path.join(daten, 'scan.json'));
    result = del('--data', daten, ...pdf);
    assert.notEqual(result.status, 0, 'scan.json as a link does not count');
    await rm(path.join(daten, 'scan.json'));
    result = del('--data', daten, ...pdf);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /scan\.json/);
    assert.deepEqual(await names(path.join(daten, 'belege')), ['a.jpg']);
  } finally {
    await rm(base, { recursive: true, force: true });
  }
});

test('deleteRunImages: a link is left alone, a missing folder is no error, a folder not named "daten" is refused', async () => {
  const base = await mkdtemp(path.join(tmpdir(), 'wlc-del2-'));
  try {
    const daten = path.join(base, 'daten');
    const elsewhere = path.join(base, 'elsewhere');
    await mkdir(daten, { recursive: true });
    await mkdir(elsewhere);
    await writeFile(path.join(elsewhere, 'keep.txt'), 'keep me');
    assert.deepEqual(await deleteRunImages(daten), { deleted: [], skipped: [] });
    await symlink(elsewhere, path.join(daten, 'belege'));
    assert.deepEqual(await deleteRunImages(daten), { deleted: [], skipped: ['belege'] });
    assert.deepEqual(await names(elsewhere), ['keep.txt']);
    await assert.rejects(deleteRunImages(elsewhere), /named "daten"/);
  } finally {
    await rm(base, { recursive: true, force: true });
  }
});

test('evidenceExists: true with all photos, false when one is missing, true for a page without photos', async () => {
  const base = await mkdtemp(path.join(tmpdir(), 'wlc-ev-'));
  try {
    await mkdir(path.join(base, 'belege'));
    await writeFile(path.join(base, 'belege', 'a.jpg'), 'x');
    assert.equal(await evidenceExists(base, { screenshots: { ansicht: 'belege/a.jpg' } }), true);
    assert.equal(await evidenceExists(base, { screenshots: { ansicht: 'belege/a.jpg', fusszeile: 'belege/b.jpg' } }), false);
    assert.equal(await evidenceExists(base, {}), true);
  } finally {
    await rm(base, { recursive: true, force: true });
  }
});

test('reuse: unchanged pages whose earlier photos were deleted are photographed again, not pointed to a missing file', async () => {
  const site = await mkdtemp(path.join(tmpdir(), 'wlc-site-'));
  const parent = await mkdtemp(path.join(tmpdir(), 'wlc-runs-'));
  await cp(FIXTURE, site, { recursive: true });
  const server = await serveFixture(site);
  const fast = { delayMs: 0, settleMs: 300, launchArgs: server.launchArgs };
  try {
    const old = await scanSite({ startUrl: server.base, outDir: path.join(parent, 'run1', 'daten'), ...fast });
    await rm(path.join(parent, 'run1', 'daten', 'belege'), { recursive: true, force: true });
    const second = path.join(parent, 'run2', 'daten');
    const scan = await scanSite({ startUrl: server.base, outDir: second, reuseFrom: path.join(parent, 'run1'), ...fast });
    assert.deepEqual(scan.reuse.unchangedPages, [], 'no page keeps a pointer to the deleted photos');
    assert.deepEqual(scan.reuse.changedPages, [], 'nothing changed on the site');
    assert.deepEqual([...scan.reuse.rephotographedPages].sort(), old.pages.map((p) => p.url).sort());
    for (const page of scan.pages) {
      for (const shot of Object.values(page.screenshots ?? {})) {
        assert.match(shot, /^belege\//, `a new photo of this run: ${shot}`);
        await readFile(path.join(second, shot));
      }
    }
  } finally {
    await server.close();
    await rm(site, { recursive: true, force: true });
    await rm(parent, { recursive: true, force: true });
  }
});

test('W-001: both built PDFs keep their photos after daten/belege/ was deleted', async () => {
  const { spawnSync } = await import('node:child_process');
  const { chromium } = await import('playwright');
  const { buildReports } = await import('../scripts/build-reports.mjs');
  const base = await mkdtemp(path.join(tmpdir(), 'wlc-keep-'));
  try {
    const daten = path.join(base, 'daten');
    await mkdir(path.join(daten, 'belege'), { recursive: true });
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
      await page.setContent('<body style="margin:0;background:linear-gradient(#08f,#f80);height:900px"></body>');
      await page.screenshot({ path: path.join(daten, 'belege', 'a.png') });
    } finally {
      await browser.close();
    }
    await writeFile(path.join(daten, 'scan.json'), '{}');
    await writeFile(path.join(daten, 'mock.html'), '<!doctype html><meta charset="utf-8"><img src="belege/a.png" width="600"><h1>Vorschlag</h1>');
    const report = path.join(daten, 'report.json');
    await writeFile(report, JSON.stringify({
      site: 'example.de', date: '22.12.2026', pagesScanned: 1, checklistStatus: '22.12.2026',
      findings: [{ prio: 1, kind: 'gap', title: 'T', what: 'W', where: '/x/', law: 'L', fix: 'F', evidence: 'E', summary: 'S', plain: { where: 'a', law: 'b', evidence: 'c' }, figures: [{ src: 'belege/a.png', caption: 'Startseite' }], mockup: { file: 'mock.html', description: 'Korrektur' } }],
    }));
    const built = await buildReports(report, '20261222_example', { short: true, long: true });
    const pdfs = [built.Kurzbericht.pdf, built.Langfassung.pdf];
    const before = await Promise.all(pdfs.map((f) => readFile(f)));
    const run = spawnSync(process.execPath, [SCRIPT, '--data', daten, ...pdfs.flatMap((f) => ['--pdf', path.basename(f)])], { encoding: 'utf8', timeout: 30000 });
    assert.equal(run.status, 0, run.stderr);
    assert.ok(!(await names(daten)).includes('belege'));
    const after = await Promise.all(pdfs.map((f) => readFile(f)));
    after.forEach((bytes, i) => assert.ok(bytes.equals(before[i]), `${path.basename(pdfs[i])} is unchanged`));
    // The photos are embedded: evidence photo and before/after image are drawn from the PDF itself, not from a file.
    const images = (after[1].toString('latin1').match(/\/Subtype\s*\/Image/g) ?? []).length;
    assert.ok(images >= 2, `the long report holds ${images} images`);
  } finally {
    await rm(base, { recursive: true, force: true });
  }
});
