// URH-01 (W-004, decision 95a): a reservation against AI training or text and data mining (§ 44b Abs. 3 UrhG) that the
// legal texts state in words only. Not a duty of the site owner; it protects the owner's own rights. A hint, never a gap.

import { contentPages, finding } from './helpers.mjs';

const url = (p) => p.finalUrl ?? p.url;
/** Legal text pages that may carry the reservation. */
const TEXT_TYPES = new Set(['imprint', 'terms', 'privacy']);
/** The topic: AI training or text and data mining. "KI"/"AI" must start a word ("Ski-Training", "Mai Training" are no topic). */
export const RESERVATION_TOPIC = /text[\s-]*(?:und|and|&)[\s-]*data[\s-]*mining|\btdm\b|§\s*44b|(?<!\p{L})(?:ki|ai)[\s-]*training|training\s+(?:von\s+|mit\s+|of\s+)?(?:ki(?!\p{L})|ai(?!\p{L})|k(?:ü|ue)nstliche|artificial|machine)|(?<!\p{L})(?:ki|ai)[\s-]*systeme?n?\s+(?:zu\s+)?trainier|trainier\w*\s+von\s+(?:ki|ai)(?!\p{L})|train(?:ing)?\s+(?:ai|machine)/iu;
/**
 * The reservation itself, in words. "vorbehalten" is part of "Änderungen vorbehalten" in almost every legal text, and "widersprechen"
 * names a right of visitors; so the verb counts only in the same sentence as the topic (see statesReservation), and "widersprech" is no verb.
 * "vorbehaltlich" (subject to) reserves nothing.
 */
export const RESERVATION_VERB = /nutzungsvorbehalt|vorbehalt(?!lich)|beh(?:ä|ae|a)lt\w*\s+(?:wir\s+)?(?:uns|sich)\b.*\bvor\b|untersag|verbiet|verboten|unzul(?:ä|ae)ssig|nicht\s+zul(?:ä|ae)ssig|nicht\s+gestattet|nicht\s+erlaubt|\breserv(?:e|es|ed|ing|ation)\b|prohibit|not\s+permitted|forbid/i;

/** „Änderungen und Irrtümer vorbehalten“; with the topic in between („Preisänderungen sowie Text und Data Mining bleiben vorbehalten“) it counts. */
const CHANGES_RESERVED = /(?:\p{L}{0,40}änderungen|Irrt(?:ü|ue)mer|Irrtum|Druckfehler|Zwischenverkauf)(?!\p{L})[^.!?;]{0,80}?vorbehalten/giu;
/** Wordings with a reservation verb that reserve something else; they are taken out before the verb is looked for (W-012). */
const OTHER_RESERVATIONS = [
  // The site reserves a right to use the visitors' content: „Wir behalten uns vor, Ihre Beiträge … zu verwenden“
  /beh(?:ä|ae|a)lt\w{0,3}\s+(?:wir\s+)?(?:uns|sich)\s+[^.!?;]{0,60}?(?<!\p{L})vor,?\s+(?![^.!?;]{0,300}?(?:untersag|verbiet))(?=[^.!?;]{0,80}?(?<!\p{L})(?:(?:Ihre|deine|eure)[nmrs]?\s|von\s+(?:Ihnen|dir|euch)\s|(?:Nutzer|Kunden|Besucher)\p{L}*))[^.!?;]{0,300}?(?:zu\s+(?:verwenden|nutzen|benutzen|verarbeiten|analysieren|trainieren|speichern)|auszuwerten|einzusetzen|heranzuziehen|weiterzugeben)/giu,
  /reserves?\s+the\s+right\s+to\s+(?:use|process|analy[sz]e|store|share)\s+(?:[\w-]+\s+){0,3}?(?:your|users?['’]?|visitors?['’]?|customers?['’]?)\s/giu,
  // „nicht verboten“, "do not reserve"
  /(?<!\p{L})nicht\s+(?:ausdrücklich\s+)?(?:verboten|untersagt|vorbehalten|unzul(?:ä|ae)ssig)|\bnot\s+(?:reserved?|prohibited|forbidden)\b/giu,
  // „table reservation“, "reserve a table"
  /(?:table|room|hotel|seat|restaurant|flight|ticket|booking)s?\s+reservations?/giu,
  /reserv(?:e|es|ed|ing|ations?)\s+(?:of\s+|for\s+)?(?:an?\s+|your\s+|the\s+)?(?:table|room|seat|ticket|appointment)/giu,
];

/** The visitors' data as the thing that must not be used for training, and a provider as the one who must not do it. */
const VISITOR_DATA = /(?<!\p{L})(?:Ihre|deine|eure)[nmrs]?\s+(?:[\p{L}-]+\s+){0,2}?(?:\p{L}*daten|Eingaben|Beiträge\p{L}*|Nachrichten|Angaben|Anfragen|Inhalte\p{L}*|Chat\p{L}*)|(?<!\bfor\s)\byour\s+(?:[\w-]+\s+){0,2}?(?:data|input|inputs|content|messages|posts|chats?|information)\b/iu;
const PROVIDER = /(?<!\p{L})(?:dem|den|unserem|unseren)\s+(?:[\p{L}-]+\s+){0,2}?(?:Anbietern?|Dienst(?:en)?|Dienstleistern?|Auftragsverarbeitern?)(?!\p{L})|\b(?:the|our)\s+(?:service\s+)?(?:provider|processor)s?\b/iu;
/** The site's own content: with it, a ban is a reservation of the owner's rights. */
const OWN_CONTENT = /(?<!\p{L})(?:unsere[nmrs]?|dieser|diese|der)\s+(?:[\p{L}-]+\s+){0,2}?(?:Inhalte\p{L}*|Texte\p{L}*|Werke\p{L}*|Bilder\p{L}*|Website|Webseite|Seiten?)(?!\p{L})|\b(?:our|this|these|the)\s+(?:[\w-]+\s+){0,2}?(?:content|contents|works?|texts?|images?|website|site)\b/iu;

/**
 * The site forbids a provider to train with the visitors' data (an opt-out at a service), not others to use its own content.
 * Both must be named: „der Anbieter“ alone is often the site owner itself, and what a provider reserves is no ban.
 */
const isServiceOptOut = (clause) => VISITOR_DATA.test(clause) && PROVIDER.test(clause) && !OWN_CONTENT.test(clause) && !/\breserv|vorbeh/i.test(clause);

/** Closing quotation marks and brackets after a full stop. */
const CLOSERS = /["“”»’')\]]{0,2}$/u;
/** Text up to a full stop that belongs to an abbreviation inside a sentence: z. B., i. S. d., Abs., gem., sog., Co. (one letter alone, „lit. d.“ or „Anlage B.“, is none). */
const ABBREVIATION = /(?<!\p{L})(?:\p{L}\.\s?\p{L}|V|Abs|Art|Nr|Ziff|vgl|bzw|bzgl|gem|ggf|Dr|sog|inkl|insb|einschl|Co)\.$/iu;
/** More abbreviations before a number or "§": lit. 3, ca. 5, S. 4, 1. 3. 2026. */
const ABBREVIATION_BEFORE_NUMBER = /(?<!\p{L})(?:ca|lit|S|Rn|Rz|Kap|Buchst|Aufl|Tel|No|Sec|\p{L})\.$/iu;
const ORDINAL = /(?<!\d)\d{1,2}\.$/;
/** „(Sprachmodelle usw.) Dritter“: such an abbreviation in brackets ends no sentence. */
const LIST_END = /(?<!\p{L})(?:usw|etc)\.$/iu;
/** Words that, written with a capital, begin a sentence: the scan joins a heading without a full stop to the sentence after it. */
const SENTENCE_START = /^(?:Die|Der|Das|Den|Dem|Des|Wir|Es|Eine?[rnms]?|Alle|Unsere?|Bei|Für|Im|In|Durch|Soweit|Wenn|Jede[rsnm]?|We|All|You|(?:The|This|These|Our)(?!\s+\p{Lu}))\s/u;
/** Words that end no heading: „content from The Example Company“. */
const JOINING_WORD = /(?<!\p{L})(?:of|from|by|with|to|in|on|at|and|or|for|von|vom|mit|an|am|auf|aus|und|oder|durch|für|bei|zu|zum|zur|nach|über|gegen)$/iu;
/** A sentence that refers back to its heading: „Text und Data Mining – Wir untersagen jede solche Nutzung.“ */
const REFERS_BACK = /^[^.!?]*(?<!\p{L})(?:solche[nmrs]?|such)(?!\p{L})/iu;
/** Characters looked at before and after a gap between two words. */
const CONTEXT = 80;

/** Does a sentence end between the two texts (the ends next to the white space)? */
function isSentenceBreak(before, after) {
  const stop = before.replace(CLOSERS, '');
  if (!/[.!?]$/.test(stop)) return /[\p{L}\d]$/u.test(before) && !JOINING_WORD.test(before) && SENTENCE_START.test(after) && !REFERS_BACK.test(after);
  if (/^(?:Alle Rechte|All rights)\s/.test(after)) return true;
  const number = /^[§\d]/.test(after);
  if (!number && !/^[A-ZÄÖÜ]/.test(after)) return false;
  if (/[!?]$/.test(stop)) return true;
  if (ABBREVIATION.test(stop) || (stop !== before && LIST_END.test(stop))) return false;
  if (/(?<!\p{L})\p{L}\.$/u.test(stop) && /^\p{L}\./u.test(after)) return false; // „z. B.“
  if (number && ABBREVIATION_BEFORE_NUMBER.test(stop)) return false;
  return !(/^\d/.test(after) && ORDINAL.test(stop));
}

/** Sentences of a text; line ends count as sentence ends. */
function sentences(text) {
  const parts = [];
  let start = 0;
  for (const gap of text.matchAll(/\s+/g)) {
    const end = gap.index + gap[0].length;
    if (!gap[0].includes('\n') && !isSentenceBreak(text.slice(Math.max(start, gap.index - CONTEXT), gap.index), text.slice(end, end + CONTEXT))) continue;
    parts.push(text.slice(start, gap.index));
    start = end;
  }
  parts.push(text.slice(start));
  return parts;
}

/** Longer sentences are read in overlapping pieces, so the patterns stay fast and nothing at the end is lost. */
const MAX_SENTENCE = 2000;
const OVERLAP = 500;

function pieces(sentence) {
  const parts = [];
  for (let at = 0; at === 0 || at + OVERLAP < sentence.length; at += MAX_SENTENCE - OVERLAP) parts.push(sentence.slice(at, at + MAX_SENTENCE));
  return parts;
}

/** One sentence names the topic and, apart from wordings that reserve something else, the reservation verb. */
function reservesContent(sentence) {
  if (!RESERVATION_TOPIC.test(sentence) || !RESERVATION_VERB.test(sentence)) return false;
  const withoutChanges = sentence.replace(CHANGES_RESERVED, (match) => (RESERVATION_TOPIC.test(match) ? match : ' '));
  const rest = OTHER_RESERVATIONS.reduce((text, pattern) => text.replace(pattern, ' '), withoutChanges)
    .split(';').filter((clause) => !isServiceOptOut(clause)).join(';');
  return RESERVATION_TOPIC.test(rest) && RESERVATION_VERB.test(rest);
}

/** True when one sentence names the topic and the reservation verb together. */
export function statesReservation(text) {
  return sentences(String(text ?? '')).flatMap(pieces).some(reservesContent);
}

/**
 * Machine-readable reservations found: robots.txt rules for AI training crawlers, /.well-known/tdmrep.json, meta tag tdm-reservation.
 * @returns {{any: boolean, robots: string[], tdmrep: boolean, metaTag: boolean}}
 */
export function hasMachineReadableReservation(scan) {
  const robots = scan.reservation?.robots?.trainingDisallowed ?? [];
  const tdmrep = scan.reservation?.tdmrep === true;
  const metaTag = contentPages(scan).some((p) => String(p.facts.tdmReservation ?? '').trim() === '1');
  return { any: robots.length > 0 || tdmrep || metaTag, robots, tdmrep, metaTag };
}

/** URH-01: words on the imprint, terms or privacy page, and no machine-readable form. */
export function checkReservation(scan) {
  const worded = contentPages(scan).filter((p) => TEXT_TYPES.has(p.pageType) && statesReservation(p.facts.bodyText));
  if (worded.length === 0) return [];
  const machine = hasMachineReadableReservation(scan);
  if (machine.any) return [];
  return [finding('URH-01', 'hint', 'Reservation against AI training / text and data mining stated in words only; no machine-readable form found', worded.map(url), {
    machineReadable: { robots: machine.robots, tdmrep: machine.tdmrep, metaTag: machine.metaTag },
    robotsFetched: scan.reservation?.robots?.fetched,
  })];
}
