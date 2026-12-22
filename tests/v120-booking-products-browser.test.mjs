// v1.20.0 browser part (needs Chromium): the page collector finds schema.org Product data and reads the text outside footers and banner
// (decisions 116a, 117a). The pure logic tests are in v120-booking-products.test.mjs.

import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';
import { collectPageFacts } from '../scripts/lib/collect-page.mjs';

let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser.close(); });

async function productSchemaOf(head, body = '') {
  const p = await browser.newPage();
  try {
    await p.setContent(`<html><head>${head}</head><body>${body}<p>Text</p></body></html>`);
    return (await p.evaluate(collectPageFacts)).productSchema;
  } finally {
    await p.close();
  }
}

const ld = (data) => `<script type="application/ld+json">${typeof data === 'string' ? data : JSON.stringify(data)}</script>`;

test('117a: the collector finds Product data in JSON-LD (type, type list, @graph, nested) and Microdata', async () => {
  assert.equal(await productSchemaOf(ld({ '@context': 'https://schema.org', '@type': 'Product', name: 'Vase' })), true, 'type');
  assert.equal(await productSchemaOf(ld({ '@type': ['Product', 'Thing'] })), true, 'type list');
  assert.equal(await productSchemaOf(ld({ '@graph': [{ '@type': 'WebPage' }, { '@type': 'Product' }] })), true, '@graph');
  assert.equal(await productSchemaOf(ld([{ '@type': 'Organization' }, { '@type': 'ItemList', itemListElement: [{ item: { '@type': 'Product' } }] }])), true, 'nested in a list');
  assert.equal(await productSchemaOf(ld({ '@type': 'schema:Product' })), true, 'prefixed type');
  assert.equal(await productSchemaOf(ld({ '@type': 'ProductGroup', hasVariant: [] })), true, '122a: ProductGroup');
  assert.equal(await productSchemaOf('', '<div itemscope itemtype="https://schema.org/ProductGroup"></div>'), true, '122a: ProductGroup Microdata');
  assert.equal(await productSchemaOf('', '<div itemscope itemtype="https://schema.org/Product"><span itemprop="name">Vase</span></div>'), true, 'Microdata');
  assert.equal(await productSchemaOf('', '<div itemscope itemtype="http://schema.org/Product http://schema.org/Thing"></div>'), true, 'Microdata type list');
});

test('117a: no Product data: other types, broken JSON, similar type names', async () => {
  assert.equal(await productSchemaOf(ld({ '@type': 'Organization', name: 'Product GmbH' })), false, 'name is no type');
  assert.equal(await productSchemaOf(ld('{ "@type": "Product", ')), false, 'broken JSON is ignored');
  assert.equal(await productSchemaOf(ld({ '@type': 'ProductModel' })), false, 'other type');
  assert.equal(await productSchemaOf(ld({ '@type': 'ProductGroupX' })), false, 'longer name');
  assert.equal(await productSchemaOf('<script type="text/plain">{"@type":"Product"}</script>'), false, 'not JSON-LD');
  assert.equal(await productSchemaOf('', '<div itemscope itemtype="https://schema.org/ProductCollection"></div>'), false, 'other Microdata type');
  assert.equal(await productSchemaOf(''), false);
});

test('117a: schema search limits: huge JSON-LD is dropped quickly, deep nesting stops, common type spellings count', async () => {
  const filler = 'x'.repeat(600000);
  const started = Date.now();
  assert.equal(await productSchemaOf(ld(`{"@type":"Product","pad":"${filler}"}`)), false, 'cut JSON over the limit is ignored');
  assert.ok(Date.now() - started < 5000, 'no stall');
  let deep = { '@type': 'Product' };
  for (let i = 0; i < 12; i += 1) deep = { child: deep };
  assert.equal(await productSchemaOf(ld(deep)), false, 'deeper than the limit');
  let shallow = { '@type': 'Product' };
  for (let i = 0; i < 6; i += 1) shallow = { child: shallow };
  assert.equal(await productSchemaOf(ld(shallow)), true, 'within the limit');
  const many = { list: Array.from({ length: 6000 }, (_, i) => `wert-${i}`), item: { '@type': 'Product' } };
  assert.equal(await productSchemaOf(ld(many)), true, 'plain values do not use up the node limit');
  const crowded = { list: [...Array.from({ length: 6000 }, (_, i) => ({ n: i })), { '@type': 'Product' }] };
  assert.equal(await productSchemaOf(ld(crowded)), false, 'more than 5,000 objects before the Product: search stops');
  const early = { list: [{ '@type': 'Product' }, ...Array.from({ length: 6000 }, (_, i) => ({ n: i }))] };
  assert.equal(await productSchemaOf(ld(early)), true, 'breadth first in document order: an early Product is found');
  assert.equal(await productSchemaOf(ld({ '@type': 'https://www.schema.org/Product' })), true, 'www');
  assert.equal(await productSchemaOf(`<script type="application/ld+json; charset=utf-8">${JSON.stringify({ '@type': 'Product' })}</script>`), true, 'type parameter');
});

async function widgetPageFacts(body) {
  const p = await browser.newPage();
  try {
    await p.setContent(`<html><body>${body}</body></html>`);
    return await p.evaluate(collectPageFacts);
  } finally {
    await p.close();
  }
}

test('116a: the collector reads the text outside all footers and the banner, also when they are long', async () => {
  const frame = '<iframe src="about:blank" width="300" height="200"></iframe>';
  const twoFooters = await widgetPageFacts(`<article><p>Termin wählen</p><footer>Autor: Anna</footer></article>${frame}<p>Kalender</p><footer>Zahlungsarten: PayPal</footer>`);
  assert.match(twoFooters.textOutsideFooter, /Termin wählen/);
  assert.match(twoFooters.textOutsideFooter, /Kalender/);
  assert.doesNotMatch(twoFooters.textOutsideFooter, /PayPal|Autor/);
  const longFooter = await widgetPageFacts(`<main><p>Termin wählen</p>${frame}</main><footer>${'Link '.repeat(800)} Zahlungsarten: PayPal</footer>`);
  assert.doesNotMatch(longFooter.textOutsideFooter, /PayPal/);
  const banner = await widgetPageFacts(`<main><p>Termin wählen</p>${frame}</main><div id="cookie-notice" role="dialog" style="position:fixed;bottom:0;width:100%;height:120px;background:#fff">Wir nutzen Cookies. ${'Dienst '.repeat(200)} PayPal <button>Akzeptieren</button><button>Ablehnen</button></div>`);
  assert.ok(banner.banner, 'banner found');
  assert.doesNotMatch(banner.textOutsideFooter, /PayPal|Cookies/);
  assert.match(banner.textOutsideFooter, /Termin wählen/);
  const divFooter = await widgetPageFacts(`<main><p>Termin wählen</p>${frame}</main><div id="footer" class="site-footer">Zahlungsarten PayPal</div>`);
  assert.doesNotMatch(divFooter.textOutsideFooter, /PayPal/, 'theme footer box');
  const bodyClass = await widgetPageFacts(`<script>document.documentElement.className = 'footer-fixed'; document.body.className = 'has-footer et_pb_footer_columns4';</script><main><p>Anzahlung bei Buchung</p>${frame}</main><footer>PayPal</footer>`);
  assert.match(bodyClass.textOutsideFooter, /Anzahlung bei Buchung/, 'a "footer" class on <body> or <html> does not hide the page text');
  assert.doesNotMatch(bodyClass.textOutsideFooter, /PayPal/);
  const hidden = await widgetPageFacts(`<main><p>Termin</p><p style="display:none">Zahlung per PayPal</p>${frame}</main>`);
  assert.doesNotMatch(hidden.textOutsideFooter, /PayPal/, 'hidden text');
  assert.equal((await widgetPageFacts('<main><p>Ohne iframe</p></main>')).textOutsideFooter, null, 'only read on pages with an iframe');
});
