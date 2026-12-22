// URH-01 (W-004): does the site state a machine-readable reservation against AI training / text and data mining?
// Looks at robots.txt (rules for AI training crawlers) and /.well-known/tdmrep.json. The meta tag tdm-reservation
// comes from the page facts. Fetches are bounded by fetchText (time limit, size limit, public hosts only).

import { readFileSync } from 'node:fs';
import { fetchText } from './sitemap.mjs';

const CRAWLERS = JSON.parse(readFileSync(new URL('../../data/ai-crawlers.json', import.meta.url), 'utf8'));

/** robots.txt tokens of AI training crawlers (category training or robotsControl, data/ai-crawlers.json). */
export const AI_TRAINING_TOKENS = CRAWLERS.tokens.filter((t) => t.category === 'training' || t.robotsControl).map((t) => t.token);

/** A Disallow or Allow value that covers the whole site. */
const ROOT_RULE = /^\/\*?$/;

/**
 * AI training tokens that a robots.txt disallows: a group naming the token as user agent with a Disallow that covers the root (`/` or `/*`).
 * A rule for a single folder (`Disallow: /wp-admin/`) is no reservation of the content.
 * Group "*" with a Disallow of the root counts too and is returned as "*" (it also blocks every AI crawler; decision F-0197a),
 * unless an AI training crawler has a group of its own without such a Disallow: that crawler follows its own group and is
 * allowed explicitly (decision F-0125a).
 * @param {string} robots content of robots.txt
 * @returns {string[]} "*" and tokens in the spelling of data/ai-crawlers.json, sorted
 */
export function parseRobotsAiRules(robots) {
  const groups = readRootRules(robots);
  const isBlocked = (agent) => {
    const rules = groups.get(agent);
    return rules !== undefined && rules.disallow > rules.allow;
  };
  const isAllowedExplicitly = (agent) => groups.has(agent) && !isBlocked(agent);
  const names = AI_TRAINING_TOKENS.map((token) => token.toLowerCase());
  const blocked = AI_TRAINING_TOKENS.filter((token, i) => isBlocked(names[i]));
  if (isBlocked('*') && !names.some(isAllowedExplicitly)) blocked.push('*');
  return blocked.sort();
}

/**
 * Length of the longest root rule per user agent of a robots.txt (0 = none). The longer rule wins, at the same length
 * the Allow. Agent names are lower-case and without a version ("GPTBot/1.1" is "gptbot").
 * @param {string} robots
 * @returns {Map<string, {disallow: number, allow: number}>}
 */
function readRootRules(robots) {
  const groups = new Map();
  let agents = [];
  let inRules = false;
  for (const raw of String(robots ?? '').split(/\r\n|\r|\n/)) {
    const match = raw.replace(/#.*$/, '').trim().match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!match) continue;
    const field = match[1].toLowerCase();
    const value = match[2].trim();
    if (field === 'user-agent') {
      if (inRules) { agents = []; inRules = false; }
      const agent = value.toLowerCase().replace(/\/.*$/, '');
      agents.push(agent);
      if (!groups.has(agent)) groups.set(agent, { disallow: 0, allow: 0 });
    } else if (field === 'disallow' || field === 'allow') {
      inRules = true;
      if (!ROOT_RULE.test(value)) continue;
      for (const agent of agents) groups.get(agent)[field] = Math.max(groups.get(agent)[field], value.length);
    }
  }
  return groups;
}

/**
 * True when the text is a tdmrep.json with at least one entry whose "tdm-reservation" is 1 (a soft-404 HTML page,
 * an empty list or an object, and a value of 0 are no reservation).
 */
export function hasTdmReservation(text) {
  try {
    const value = JSON.parse(text);
    return Array.isArray(value) && value.some((entry) => entry !== null && typeof entry === 'object' && Number(entry['tdm-reservation']) === 1);
  } catch {
    return false;
  }
}

/**
 * @param {URL} start
 * @param {{allowInternal?: boolean}} [options] passed to fetchText (tests only)
 * @returns {Promise<{robots: {fetched: boolean, trainingDisallowed: string[]}, tdmrep: boolean}>}
 */
export async function probeReservation(start, options = {}) {
  const [robots, tdmrep] = await Promise.all([
    fetchText(new URL('/robots.txt', start).toString(), options),
    fetchText(new URL('/.well-known/tdmrep.json', start).toString(), options),
  ]);
  return {
    robots: { fetched: robots !== null, trainingDisallowed: robots === null ? [] : parseRobotsAiRules(robots) },
    tdmrep: tdmrep !== null && hasTdmReservation(tdmrep),
  };
}
