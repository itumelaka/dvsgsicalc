import { ApiError } from './errors.mjs';
import { RecordSheet, rowData } from './sheets.mjs';

export const farmsTab = 'Ladang';
export const farmHeaders = ['Nama Ladang', 'Nama Pemilik', 'No. Telefon', 'ID Premis',
  'Dikemas Kini Oleh', 'Tarikh Kemas Kini', 'ID Akaun Pegawai'];
const newSheetId = 20261223;

const clean = value => typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '';
const farmKey = name => clean(name).toLowerCase();

export function validateFarm(input, officer) {
  const [name, owner, phone, premise] = [input?.name, input?.owner, input?.phone, input?.premise].map(clean);
  const digits = phone.replace(/\D/g, '');
  if (!name || name.length > 200 || !owner || owner.length > 200 || premise.length > 100 ||
      !/^\+?[\d\s()-]{7,25}$/.test(phone) || digits.length < 7 || digits.length > 15) {
    throw new ApiError(400, 'invalid_farm');
  }
  return { name, owner, phone, premise: premise.toUpperCase() || 'TIADA',
    officer: officer.name, savedAt: new Date().toISOString(), account: officer.sub };
}

function publicFarm({ name, owner, phone, premise }) {
  return { name, owner, phone, premise };
}

// Farm contacts follow the same rule as records: an officer sees their own, an admin sees all.
export class FarmSheet extends RecordSheet {
  constructor(env, write) {
    super({ ...env, SHEETS_TAB: farmsTab }, write);
    this.range = "'" + farmsTab + "'!A1:G";
  }

  async tabId() {
    const { sheets } = await this.request('?fields=sheets(properties(sheetId,title,gridProperties(columnCount)))');
    return sheets?.map(sheet => sheet.properties).find(properties => properties.title === farmsTab)?.sheetId;
  }

  // Returns null while the tab has not been created yet.
  async readFarms() {
    let values;
    try {
      ({ values = [] } = await this.request('/values/' + encodeURIComponent(this.range) +
        '?valueRenderOption=UNFORMATTED_VALUE&dateTimeRenderOption=FORMATTED_STRING'));
    } catch (error) {
      if (error.status === 400 && await this.tabId() === undefined) return null;
      throw error;
    }
    const [header = [], ...rows] = values;
    if (!farmHeaders.every((label, index) => label === header[index])) throw new ApiError(503, 'sheets_schema');
    return rows.map((row, index) => {
      const [name, owner, phone, premise, , , account] = Array.from({ length: 7 }, (_, cell) => String(row[cell] ?? ''));
      return { name, owner, phone, premise: premise || 'TIADA', account, rowIndex: index + 1 };
    }).filter(farm => farm.name);
  }

  async list(officer) {
    const latest = new Map();
    for (const farm of await this.readFarms() ?? []) {
      if (officer.admin || farm.account === officer.sub) latest.set(farmKey(farm.name), farm);
    }
    return [...latest.values()].map(publicFarm);
  }

  async save(farm, officer) {
    const farms = await this.readFarms();
    const row = rowData([farm.name, farm.owner, farm.phone, farm.premise, farm.officer, farm.savedAt, farm.account]);
    const requests = [];
    if (farms) {
      const sheetId = await this.tabId();
      const existing = farms.findLast(item => item.account === officer.sub && farmKey(item.name) === farmKey(farm.name));
      requests.push(existing
        ? { updateCells: { start: { sheetId, rowIndex: existing.rowIndex, columnIndex: 0 }, rows: [row], fields: 'userEnteredValue' } }
        : { appendCells: { sheetId, rows: [row], fields: 'userEnteredValue' } });
    } else {
      const header = { values: rowData(farmHeaders).values.map(cell => ({ ...cell, userEnteredFormat: {
        backgroundColor: { red: 0.118, green: 0.216, blue: 0.522 },
        textFormat: { bold: true, foregroundColor: { red: 1, green: 1, blue: 1 } },
      } })) };
      requests.push(
        { addSheet: { properties: { sheetId: newSheetId, title: farmsTab,
          gridProperties: { rowCount: 1000, columnCount: 7, frozenRowCount: 1 } } } },
        { updateCells: { start: { sheetId: newSheetId, rowIndex: 0, columnIndex: 0 }, rows: [header],
          fields: 'userEnteredValue,userEnteredFormat' } },
        { updateCells: { start: { sheetId: newSheetId, rowIndex: 1, columnIndex: 0 }, rows: [row],
          fields: 'userEnteredValue' } },
      );
    }
    await this.request(':batchUpdate', { requests });
    return publicFarm(farm);
  }
}
