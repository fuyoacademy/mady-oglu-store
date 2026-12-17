const test = require('node:test');
const assert = require('node:assert');
const { availStatus, AVAIL_FRESH_DAYS, AVAIL } = require('../avail.js');

const TODAY = '2026-12-17';

test('انتهاء تأكيد العصير في إسطنبول يشيل الوعد للعصير بس', () => {
  const juice = availStatus('mango', 'إسطنبول', TODAY);
  assert.strictEqual(juice.state, 'ask');
  const molo = availStatus('molo', 'إسطنبول', TODAY);
  assert.strictEqual(molo.state, 'ok');
  const guava = availStatus('guava', 'إسطنبول', TODAY);
  assert.strictEqual(guava.state, 'ok');
});

test('نفس الصنف في مدينة تانية ما بيتأثرش بتأخير مدينة أولى', () => {
  assert.strictEqual(availStatus('mango', 'إسطنبول', TODAY).state, 'ask');
  assert.strictEqual(availStatus('mango', 'أنقرة', TODAY).state, 'ok');
});

test('مدينة أو صنف مش في الجدول = اسأل عن التوفّر', () => {
  assert.strictEqual(availStatus('mango', 'قونية', TODAY).state, 'ask');
  assert.strictEqual(availStatus('khudri', 'إسطنبول', TODAY).state, 'ask');
});

test('حد النافذة: يوم الزيادة يقلب الحالة', () => {
  const row = AVAIL.find((r) => r.item === 'molo' && r.city === 'إسطنبول');
  const day = new Date(Date.parse(row.confirmedAt));
  const plus = (n) => new Date(day.getTime() + n * 86400000).toISOString().slice(0, 10);
  assert.strictEqual(availStatus('molo', 'إسطنبول', plus(AVAIL_FRESH_DAYS)).state, 'ok');
  assert.strictEqual(availStatus('molo', 'إسطنبول', plus(AVAIL_FRESH_DAYS + 1)).state, 'ask');
});
