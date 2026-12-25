/* schema.js — بيانات منظّمة (JSON-LD) للمتجر عشان جوجل تعرض المنتجات وأسعارها.
 *
 * قواعد صارمة: مفيش سعر مخترع. المنتج اللي كل أحجامه «السعر عند الطلب»
 * بيتكتب من غير offers خالص بدل ما نحط 0 أو سعر وهمي.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.StoreSchema = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function abs(base, rel) {
    if (rel === '' || rel == null) return String(base || '').replace(/\/$/, '');
    if (!rel) return '';
    if (/^https?:\/\//i.test(rel)) return rel;
    return String(base || '').replace(/\/$/, '') + '/' + String(rel).replace(/^\//, '');
  }

  function pricesOf(product) {
    var sizes = (product && product.sizes) || {};
    return Object.keys(sizes)
      .map(function (k) { return Number(sizes[k]); })
      .filter(function (n) { return isFinite(n) && n > 0; });
  }

  function productLd(product, opts) {
    var o = opts || {};
    var prices = pricesOf(product);
    var ld = {
      '@type': 'Product',
      name: o.nameOf ? o.nameOf(product) : (product.name || product.id),
      sku: product.id,
      category: product.cat || undefined,
      url: o.base ? abs(o.base, '#' + product.id) : undefined,
    };
    var img = o.imageOf ? o.imageOf(product) : '';
    if (img) ld.image = abs(o.base, img);
    if (prices.length) {
      var low = Math.min.apply(null, prices), high = Math.max.apply(null, prices);
      ld.offers = {
        '@type': 'AggregateOffer',
        priceCurrency: o.currency || 'TRY',
        lowPrice: low,
        highPrice: high,
        offerCount: prices.length,
        availability: 'https://schema.org/InStock',
      };
    }
    return ld;
  }

  function buildLd(products, opts) {
    var o = opts || {};
    var list = (products || []).filter(function (p) { return p && p.id; });
    var store = {
      '@context': 'https://schema.org',
      '@type': 'Store',
      name: o.storeName || 'Mady Oğlu',
      url: abs(o.base, ''),
      telephone: o.phone || undefined,
      areaServed: o.areaServed || undefined,
      currenciesAccepted: o.currency || 'TRY',
      paymentAccepted: o.paymentAccepted || undefined,
    };
    var itemList = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      numberOfItems: list.length,
      itemListElement: list.map(function (p, i) {
        return { '@type': 'ListItem', position: i + 1, item: productLd(p, o) };
      }),
    };
    return [store, itemList];
  }

  return { abs: abs, pricesOf: pricesOf, productLd: productLd, buildLd: buildLd };
});
