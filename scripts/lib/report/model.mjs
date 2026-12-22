// Report data (written by Claude as report.json) -> validated, sorted model shared by
// the short and the long PDF, so both list the findings in the same order.

import { readFileSync } from 'node:fs';
import { handoverNotices } from './handover-steps.mjs';
import { texts } from './i18n.mjs';
import { esc, escCell, escHtml, link, typography } from './html-escape.mjs';
import { expandWhere } from './where-links.mjs';

const PACKAGE = JSON.parse(readFileSync(new URL('../../../package.json', import.meta.url), 'utf8'));

/** Name, version and repository of this skill, shown at the top of both PDFs. */
export const TOOL = { name: PACKAGE.name, version: PACKAGE.version, url: PACKAGE.homepage };

/** Year the skill was first published, for the copyright notice. */
const COPYRIGHT_YEAR = 2026;

/** Copyright of the skill and its repository (not of the report), named next to the repository link. */
export const COPYRIGHT = `© ${COPYRIGHT_YEAR} ${PACKAGE.author} · ${PACKAGE.license}`;

/** LinkedIn profile of the copyright holder, reached through the QR code on the first page. */
const AUTHOR_PROFILE = 'https://www.linkedin.com/in/dario-lanz-30731a154/';

/** LinkedIn's own profile QR code (links to AUTHOR_PROFILE with ?fromQR=1), redrawn as SVG module by module and checked by decoding (static file, no runtime dependency). */
const AUTHOR_QR_SVG = readFileSync(new URL('../../../data/linkedin-qr.svg', import.meta.url), 'utf8');

/** Styles for the repository line with the small QR code on its right. */
export const TOOL_ROW_CSS = `
  .tool-row { display: flex; align-items: flex-start; gap: 4mm; }
  .tool-row p { flex: 1; }
  .qr { display: block; width: 15mm; text-align: center; color: #888; font-size: 7pt; line-height: 1.2; text-decoration: none; }
  .qr svg { display: block; width: 15mm; height: 15mm; }
`;

export { esc, escCell, escHtml, link, typography };

const PRIORITIES = [1, 2, 3];
const KINDS = new Set(['gap', 'check']);
function requireFields(object, fields, where) {
  for (const field of fields) {
    const value = object?.[field];
    if (value === undefined || value === null || (typeof value === 'string' && value.trim() === '')) {
      throw new Error(`report.json: missing "${field}" in ${where}`);
    }
  }
}

function checkFinding(f, index) {
  const where = `findings[${index}]`;
  requireFields(f, ['prio', 'kind', 'title', 'summary', 'what', 'where', 'law', 'fix', 'evidence'], where);
  requireFields(f.plain, ['where', 'law', 'evidence'], `${where}.plain`);
  if (!PRIORITIES.includes(f.prio)) throw new Error(`report.json: ${where}.prio must be 1, 2 or 3`);
  if (!KINDS.has(f.kind)) throw new Error(`report.json: ${where}.kind must be "gap" or "check"`);
  if (f.abmahnung === null) throw new Error(`report.json: ${where}.abmahnung is null: decide abmahnung: true or false, see abmahnungHint`);
  for (const fig of f.figures ?? []) requireFields(fig, ['src', 'caption'], `${where}.figures`);
  checkSources(f.sources, `${where}.sources`);
}

/** Most wishes the report lists (question 7 takes one free text; this bounds the list). */
const MAX_WISHES = 30;

const isText = (v) => typeof v === 'string' && v.trim() !== '';

/** Wishes of the free-text question (W-003): a non-empty list of { wish, handling } texts, handling saying how each wish was dealt with. */
function checkWishes(wishes) {
  if (wishes === undefined || wishes === null) return;
  if (!Array.isArray(wishes) || wishes.length === 0 || wishes.length > MAX_WISHES) throw new Error(`report.json: "wishes" must be a list of 1 to ${MAX_WISHES} items`);
  wishes.forEach((item, i) => {
    if (!item || typeof item !== 'object' || !isText(item.wish)) throw new Error(`report.json: "wishes"[${i}].wish must be a text`);
    if (!isText(item.handling)) throw new Error(`report.json: "wishes"[${i}].handling must be a text (how the wish was handled)`);
  });
}

/** Scope assumptions: "confirmed" is required (decision F-0126a), true (user confirmed or corrected, W-009) or false (nobody could answer). */
function checkAssumptions(assumptions) {
  if (assumptions !== undefined && !Array.isArray(assumptions)) throw new Error('report.json: assumptions must be a list');
  (assumptions ?? []).forEach((a, i) => {
    if (typeof a?.confirmed !== 'boolean') throw new Error(`report.json: assumptions[${i}].confirmed is required and must be true or false`);
  });
}

/** Every cited source needs title, URL, use and the date it was fetched (decision 98a). */
function checkSources(sources, where) {
  for (const s of sources ?? []) requireFields(s, ['title', 'url', 'use', 'retrieved'], where);
}

/**
 * Validate and normalise report data. Findings are sorted by priority, keeping the
 * given order within a priority, and numbered 1..n.
 * @param {object} data parsed report.json
 * @param {object} [customTexts] translated text set for another document language (decision 41a)
 */
export function buildModel(data, customTexts) {
  requireFields(data, ['site', 'date', 'pagesScanned', 'checklistStatus', 'findings'], 'report');
  data.findings.forEach(checkFinding);
  checkWishes(data.wishes);
  checkAssumptions(data.assumptions);
  (data.upcoming ?? []).forEach((u, i) => checkSources(u.sources, `upcoming[${i}].sources`));
  const findings = PRIORITIES.flatMap((prio) => data.findings.filter((f) => f.prio === prio))
    .map((f, i) => ({ ...f, no: i + 1, steps: f.steps ?? [], figures: f.figures ?? [], sources: f.sources ?? [], abmahnung: Boolean(f.abmahnung) }));
  const language = customTexts ? customTexts.lang : (data.language === 'en' ? 'en' : 'de');
  const t = customTexts ?? texts(language);
  findings.forEach((f) => { f.whereFull = expandWhere(f.where, data.site, t); });
  return {
    language, t, platform: data.platform ?? null,
    site: data.site, date: data.date, time: data.time ?? null, pagesScanned: data.pagesScanned, checklistStatus: data.checklistStatus,
    assumptions: data.assumptions ?? [], wishes: data.wishes ?? [], manualChecks: data.manualChecks ?? [], upcoming: data.upcoming ?? [],
    scanNotes: data.scanNotes ?? [], okChecks: data.okChecks ?? [], dropped: data.dropped ?? [], sourceUpdate: data.sourceUpdate ?? null,
    // W-010 (164a): suspected handovers are notices for the agent, never a build error.
    handoverNotices: handoverNotices(data.findings),
    findings, byPrio: PRIORITIES.map((prio) => ({ prio, findings: findings.filter((f) => f.prio === prio) })),
  };
}

/** All sources cited anywhere in the report, de-duplicated by URL, in order of first use. */
export function collectSources(model) {
  const seen = new Map();
  const add = (s) => { if (!seen.has(s.url)) seen.set(s.url, { ...s, no: seen.size + 1 }); };
  model.findings.forEach((f) => f.sources.forEach(add));
  model.upcoming.forEach((u) => (u.sources ?? []).forEach(add));
  return [...seen.values()];
}

export const ABMAHN_ICON = '<svg class="warn" viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M12 2 1 21h22L12 2z" fill="#b45309"/><path d="M11 9h2v6h-2zM11 17h2v2h-2z" fill="#fff"/></svg>';


/** One line naming the skill with a clickable link to its repository and the repository's copyright. */
export function toolLine(t) {
  return `${t.tool(esc(TOOL.name), esc(TOOL.version), link(TOOL.url, TOOL.url.replace(/^https:\/\//, '')))} · ${esc(COPYRIGHT)}`;
}

/** Repository line with the QR code to the copyright holder's LinkedIn profile on its right. */
export function toolRow(t, className) {
  return `<div class="tool-row"><p class="${className}">${toolLine(t)}</p><a class="qr" href="${AUTHOR_PROFILE}">${AUTHOR_QR_SVG.trim()}<span>LinkedIn</span></a></div>`;
}

/** Detected system as one line, e.g. "Erkanntes System: WordPress (WooCommerce, Divi)". */
export function platformLine(model) {
  const p = model.platform;
  return p?.name ? model.t.platform(p.name, (p.extras ?? []).join(', ')) : model.t.platformUnknown;
}
