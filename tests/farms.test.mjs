import test from 'node:test';
import assert from 'node:assert/strict';
import { farmNames, farmSummary, filterRecords, matchFarm, rangeKey } from '../farms.mjs';

const r = (location, date, body, left, right) => ({ location, date, body, left, right });
const records = [r('Ladang 10', '2026-12-20', 1000, 1, 1), r('Ladang 2', '2026-12-21', 1000, 2.5, 2.5),
  r(' ladang  2', '2026-12-22', 1000, 7.5, 7.5), r('Ladang 2', '2026-12-23', 1000, 5, 5)];

test('ejaan berbeza huruf dan ruang ialah ladang sama', () => {
  assert.deepEqual(farmNames(records), ['Ladang 2', 'Ladang 10']);
  assert.equal(matchFarm('LADANG 2 ', records), 'Ladang 2');
  assert.equal(matchFarm('  Ladang  Baru ', records), 'Ladang Baru');
});
test('tapisan ladang dan tarikh termasuk hari sempadan', () => {
  assert.equal(filterRecords(records, { farm: 'ladang 2' }).length, 3);
  assert.equal(filterRecords(records, { farm: 'Ladang 2', from: '2026-12-21', to: '2026-12-22' }).length, 2);
  assert.equal(filterRecords(records).length, 4);
});
test('ringkasan setiap ladang', () => {
  const [two, ten] = farmSummary(records);
  assert.deepEqual([two.farm, two.count, two.average.toFixed(2), two.below, two.within, two.above], ['Ladang 2', 3, '1.00', 0, 2, 1]);
  assert.deepEqual([ten.count, ten.average.toFixed(2), ten.below], [1, '0.20', 1]);
});
test('kategori yang disimpan kekal walaupun julat berubah', () => {
  const range = { min: 0.6, max: 1.2 };
  assert.equal(rangeKey({ ...r('A', '2026-12-24', 1000, 2.5, 2.5), category: 'DALAM JULAT RUJUKAN' }, range), 'within');
  assert.equal(rangeKey(r('A', '2026-12-24', 1000, 2.5, 2.5), range), 'below');
});
