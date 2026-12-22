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
 */
export const RESERVATION_VERB = /nutzungsvorbehalt|vorbehalt|beh(?:ä|ae|a)lt\w*\s+(?:wir\s+)?(?:uns|sich)\b.*\bvor\b|untersag|verbiet|verboten|unzul(?:ä|ae)ssig|nicht\s+zul(?:ä|ae)ssig|nicht\s+gestattet|nicht\s+erlaubt|\breserv(?:e|es|ed|ing|ation)\b|prohibit|not\s+permitted|forbid/i;

/**
 * Sentence ends: a full stop, "!" or "?" before a capital, but not after an abbreviation that is followed by more of the
 * same sentence (z. B., i. S. d., i. V. m., u. a., Abs., gem., bzgl., sog., inkl., insb., Co.). „usw.“, „etc.“ and „lit. a.“ often end a sentence and do split.
 */
const SENTENCE_END = /(?<!(?<!\p{L})(?:z|B|i|S|d|u|V|m|v|Abs|Art|Nr|Ziff|vgl|bzw|bzgl|gem|ggf|ca|Dr|sog|inkl|insb|einschl|Co)\.)(?<=[.!?])\s+(?=[A-ZÄÖÜ])|\n+/u;
/** Longer sentences are cut, so the patterns stay fast on long legal texts. */
const MAX_SENTENCE = 2000;

/** True when one sentence names the topic and the reservation verb together. */
export function statesReservation(text) {
  return String(text ?? '').split(SENTENCE_END).map((s) => s.slice(0, MAX_SENTENCE)).some((sentence) => RESERVATION_TOPIC.test(sentence) && RESERVATION_VERB.test(sentence));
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
