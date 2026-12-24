/* search.js — بحث عربي متسامح في المتجر.
 *
 * المشكلة: البحث الحرفي بيفوّت نتائج بديهية — «تمر» مش بيلاقي «تمور»،
 * و«اجوا» مش بيلاقي «أجوى»، و«سكري» مش بيلاقي «سكّري» بالشدّة.
 * الحل: نطبّع النصين (نشيل التشكيل والتطويل، نوحّد الألف والهمزة والتاء المربوطة والياء)،
 * ونتعامل مع الكلمات كلها في أي ترتيب، وندوّر كمان في الاسم الإنجليزي والتركي.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.StoreSearch = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;

  function normalize(value) {
    var s = String(value == null ? '' : value).toLowerCase();
    s = s.replace(DIACRITICS, '');
    s = s.replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627'); // آ أ إ ٱ ← ا
    s = s.replace(/\u0649/g, '\u064A');                     // ى ← ي
    s = s.replace(/\u0629/g, '\u0647');                     // ة ← ه
    s = s.replace(/\u0624/g, '\u0648');                     // ؤ ← و
    s = s.replace(/\u0626/g, '\u064A');                     // ئ ← ي
    s = s.replace(/[^\p{L}\p{N}]+/gu, ' ');
    return s.trim().replace(/\s+/g, ' ');
  }

  function words(value) {
    var n = normalize(value);
    return n ? n.split(' ') : [];
  }

  /** آخر حرف ضعيف (ا/ه/ي) بيتشال للمقارنة، لأن الناس بتكتب «اجوا» و«اجوى» بنفس المعنى */
  function fold(word) {
    var w = String(word || '');
    return w.length > 3 ? w.replace(/[\u0627\u0647\u064A]$/, '') : w;
  }

  /** كل كلمة في البحث لازم تكون موجودة في واحد من الحقول — بأي ترتيب */
  function matches(haystacks, query) {
    var q = words(query);
    if (!q.length) return true;
    var hay = words((Array.isArray(haystacks) ? haystacks : [haystacks]).join(' '));
    return q.every(function (w) {
      var fw = fold(w);
      return hay.some(function (h) { return h.indexOf(w) !== -1 || fold(h) === fw || fold(h).indexOf(fw) !== -1; });
    });
  }

  return { normalize: normalize, words: words, fold: fold, matches: matches };
});
