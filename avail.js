/* جدول توفّر الأصناف لكل مدينة — يغذّي المتجر وقائمة مراجعة الإعلانات.
   القاعدة: التأكيد الأقدم من AVAIL_FRESH_DAYS يومًا معناه «اسأل عن التوفّر»،
   والحكم على الصنف في المدينة المختارة بس — باقي المدن والأصناف ما بتتأثرش. */
const AVAIL_FRESH_DAYS = 14;
const CITIES = ["إسطنبول", "أنقرة", "إزمير", "بورصة", "أنطاليا", "قونية"];
const DELIVERY_METHODS = {
  delivery: { ar: "توصيل", en: "Delivery", tr: "Teslimat" },
  pickup: { ar: "استلام من الفرع", en: "Branch pickup", tr: "Şubeden teslim" },
  shipping: { ar: "شحن", en: "Shipping", tr: "Kargo" }
};
const AVAIL_PRODUCT_NAMES = {
  sukkari: { ar: "سكري مفتل", en: "Sukkari Muftal", tr: "Sukkari Muftal" },
  safawi: { ar: "صفاوي فاخر", en: "Premium Safawi", tr: "Premium Safavi" },
  ajwa: { ar: "عجوة فاخر", en: "Premium Ajwa", tr: "Premium Acve" },
  sagai: { ar: "صقعي رطب", en: "Sagai Rutab", tr: "Sagai Rutab" },
  khudri: { ar: "خضري", en: "Khudri", tr: "Hudri" },
  medjool: { ar: "مجدول المدينة", en: "Madinah Medjool", tr: "Medine Mecdul" },
  mabroom: { ar: "مبروم", en: "Mabroom", tr: "Mebrum" },
  molo: { ar: "ملوخية السلطان الناشفة", en: "Sultan Molokhia (dried)", tr: "Sultan Molohiya" },
  ghee: { ar: "سمنة حبيبة", en: "Ghee", tr: "Sade Yağ" },
  mango: { ar: "عصير مانجو لانوفا", en: "Lanova Mango juice", tr: "Lanova Mango suyu" },
  guava: { ar: "عصير جوافة لانوفا", en: "Lanova Guava juice", tr: "Lanova Guava suyu" },
  cocktail: { ar: "عصير كوكتيل فواكه لانوفا", en: "Lanova Fruit cocktail", tr: "Lanova Kokteyl" }
};
/* الجدول الحقيقي فاضي لحد ما مسؤول مبيعات يأكّد صنفًا في مدينة بتاريخ ومصدر.
   أي صف من غير source أو أقدم من AVAIL_FRESH_DAYS يوم = «اسأل عن التوفّر» في المتجر. */
const AVAIL = [];

/* بيانات تجريبية للاختبار المحلي فقط — ما بتتحمّلش في المتجر ولا في الصفحة العامة. */
const SAMPLE_AVAIL = [
  { item: "sukkari", city: "إسطنبول", method: "delivery", source: "بيانات تجريبية — للاختبار بس", confirmedAt: "2026-12-15" },
  { item: "safawi", city: "إسطنبول", method: "delivery", source: "بيانات تجريبية — للاختبار بس", confirmedAt: "2026-12-14" },
  { item: "ajwa", city: "إسطنبول", method: "delivery", source: "بيانات تجريبية — للاختبار بس", confirmedAt: "2026-12-16" },
  { item: "molo", city: "إسطنبول", method: "delivery", source: "بيانات تجريبية — للاختبار بس", confirmedAt: "2026-12-16" },
  { item: "ghee", city: "إسطنبول", method: "delivery", source: "بيانات تجريبية — للاختبار بس", confirmedAt: "2026-12-13" },
  { item: "mango", city: "إسطنبول", method: "delivery", source: "بيانات تجريبية — للاختبار بس", confirmedAt: "2026-11-24" },
  { item: "guava", city: "إسطنبول", method: "delivery", source: "بيانات تجريبية — للاختبار بس", confirmedAt: "2026-12-12" },
  { item: "cocktail", city: "إسطنبول", method: "delivery", source: "بيانات تجريبية — للاختبار بس", confirmedAt: "2026-12-11" },
  { item: "sukkari", city: "أنقرة", method: "shipping", source: "بيانات تجريبية — للاختبار بس", confirmedAt: "2026-12-14" },
  { item: "ajwa", city: "أنقرة", method: "shipping", source: "بيانات تجريبية — للاختبار بس", confirmedAt: "2026-12-14" },
  { item: "molo", city: "أنقرة", method: "shipping", source: "بيانات تجريبية — للاختبار بس", confirmedAt: "2026-12-10" },
  { item: "mango", city: "أنقرة", method: "shipping", source: "بيانات تجريبية — للاختبار بس", confirmedAt: "2026-12-13" },
  { item: "guava", city: "أنقرة", method: "shipping", source: "بيانات تجريبية — للاختبار بس", confirmedAt: "2026-12-13" },
  { item: "sukkari", city: "إزمير", method: "shipping", source: "بيانات تجريبية — للاختبار بس", confirmedAt: "2026-12-09" },
  { item: "molo", city: "إزمير", method: "shipping", source: "بيانات تجريبية — للاختبار بس", confirmedAt: "2026-12-09" },
  { item: "ghee", city: "بورصة", method: "pickup", source: "بيانات تجريبية — للاختبار بس", confirmedAt: "2026-12-15" },
  { item: "sukkari", city: "أنطاليا", method: "shipping", source: "بيانات تجريبية — للاختبار بس", confirmedAt: "2026-12-02" },
  { item: "molo", city: "قونية", method: "pickup", source: "بيانات تجريبية — للاختبار بس", confirmedAt: "2026-12-16" }
];
function availDays(row, today) {
  const t = Date.parse(row && row.confirmedAt ? row.confirmedAt : "");
  if (!Number.isFinite(t)) return Infinity;
  const now = today ? Date.parse(today) : Date.now();
  return Math.floor((now - t) / 86400000);
}
/* يرجع { state: 'ok'|'ask', method, confirmedAt, days } — row مش موجودة = اسأل عن التوفّر */
function availStatus(itemId, city, today, table) {
  const rows = table || AVAIL;
  const row = rows.find((r) => r.item === itemId && r.city === city);
  if (!row) return { state: "ask", method: "", confirmedAt: "", days: Infinity, reason: "no-row" };
  if (!row.source || !String(row.source).trim()) return { state: "ask", method: row.method, confirmedAt: row.confirmedAt, days: availDays(row, today), reason: "no-source" };
  const days = availDays(row, today);
  return { state: days <= AVAIL_FRESH_DAYS ? "ok" : "ask", method: row.method, confirmedAt: row.confirmedAt, days, reason: days <= AVAIL_FRESH_DAYS ? "fresh" : "stale" };
}
if (typeof module !== "undefined" && module.exports) module.exports = { SAMPLE_AVAIL, AVAIL_FRESH_DAYS, CITIES, DELIVERY_METHODS, AVAIL_PRODUCT_NAMES, AVAIL, availDays, availStatus };
