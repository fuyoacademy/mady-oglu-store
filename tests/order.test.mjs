// ترتيب الموسم: المثبّت أولًا، ثم موسم رمضان المتوفر، ثم المتوفر، والنافد آخر القائمة —
// من غير حذف أي صنف أو فقد بياناته.
import test from 'node:test';
import assert from 'node:assert';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const O = require('../order.js');

const P = [
  { id: 'sukkari', name: 'سكري مفتل', sizes: { '3 كجم': 1275 } },
  { id: 'safawi', name: 'صفاوي فاخر', sizes: { '3 كجم': 1650 } },
  { id: 'ajwa', name: 'عجوة فاخر', sizes: { '3 كجم': 1850 } },
  { id: 'sagai', name: 'صقعي رطب', sizes: { '3 كجم': null } },
  { id: 'medjool', name: 'مجدول المدينة', sizes: { '3 كجم': null } },
  { id: 'ghee', name: 'سمنة', sizes: { '1 كجم': 900 } }
];
const ids = list => list.map(x => x.product.id);

test('بدون إعدادات: الترتيب الأصلي زي ما هو', () => {
  assert.deepStrictEqual(ids(O.applyOrder(P, {})), P.map(p => p.id));
});

test('موسم رمضان: منتجات الموسم المتوفرة تتقدّم', () => {
  const out = O.applyOrder(P, { season: 'ramadan', seasons: { medjool: 'ramadan', ajwa: 'ramadan' } });
  assert.deepStrictEqual(ids(out).slice(0, 2), ['ajwa', 'medjool'], 'موسم رمضان في المقدمة');
  assert.deepStrictEqual(ids(out).slice(2), ['sukkari', 'safawi', 'sagai', 'ghee'], 'الباقي بترتيبه');
});

test('النافد ينزل لآخر القائمة ولا بيتشالش', () => {
  const out = O.applyOrder(P, { season: 'ramadan', seasons: { ajwa: 'ramadan' }, sold_out: ['safawi'] });
  assert.strictEqual(ids(out).length, P.length, 'مفيش صنف اتحذف');
  assert.strictEqual(ids(out)[ids(out).length - 1], 'safawi', 'النافد آخر واحد');
  const removed = out.find(x => x.product.id === 'safawi');
  assert.strictEqual(removed.soldOut, true);
  assert.strictEqual(removed.product.sizes['3 كجم'], 1650, 'بيانات الصنف زي ما هي');
});

test('نقل ٣ أصناف لأعلى بالترتيب اليدوي', () => {
  const out = O.applyOrder(P, { order: ['ghee', 'medjool', 'sagai'] });
  assert.deepStrictEqual(ids(out).slice(0, 3), ['ghee', 'medjool', 'sagai']);
});

test('المثبّت يدويًا بيتقدّم على الموسم، وبترتيب التثبيت', () => {
  const out = O.applyOrder(P, {
    season: 'ramadan', seasons: { ajwa: 'ramadan', medjool: 'ramadan' },
    pinned: ['sukkari', 'ghee']
  });
  assert.deepStrictEqual(ids(out).slice(0, 2), ['sukkari', 'ghee'], 'المثبّت الأول');
  assert.deepStrictEqual(ids(out).slice(2, 4), ['ajwa', 'medjool'], 'بعدهم موسم رمضان');
});

test('النافد المثبّت: النفاد بيكسب (ما يظهرش في المقدمة)', () => {
  const out = O.applyOrder(P, { pinned: ['safawi'], sold_out: ['safawi'] });
  assert.strictEqual(ids(out)[ids(out).length - 1], 'safawi');
  assert.ok(O.validate({ pinned: ['safawi'], sold_out: ['safawi'] }, P).length > 0, 'المدقّق بيبلّغ عن التعارض');
});

test('المدقّق: أصناف مش موجودة أو مكررة', () => {
  assert.deepStrictEqual(O.validate({}, P), []);
  assert.ok(O.validate({ pinned: ['ghost'] }, P).some(x => /غير موجود/.test(x)));
  assert.ok(O.validate({ order: ['ajwa', 'ajwa'] }, P).some(x => /مكرر/.test(x)));
  assert.ok(O.validate({ seasons: { ghost: 'ramadan' } }, P).some(x => /غير موجود/.test(x)));
});
