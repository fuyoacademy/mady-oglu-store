const test = require('node:test');
const assert = require('node:assert');
const { availStatus, AVAIL_FRESH_DAYS, AVAIL, SAMPLE_AVAIL } = require('../avail.js');

const TODAY = '2026-12-17';

test('انتهاء تأكيد العصير في إسطنبول يشيل الوعد للعصير بس', () => {
  const juice = availStatus('mango', 'إسطنبول', TODAY, SAMPLE_AVAIL);
  assert.strictEqual(juice.state, 'ask');
  const molo = availStatus('molo', 'إسطنبول', TODAY, SAMPLE_AVAIL);
  assert.strictEqual(molo.state, 'ok');
  const guava = availStatus('guava', 'إسطنبول', TODAY, SAMPLE_AVAIL);
  assert.strictEqual(guava.state, 'ok');
});

test('نفس الصنف في مدينة تانية ما بيتأثرش بتأخير مدينة أولى', () => {
  assert.strictEqual(availStatus('mango', 'إسطنبول', TODAY, SAMPLE_AVAIL).state, 'ask');
  assert.strictEqual(availStatus('mango', 'أنقرة', TODAY, SAMPLE_AVAIL).state, 'ok');
});

test('مدينة أو صنف مش في الجدول = اسأل عن التوفّر', () => {
  assert.strictEqual(availStatus('mango', 'قونية', TODAY, SAMPLE_AVAIL).state, 'ask');
  assert.strictEqual(availStatus('khudri', 'إسطنبول', TODAY, SAMPLE_AVAIL).state, 'ask');
});

test('حد النافذة: يوم الزيادة يقلب الحالة', () => {
  const row = SAMPLE_AVAIL.find((r) => r.item === 'molo' && r.city === 'إسطنبول');
  const day = new Date(Date.parse(row.confirmedAt));
  const plus = (n) => new Date(day.getTime() + n * 86400000).toISOString().slice(0, 10);
  assert.strictEqual(availStatus('molo', 'إسطنبول', plus(AVAIL_FRESH_DAYS), SAMPLE_AVAIL).state, 'ok');
  assert.strictEqual(availStatus('molo', 'إسطنبول', plus(AVAIL_FRESH_DAYS + 1), SAMPLE_AVAIL).state, 'ask');
});

test('الجدول اللايف فاضي: مفيش وعد توصيل من غير مصدر', () => {
  assert.strictEqual(AVAIL.length, 0);
  assert.strictEqual(availStatus('molo', 'إسطنبول', TODAY).state, 'ask');
  assert.strictEqual(availStatus('molo', 'إسطنبول', TODAY).reason, 'no-row');
});

test('صف حديث من غير مصدر تأكيد يفضل «اسأل عن التوفّر»', () => {
  const table = [{ item: 'molo', city: 'إسطنبول', method: 'delivery', confirmedAt: TODAY }];
  const st = availStatus('molo', 'إسطنبول', TODAY, table);
  assert.strictEqual(st.state, 'ask');
  assert.strictEqual(st.reason, 'no-source');
});
