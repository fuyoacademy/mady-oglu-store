/* order.js — ترتيب عرض المنتجات حسب الموسم والتوفّر والتثبيت اليدوي.
 *
 * القاعدة (بالترتيب):
 *   ١) المثبّت يدويًا (بالترتيب اللي الفريق حطّه)
 *   ٢) منتجات الموسم النشِط المتوفرة
 *   ٣) باقي المنتجات المتوفرة (بالترتيب اليدوي، وإلا ترتيب المتجر الأصلي)
 *   ٤) المنتجات النافدة — آخر القائمة دايمًا
 *
 * الترتيب بيتغيّر بس؛ مفيش منتج بيتشال ومفيش بيانات بتتغير.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.StoreOrder = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function normalize(cfg) {
    cfg = cfg || {};
    return {
      season: String(cfg.season || '').trim(),
      pinned: Array.isArray(cfg.pinned) ? cfg.pinned.slice() : [],
      order: Array.isArray(cfg.order) ? cfg.order.slice() : [],
      sold_out: Array.isArray(cfg.sold_out) ? cfg.sold_out.slice() : [],
      seasons: cfg.seasons && typeof cfg.seasons === 'object' ? cfg.seasons : {}
    };
  }

  function rankOf(product, cfg) {
    const id = product && product.id;
    if (cfg.sold_out.includes(id)) return 3;
    if (cfg.pinned.includes(id)) return 0;
    if (cfg.season && String(cfg.seasons[id] || '') === cfg.season) return 1;
    return 2;
  }

  /** بيرجّع نسخة مرتّبة من المنتجات، وكل منتج معاه الحالة المحسوبة (من غير حذف) */
  function applyOrder(products, config) {
    const cfg = normalize(config);
    const baseIndex = new Map(products.map((p, i) => [p.id, i]));
    const manualIndex = new Map(cfg.order.map((id, i) => [id, i]));
    const pinnedIndex = new Map(cfg.pinned.map((id, i) => [id, i]));
    const decorated = products.map(p => ({
      product: p,
      rank: rankOf(p, cfg),
      pinnedAt: pinnedIndex.has(p.id) ? pinnedIndex.get(p.id) : Number.MAX_SAFE_INTEGER,
      manualAt: manualIndex.has(p.id) ? manualIndex.get(p.id) : Number.MAX_SAFE_INTEGER,
      baseAt: baseIndex.get(p.id),
      soldOut: cfg.sold_out.includes(p.id),
      inSeason: !!cfg.season && String(cfg.seasons[p.id] || '') === cfg.season
    }));
    decorated.sort((a, b) => {
      if (a.rank !== b.rank) return a.rank - b.rank;
      if (a.rank === 0 && a.pinnedAt !== b.pinnedAt) return a.pinnedAt - b.pinnedAt;
      if (a.manualAt !== b.manualAt) return a.manualAt - b.manualAt;
      return a.baseAt - b.baseAt;
    });
    return decorated;
  }

  /** تحقّق من ملف الإعدادات: بيرجّع قائمة مشاكل (فاضية = سليم) */
  function validate(config, products) {
    const cfg = normalize(config);
    const ids = new Set((products || []).map(p => p.id));
    const problems = [];
    const seen = new Set();
    for (const list of ['pinned', 'order', 'sold_out']) {
      for (const id of cfg[list]) {
        if (!ids.has(id)) problems.push(list + ': صنف غير موجود ' + id);
        const key = list + ':' + id;
        if (seen.has(key)) problems.push(list + ': مكرر ' + id);
        seen.add(key);
      }
    }
    for (const id of Object.keys(cfg.seasons)) if (!ids.has(id)) problems.push('seasons: صنف غير موجود ' + id);
    if (cfg.sold_out.some(id => cfg.pinned.includes(id))) problems.push('صنف مثبّت ونافد في نفس الوقت');
    return problems;
  }

  return { normalize, rankOf, applyOrder, validate };
});
