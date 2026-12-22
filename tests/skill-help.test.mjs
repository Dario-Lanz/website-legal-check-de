// W-013: help menu with a language question; the same guide is shown on a call without a URL. Nothing of the former help is lost.

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const skill = await readFile(new URL('../SKILL.md', import.meta.url), 'utf8');
const help = await readFile(new URL('../references/help.md', import.meta.url), 'utf8').catch(() => '');
const HELP_LINE = 'Help: when `help` is the only argument or the user asks only how to use this skill, ask only "Hilfe in welcher Sprache? / Help in which language? a) Deutsch b) English" and wait for the answer; then show `references/help.md` in that language and do nothing else.';

test('SKILL.md holds the help line word for word, exactly once, and no second version of the help', () => {
  assert.equal(skill.split('\n').filter((l) => l === HELP_LINE).length, 1);
  assert.ok(!skill.includes('Show this help in German'));
});

test('a call without a URL shows the same guide; with another request only the address is asked', () => {
  assert.match(skill, /without a URL and without another request: ask the same question, show the same guide and wait for the address/);
  assert.match(skill, /no address but another request[^\n]*ask only for the address and keep the request/);
});

test('the cancel rule names the exception for the language question of the help', () => {
  assert.match(skill, /only the language question of the help has a fixed wording without it/);
});

test('the guide is short, numbered, in English and has at least two example calls', () => {
  assert.ok(help.split('\n').length <= 35, `${help.split('\n').length} lines`);
  assert.ok((help.match(/^\d+\. /gm) ?? []).length >= 2);
  assert.ok((help.match(/`\/website-legal-check-de [^`]+`/g) ?? []).length >= 2);
  assert.deepEqual(help.split('\n').filter((l) => /\S [–—-] /.test(l)), [], 'no dash as a sentence separator');
});

test('every point of the help up to v1.20.0 is still in the guide', () => {
  const points = {
    'first-time visitor without consent': /first-time visitor who has not (agreed|consented)/,
    'start page, header, footer, navigation': /start page[^\n]*header, footer and navigation/,
    'legal pages': /imprint, privacy, terms, withdrawal, dispute resolution, accessibility/,
    'legal pages: two per type, always': /at most two per type, always/,
    'up to 20 further pages': /up to 20 further pages/,
    'missing page types from the sitemap': /shop, cart, checkout, account, contact, blog[^\n]*sitemap/,
    'evidence and fix help': /evidence[^\n]*fix/,
    'normal check': /`\/website-legal-check-de www\.example\.com`/,
    'shop or subdomain': /`\/website-legal-check-de https:\/\/shop\.example\.com`/,
    'larger sample, max. 200': /200[^\n]*with 40 subpages`/,
    'without the deep check': /without the deep check`/,
    'several websites': /`\/website-legal-check-de site-a\.com; site-b\.com`/,
    'question languages': /language of the questions/,
    'document languages': /German, English or another language/,
    'short and long report': /short report and long report as PDF/,
    'built with AI, unknown decides by the system': /built with AI[^\n]*(don't know|unknown)[^\n]*system/,
    'prompt as text file': /prompt[^\n]*text file/,
    'delete cached images': /delete the cached images/,
    'before/after images': /before\/after images/,
    'free-text wishes, skippable': /special wishes, if you have any/,
    'confirmation after the scan': /Confirm[^\n]*offers[^\n]*for whom/,
    'cancel word': /"Abbruch"/,
    'raw data folder': /`daten\/`/,
  };
  for (const [name, pattern] of Object.entries(points)) assert.match(help, pattern, name);
});
