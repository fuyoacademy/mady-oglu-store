// بحث المتجر: لازم يلاقي الاسم مهما اختلف التشكيل أو شكل الألف، وما يرجعش نتائج غلط.
import test from 'node:test';
import assert from 'node:assert';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const S = require('../search.js');

const AJWA = ['عجوة المدينة', 'تمر عجوة فاخر', 'Premium Ajwa Dates', 'Premium Acve Hurması'];
const SUKKARI = ['سكّري مفتل', 'تمر سكري مفتل', 'Sukkari Muftal Dates', 'Sukkari Muftal Hurma'];

test('التشكيل والشدّة ما بيفرقوش: «سكري» بيلاقي «سكّري»', () => {
  assert.strictEqual(S.matches(SUKKARI, 'سكري'), true);
  assert.strictEqual(S.matches(SUKKARI, 'سكّري'), true);
});

test('أشكال الألف والآخر الضعيف: «اجوا» بيلاقي «أجوى»، و«الاجوا» لأ', () => {
  const AJWA2 = ['أجوى المدينة', 'تمر أجوى فاخر', 'Premium Ajwa Dates', 'Premium Acve Hurması'];
  assert.strictEqual(S.matches(AJWA2, 'اجوا'), true);
  assert.strictEqual(S.matches(AJWA2, 'أجوى'), true);
  assert.strictEqual(S.matches(AJWA2, 'الاجوا'), false, '«ال» مش جزء من الكلمة');
  assert.strictEqual(S.matches(AJWA, 'عجوة'), true, 'التاء المربوطة والهاء متساويتين');
  assert.strictEqual(S.matches(AJWA, 'عجوه'), true);
  assert.strictEqual(S.matches(AJWA, 'اجوة'), false, 'مش نفس الكلمة');
});

test('الياء والألف المقصورة: «مدينه» بيلاقي «المدينة»', () => {
  assert.strictEqual(S.matches(AJWA, 'مدينه'), true);
  assert.strictEqual(S.matches(['تمر مضغوط'], 'مضغوط'), true);
});

test('كلمات متعددة بأي ترتيب', () => {
  assert.strictEqual(S.matches(AJWA, 'عجوة المدينة'), true);
  assert.strictEqual(S.matches(AJWA, 'المدينة عجوة'), true);
  assert.strictEqual(S.matches(AJWA, 'عجوة الرياض'), false);
});

test('البحث الإنجليزي والتركي بيشتغل كمان', () => {
  assert.strictEqual(S.matches(AJWA, 'ajwa'), true);
  assert.strictEqual(S.matches(AJWA, 'ACVE'), true);
  assert.strictEqual(S.matches(SUKKARI, 'muftal'), true);
});

test('بحث فاضي بيرجّع كل حاجة، وبحث مش موجود ما بيرجّعش حاجة', () => {
  assert.strictEqual(S.matches(AJWA, ''), true);
  assert.strictEqual(S.matches(AJWA, '   '), true);
  assert.strictEqual(S.matches(AJWA, 'شوكولاتة'), false);
});

test('الرموز والمسافات الزيادة ما بتكسرش البحث', () => {
  assert.strictEqual(S.matches(AJWA, '  عجوة   المدينة '), true);
  assert.strictEqual(S.matches(AJWA, 'عجوة!'), true);
  assert.strictEqual(S.normalize('  تمـر   عجوة '), 'تمر عجوه');
});

test('ما بيرجعش نتائج من فراغ أو نص مش نص', () => {
  assert.strictEqual(S.matches([null, undefined], ''), true);
  assert.strictEqual(S.matches([null, undefined], 'تمر'), false);
  assert.deepStrictEqual(S.words(''), []);
});
