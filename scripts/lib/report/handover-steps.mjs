// W-010 (157a, 162a, 163a, 164a, synced from website-general-check): the steps are written for the person who makes the change. A step
// that only hands the task to someone else („der Person, die das Plugin betreut, Bescheid geben“) gives that person nothing to do.
// 164a: no text pattern can tell a handover from a correct text draft or a correct step on an agency, developer or care site, so the
// build never stops on it. It lists every suspected handover as a notice in its output (`handoverNotices`); the agent checks each one
// and rewrites the step, or says in one sentence why it is correct (SKILL.md step 4). 163a: `fix` is checked like the steps.
// Text in quotation marks is ignored.

/** Who maintains the website (German), with optional prefixes such as „Plugin-“ or „Web“. */
const MAINTAINER_DE = String.raw`(?:(?:Plugin|Theme|WordPress|Shop)-)?(?:Web|Internet|Werbe)?(?:[Ee]ntwickler(?:in|innen|n|team)?|[Aa]gentur|[Ww]ebmaster(?:in)?|[Pp]rogrammierer(?:in)?|[Ww]ebdesigner(?:in)?|[Dd]ienstleister(?:in)?|[Aa]dministrator(?:in)?)|(?:Plugin|Theme)-(?:Support|Autor(?:in)?|Hersteller(?:in)?|Anbieter(?:in)?)|betreuende[nmrs]?\s+Person|Person,?\s+(?:die|der)\s+[^,;:!?]{0,60}(?:Plugin|Theme|Code|Website|Webseite|Shop)[^,;:!?]{0,40}(?:betreut|pflegt|wartet|programmiert|entwickelt)`;
/** Handing over (German infinitives and imperatives, lower case, so the nouns „Fragen“ and „Bitte“ do not count). */
const VERB_DE = String.raw`bitten|bitte|beauftragen|beauftrage|Bescheid\s+geben|Bescheid\s+sagen|in\s+Auftrag\s+geben|kontaktieren|kontaktiere|informieren|anschreiben|ansprechen|fragen|melden|wenden|wende|überlassen|umsetzen|weiterleiten|weitergeben|(?:ändern|anpassen|einbauen|erledigen|entfernen|einstellen|umsetzen|einrichten|ergänzen)\s+lassen`;
const MAINTAINER_EN = String.raw`(?:web\s+|plugin\s+|theme\s+)?(?:developer|agency|webmaster|programmer)s?|(?:plugin|theme)\s+(?:author|support|vendor)|(?:whoever|the\s+person\s+who)\s+maintains`;
const VERB_EN = String.raw`ask|tell|contact|hire|have|get|let|reach\s+out\s+to|get\s+in\s+touch\s+with|consult|talk\s+to|hand\s+(?:it|this|the\s+task)\s+(?:over\s+)?to|forward\s+(?:it|this)\s+to|send\s+(?:it|this)\s+to|pass\s+(?:it|this)\s+on\s+to`;

const L = String.raw`(?<![\p{L}])`;
const R = String.raw`(?![\p{L}-])`;

/** Suspected handovers, judged per sentence. */
const HANDOVER_PATTERNS = [
  // Maintainer before the verb: „Den Entwickler bitten“, „der Person, die das Plugin betreut, Bescheid geben“.
  new RegExp(`${L}(?:${MAINTAINER_DE})${R}[^;!?]{0,100}${L}(?:${VERB_DE})${R}`, 'u'),
  // Verb before the maintainer: „Bitten Sie Ihren Entwickler“, „Wende dich an den Plugin-Entwickler“.
  new RegExp(`${L}(?:${VERB_DE}|Bitten|Kontaktieren|Beauftragen|Wenden|Fragen|Sprechen|Sagen|Geben|Leiten)(?:\\s+(?:Sie|dich))?(?:\\s+sich)?(?:\\s+(?:an|bei|damit|dies|das))?\\s+(?:den|die|das|dem|der|einen|eine|einem|einer|Ihren|Ihre|Ihrem|Ihrer|deinen|deine|deinem|deiner)\\s+(?:zuständigen?\\s+)?(?:${MAINTAINER_DE})${R}`, 'u'),
  /jemand(en|em)?\s+mit\s+Programmierkenntnissen/u,
  /(?<![\p{L}])(Das|Dies|Dafür)\s+(muss|sollte|kann)\s+(ein|eine|der|die|Ihr|Ihre)\s+(Web)?(Entwickler|Agentur|Programmierer|Webdesigner)/u,
  new RegExp(`\\b(?:${VERB_EN})\\s+(?:a|an|the|your)?\\s*(?:${MAINTAINER_EN})\\b`, 'iu'),
  /\b(your|the|a)\s+developer\s+(should|needs\s+to|must|has\s+to)\b|\bthis\s+(needs|requires)\s+a\s+developer\b/iu,
];

/** Quoted text (drafts, menu names, labels): from an opening to the next closing quotation mark, apostrophes inside a word excepted. */
const QUOTED = /[„“"«»‚‘›‹]((?:[^„“”"«»‚‘’›‹]|(?<=\p{L})[’'](?=\p{L}))*)[“”"«»‘’‹›]|(?<![\p{L}])'((?:[^'\n]|(?<=\p{L})'(?=\p{L}))*)'(?![\p{L}])|`[^`]*`/gu;
/** Sentences of a step. Abbreviations („z. B.“, „bzw.“, „e.g.“) end no sentence. */
const SENTENCE_END = /(?<=[.;!?])(?<!(?:^|[\s(])\p{L}\.)(?<!(?:^|[\s(])(?:bzw|ca|usw|ggf|ggfs|evtl|etc|inkl|vgl|Nr|bspw|sog|e\.g|i\.e)\.)\s+/u;
/** Longest text that is checked. */
const MAX_CHECKED = 4000;
/** Longest quote of a step or fix in a notice. */
const MAX_QUOTE = 160;

/** Is the text a suspected handover? */
export function isHandover(text) {
  if (typeof text !== 'string') return false;
  return text.slice(0, MAX_CHECKED).replace(QUOTED, '""').split(SENTENCE_END)
    .some((sentence) => HANDOVER_PATTERNS.some((re) => re.test(sentence)));
}

/**
 * Suspected handovers in the steps and the `fix` of findings (164a: notices, no error).
 * @param {object[]} findings findings of report.json
 * @returns {{where: string, text: string}[]} one notice per suspected text
 */
export function handoverNotices(findings) {
  return findings.flatMap((f, index) => {
    const at = `findings[${index}] ("${f.title}")`;
    const steps = Array.isArray(f.steps) ? f.steps : [];
    return [[`${at}.fix`, f.fix], ...steps.map((step, k) => [`${at}.steps[${k}]`, step])]
      .filter(([, text]) => isHandover(text))
      .map(([where, text]) => ({ where, text: text.slice(0, MAX_QUOTE) }));
  });
}
