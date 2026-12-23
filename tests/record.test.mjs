import test from 'node:test';
import assert from 'node:assert/strict';
import { category, formatGsi, measures } from '../record.mjs';

test('GSI biasa kekal dua tempat perpuluhan', () => {
  assert.equal(formatGsi(measures(2500, 9.2, 8.8).gsi), '0.72');
  assert.equal(formatGsi(measures(2500, 3.75, 3.75).gsi), '0.30');
  assert.equal(formatGsi(measures(1000, 5.5, 5.5).gsi), '1.10');
});

test('angka dipapar sentiasa sepadan dengan kategori', () => {
  assert.equal(formatGsi(0.2996), '0.2996');
  assert.equal(formatGsi(1.102), '1.102');
  for (let gsi = 0; gsi <= 2; gsi += 0.00037) {
    assert.equal(category(Number(formatGsi(gsi))), category(gsi));
  }
});
