// v1.20.0 logic without a browser: embedded booking widgets give a BTN-01 hint (decisions 115a, 116a); schema.org Product data and the
// Wix path /product-page/ make a page a product page (117a, 118a). The tests that need Chromium are in v120-booking-products-browser.test.mjs.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkShop } from '../scripts/lib/checks/shop.mjs';
import { looksLikeShop } from '../scripts/lib/checks/helpers.mjs';
import { classifyPage, classifyVisitedPage } from '../scripts/lib/page-types.mjs';
import { pageFingerprint } from '../scripts/lib/reuse.mjs';
import { coveredPageTypes } from '../scripts/lib/scanner.mjs';

const facts = (over = {}) => ({ title: '', links: [], buttons: [], forms: [], iframes: [], prices: [], banner: null, bodyText: '', footerText: '', ...over });
const page = (index, path, pageType, over = {}) => ({ index, url: `https://x.de${path}`, finalUrl: `https://x.de${path}`, status: 200, pageType, facts: facts(over) });
const scanOf = (pages) => ({ startUrl: 'https://x.de/', host: 'x.de', pages, requests: [], cookies: [], transport: {} });
const price = (text, context = text) => [{ text, context }];
const btn = (scan) => checkShop(scan).filter((f) => f.check === 'BTN-01');
const widget = (src, visible = true) => ({ src, visible });

test('118a: the Wix path /product-page/ is a product page, also with a legal word in the slug', () => {
  assert.equal(classifyPage('https://x.de/product-page/vase-blau'), 'product');
  assert.equal(classifyPage('https://x.de/product-page/datenschutz-folie'), 'product');
  assert.equal(looksLikeShop(scanOf([page(1, '/product-page/vase', classifyPage('https://x.de/product-page/vase'), { prices: price('29,00 €') })])), true);
});

test('117a: Product data makes an otherwise unclassified page a product page; typed pages keep their type', () => {
  assert.equal(classifyVisitedPage('https://x.de/vase-blau', 'Vase', { productSchema: true }), 'product');
  assert.equal(classifyVisitedPage('https://x.de/', 'Startseite', { productSchema: true }), 'product');
  assert.equal(classifyVisitedPage('https://x.de/impressum', 'Impressum', { productSchema: true }), 'imprint');
  assert.equal(classifyVisitedPage('https://x.de/kontaktlinsen-tageslinsen', 'Tageslinsen', { productSchema: true }), 'product', '121a: contact misfire');
  assert.equal(classifyVisitedPage('https://x.de/mein-konto/wunschliste', 'Wunschliste', { productSchema: true }), 'product', '121a: account');
  assert.equal(classifyVisitedPage('https://x.de/blog/test-vase', 'Test', { productSchema: true }), 'blog', '121a: blog keeps its type');
  assert.equal(classifyVisitedPage('https://x.de/warenkorb', 'Warenkorb', { productSchema: true }), 'cart');
  assert.equal(classifyVisitedPage('https://x.de/kontaktlinsen-tageslinsen', 'Tageslinsen'), 'contact', 'without Product data unchanged');
  assert.equal(classifyVisitedPage('https://x.de/vase-blau', 'Vase', { productSchema: false }), 'other');
  assert.equal(classifyVisitedPage('https://x.de/vase-blau', 'Vase'), 'other');
});

test('117a: a reused page is visited again when Product data appeared, not when it is absent', () => {
  const base = { title: 't', bodyText: 'b', links: [], forms: [], prices: [] };
  assert.equal(pageFingerprint({ ...base }, []), pageFingerprint({ ...base, productSchema: false }, []), 'older scans have no field');
  assert.notEqual(pageFingerprint({ ...base }, []), pageFingerprint({ ...base, productSchema: true }, []));
});

// 115a / 116a: a visible iframe of a known booking service; hint only with prices on the site or payment words on its page.
test('115a/116a: booking widget on a site with prices gives a BTN-01 hint naming the service', () => {
  const scan = scanOf([
    page(1, '/', 'other', { prices: price('49 €', 'Massage 60 Minuten 49 €'), bodyText: 'Preise: Massage 60 Minuten 49 €' }),
    page(2, '/preise', 'other', { prices: price('79 €'), bodyText: 'Paket 79 €' }),
    page(3, '/termin', 'other', { iframes: [widget('https://calendly.com/studio/massage')], bodyText: 'Jetzt Termin buchen' }),
  ]);
  const found = btn(scan);
  assert.deepEqual(found.map((f) => f.status), ['hint']);
  assert.deepEqual(found[0].pages, ['https://x.de/termin']);
  assert.match(found[0].title, /Calendly/);
  assert.match(found[0].title, /widget/i);
  assert.deepEqual(found[0].evidence.widgets, [{ page: 'https://x.de/termin', service: 'Calendly', src: 'https://calendly.com/studio/massage' }]);
});

test('116a: payment words on the widget page suffice without prices on the site', () => {
  const scan = scanOf([page(1, '/buchen', 'other', { iframes: [widget('https://www.etermin.net/praxis')], bodyText: 'Online buchen, Bezahlung per PayPal' })]);
  assert.deepEqual(btn(scan).map((f) => f.status), ['hint']);
  assert.match(btn(scan)[0].title, /eTermin/);
});

test('116a: a free booking widget without prices or payment words gives nothing', () => {
  const scan = scanOf([page(1, '/erstgespraech', 'other', { iframes: [widget('https://calendly.com/firma/30min')], bodyText: 'Kostenloses Erstgespräch vereinbaren' })]);
  assert.deepEqual(btn(scan), []);
});

test('115a: hidden iframes, unknown hosts and non-booking services give nothing', () => {
  const pricey = (iframes) => scanOf([
    page(1, '/', 'other', { prices: price('49 €'), bodyText: 'Preise ab 49 €' }),
    page(2, '/x', 'other', { prices: price('59 €'), bodyText: 'Kurs 59 €', iframes }),
  ]);
  assert.deepEqual(btn(pricey([widget('https://calendly.com/a', false)])), [], 'not visible');
  assert.deepEqual(btn(pricey([widget('https://booking.example.org/termin')])), [], 'unknown host');
  assert.deepEqual(btn(pricey([widget('https://www.youtube.com/embed/abc')])), [], 'video, not booking');
  assert.deepEqual(btn(pricey([widget('https://calendly.com.evil.example/a')])), [], 'look-alike host');
  assert.deepEqual(btn(pricey([{ src: '', visible: true, srcdoc: 'https://calendly.com/a' }])), [], 'no src');
});

test('116a: legal pages with a widget do not count; a booking form and a widget give one finding', () => {
  const legal = scanOf([
    page(1, '/', 'other', { prices: price('49 €'), bodyText: 'Kurs ab 49 €' }),
    page(2, '/kurse', 'other', { prices: price('59 €'), bodyText: 'Kurs 59 €' }),
    page(3, '/datenschutz', 'privacy', { iframes: [widget('https://calendly.com/a')] }),
  ]);
  assert.deepEqual(btn(legal), []);
  const both = scanOf([
    page(1, '/', 'other', { prices: price('49 €'), bodyText: 'Kurs ab 49 €', iframes: [widget('https://zeeg.me/kurs')] }),
    page(2, '/anmelden', 'other', { prices: price('59 €'), bodyText: 'Kurs 59 €', forms: [{ action: '/b', method: 'post', text: 'Kurs buchen Zahlung per SEPA' }] }),
  ]);
  const found = btn(both);
  assert.equal(found.length, 1);
  assert.deepEqual([...found[0].pages].sort(), ['https://x.de/', 'https://x.de/anmelden']);
  assert.equal(found[0].evidence.widgets.length, 1);
  assert.equal(found[0].evidence.forms.length, 1);
});

test('116a (not c): on a shop site a booking widget adds no extra hint', () => {
  const shop = scanOf([
    page(1, '/', 'other', { prices: price('9 €'), bodyText: 'Preis 9 €', buttons: [{ text: 'In den Warenkorb', visible: true }], iframes: [widget('https://calendly.com/a')] }),
    page(2, '/kasse', 'checkout', { buttons: [{ text: 'Zahlungspflichtig bestellen', visible: true }] }),
  ]);
  assert.deepEqual(btn(shop), []);
});

test('116a: payment wording counts as whole words, outside the banner and footer, on the widget page itself', () => {
  const free = (bodyText, over = {}) => btn(scanOf([page(1, '/termin', 'other', { iframes: [widget('https://calendly.com/a')], bodyText, ...over })]));
  assert.deepEqual(free('Das Erstgespräch ist nicht kostenpflichtig'), [], 'negated');
  assert.deepEqual(free('Das Erstgespräch ist nicht-kostenpflichtig'), [], 'negated with hyphen');
  assert.deepEqual(free('Zahlung per PayPal', { textOutsideFooter: 'Termin wählen' }), [], 'collector text without footer wins over bodyText');
  assert.deepEqual(free('Kostenlos. Abrechnung über die Krankenkasse'), [], 'Abrechnung');
  assert.deepEqual(free('Kostenloses Erstgespräch zur Steuerberechnung'), [], 'Berechnung');
  assert.deepEqual(free('Termin wählen. Wir nutzen Cookies von PayPal und Google.', { banner: { text: 'Wir nutzen Cookies von PayPal und Google.' } }), [], 'banner text');
  assert.deepEqual(free('Termin wählen. Zahlungsarten: PayPal, Kreditkarte', { footerText: 'Zahlungsarten: PayPal, Kreditkarte' }), [], 'footer text');
  for (const text of ['Die Zahlung erfolgt vorab', 'Bezahlung per Kreditkarte', 'Bitte vorab bezahlen', 'per SEPA-Lastschrift', 'Kauf auf Rechnung', 'Die Sitzung ist kostenpflichtig',
    // Decision 98a: deposits and cash payment also mark a paid booking.
    'Anzahlung 50 € bei Buchung', 'Vorauszahlung erforderlich', 'Barzahlung vor Ort']) {
    assert.deepEqual(free(text).map((f) => f.status), ['hint'], text);
  }
  const elsewhere = scanOf([
    page(1, '/termin', 'other', { iframes: [widget('https://calendly.com/a')], bodyText: 'Termin wählen' }),
    page(2, '/faq', 'other', { bodyText: 'Zahlung per PayPal' }),
  ]);
  assert.deepEqual(btn(elsewhere), [], 'payment wording on another page without site prices');
});

test('115a: titles: widget only, and form plus widget keep both sentences', () => {
  const widgetOnly = btn(scanOf([page(1, '/t', 'other', { iframes: [widget('https://calendly.com/a')], bodyText: 'Zahlung per PayPal' })]))[0];
  assert.match(widgetOnly.title, /^Booking runs in the embedded widget of Calendly; if bookings there are paid, check yourself that its final button says „zahlungspflichtig bestellen“ or equally clear \(no shop/);
  assert.doesNotMatch(widgetOnly.title, /form found/);
  const both = btn(scanOf([page(1, '/t', 'other', {
    iframes: [widget('https://zeeg.me/k')], bodyText: 'Zahlung per PayPal', forms: [{ action: '/b', method: 'post', text: 'Kurs buchen Zahlung per SEPA' }],
  })]))[0];
  assert.match(both.title, /^Online booking or contract form found; its final button must say „zahlungspflichtig bestellen“ or equally clear\. Booking runs in the embedded widget of Zeeg;/);
  assert.match(both.title, /\(no shop evidence detected, please check\)$/);
});

test('120a: a page typed only by Product data needs its own price; path-typed product pages keep the site-wide rule', () => {
  const seoStars = scanOf([
    page(1, '/', 'product', { bodyText: 'Coaching für Teams' }),
    page(2, '/preise', 'other', { prices: price('99 €'), bodyText: 'Coaching 99 €' }),
  ]);
  assert.equal(looksLikeShop(seoStars), false, 'review-star schema on the start page, price elsewhere');
  assert.equal(looksLikeShop(scanOf([page(1, '/vase-blau', 'product', { prices: price('29,00 €'), bodyText: 'Vase 29,00 €' })])), true, 'schema page with its own price');
  assert.equal(looksLikeShop(scanOf([page(1, '/kontaktlinsen-tageslinsen', 'product', { prices: price('19,90 €') })])), true, '121a page with its own price');
  const byPath = scanOf([page(1, '/produkt/vase', 'product', { bodyText: 'Vase' }), page(2, '/preise', 'other', { prices: price('29 €') })]);
  assert.equal(looksLikeShop(byPath), true, 'path-typed product page: a price anywhere, as before');
});

test('120a: path-typed vs schema-typed product pages after a redirect', () => {
  const redirected = { ...page(1, '/p?id=1', 'product', { bodyText: 'Vase' }), finalUrl: 'https://x.de/produkt/vase' };
  assert.equal(looksLikeShop(scanOf([redirected, page(2, '/preise', 'other', { prices: price('29 €') })])), true, 'path of the final URL counts');
  const schemaAfterRedirect = { ...page(1, '/produkt/alt', 'product', { bodyText: 'Coaching' }), finalUrl: 'https://x.de/coaching' };
  assert.equal(looksLikeShop(scanOf([schemaAfterRedirect, page(2, '/preise', 'other', { prices: price('99 €') })])), false, 'final URL without product path needs its own price');
});

test('120a: a page typed only by Product data does not cover product pages for the deeper scan', () => {
  const pages = [page(1, '/', 'product'), page(2, '/kontakt', 'contact')];
  assert.deepEqual([...coveredPageTypes(pages)].sort(), ['contact']);
  assert.deepEqual([...coveredPageTypes([...pages, page(3, '/produkt/vase', 'product')])].sort(), ['contact', 'product']);
  assert.deepEqual([...coveredPageTypes([{ ...page(4, '/x', 'other'), error: 'timeout' }])], []);
});
