// البيانات المنظّمة: أسعار حقيقية بس، ومنتج من غير سعر ما ياخدش offers وهمي.
import test from 'node:test';
import assert from 'node:assert';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const S = require('../schema.js');

const PRODUCTS = [
  { id: 'sukkari', cat: 'التمور', name: 'سكري مفتل', sizes: { '3 كجم': 1275 } },
  { id: 'sagai', cat: 'التمور', name: 'صقعي رطب', sizes: { '3 كجم': null } },
  { id: 'molo', cat: 'ملوخية السلطان', name: 'ملوخية', sizes: { 'عبوة': 250, 'حسب المتاح': null } },
];
const OPTS = { base: 'https://madyoglu.yakutmedia.com', currency: 'TRY', phone: '+905519955645', imageOf: p => 'img/' + p.id + '.webp', storeName: 'ماضي أوغلو' };

test('المنتج بسعر بيطلع بـAggregateOffer بالعملة الصح', () => {
  const ld = S.productLd(PRODUCTS[0], OPTS);
  assert.strictEqual(ld.offers.priceCurrency, 'TRY');
  assert.strictEqual(ld.offers.lowPrice, 1275);
  assert.strictEqual(ld.offers.highPrice, 1275);
  assert.strictEqual(ld.image, 'https://madyoglu.yakutmedia.com/img/sukkari.webp');
});

test('منتج كل أحجامه «عند الطلب» ما بياخدش offers خالص', () => {
  const ld = S.productLd(PRODUCTS[1], OPTS);
  assert.strictEqual(ld.offers, undefined, 'مفيش سعر مخترع');
});

test('منتج بأحجام مختلطة: السعر من الأحجام المسعّرة بس', () => {
  const ld = S.productLd(PRODUCTS[2], OPTS);
  assert.strictEqual(ld.offers.lowPrice, 250);
  assert.strictEqual(ld.offers.offerCount, 1);
  assert.deepStrictEqual(S.pricesOf(PRODUCTS[2]), [250]);
});

test('المتجر واللائحة: بيانات أساسية + عدد المنتجات', () => {
  const [store, list] = S.buildLd(PRODUCTS, OPTS);
  assert.strictEqual(store['@type'], 'Store');
  assert.strictEqual(store.url, 'https://madyoglu.yakutmedia.com');
  assert.strictEqual(store.telephone, '+905519955645');
  assert.strictEqual(list.numberOfItems, 3);
  assert.strictEqual(list.itemListElement[0].position, 1);
  assert.strictEqual(list.itemListElement[0].item.sku, 'sukkari');
});

test('الناتج JSON صالح وبيتقري', () => {
  const [store, list] = S.buildLd(PRODUCTS, OPTS);
  const parsed = JSON.parse(JSON.stringify([store, list]));
  assert.strictEqual(parsed[1].itemListElement.length, 3);
});

test('لينك مطلق ما بيتكررش فيه الدومين', () => {
  assert.strictEqual(S.abs('https://x.test/', 'https://cdn.test/a.webp'), 'https://cdn.test/a.webp');
  assert.strictEqual(S.abs('https://x.test/', '/img/a.webp'), 'https://x.test/img/a.webp');
});
