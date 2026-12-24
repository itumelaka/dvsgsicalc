import { category, defaultRange, measures, numberInput } from './record.mjs';

const clean = name => String(name ?? '').trim().replace(/\s+/g, ' ');
// "Ladang A" and " ladang  a" are the same farm.
export const farmKey = name => clean(name).toLowerCase();

export function farmNames(records) {
  const names = new Map();
  for (const { location } of records) {
    if (farmKey(location) && !names.has(farmKey(location))) names.set(farmKey(location), clean(location));
  }
  return [...names.values()].sort((a, b) => a.localeCompare(b, 'ms', { numeric: true }));
}

export function matchFarm(typed, records) {
  return farmNames(records).find(name => farmKey(name) === farmKey(typed)) ?? clean(typed);
}

export function filterRecords(records, { farm = '', from = '', to = '' } = {}) {
  return records.filter(record => (!farm || farmKey(record.location) === farmKey(farm)) &&
    (!from || String(record.date) >= from) && (!to || String(record.date) <= to));
}

export function gsiOf(record) {
  return measures(record.body, record.left, record.right)?.gsi ?? numberInput(record.gsi);
}

// A saved record keeps the category it was given, even after the reference range changes.
export function rangeKey(record, range = defaultRange) {
  const label = /^(BAWAH|DALAM|ATAS) JULAT/.test(record.category) ? record.category : category(gsiOf(record), range);
  return label.startsWith('BAWAH') ? 'below' : label.startsWith('DALAM') ? 'within' : 'above';
}

export function farmSummary(records, range = defaultRange) {
  const farms = new Map();
  for (const record of records) {
    const key = farmKey(record.location);
    const row = farms.get(key) ?? { farm: matchFarm(record.location, records) || 'Tiada nama', count: 0, sum: 0, valid: 0, below: 0, within: 0, above: 0 };
    farms.set(key, row);
    row.count += 1;
    const gsi = gsiOf(record);
    if (!Number.isFinite(gsi)) continue;
    row.valid += 1;
    row.sum += gsi;
    row[rangeKey(record, range)] += 1;
  }
  return [...farms.values()].map(({ sum, valid, ...row }) => ({ ...row, average: valid ? sum / valid : null }))
    .sort((a, b) => a.farm.localeCompare(b.farm, 'ms', { numeric: true }));
}
