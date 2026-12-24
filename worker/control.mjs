import { defaultRange } from '../record.mjs';
import { officerDomain, sameEmail } from './auth.mjs';
import { ApiError } from './errors.mjs';
import { RecordSheet, recordKeyPattern, rowData, validateRecord } from './sheets.mjs';

export const logTab = 'Log Admin';
export const logHeaders = ['Tarikh', 'Oleh', 'Tindakan', 'Perkara', 'Nilai', 'Sebab'];
const newSheetId = 20261224;
const cacheMs = 30000;
const cache = new Map();
const firstLogin = 'LOG MASUK PERTAMA';

export const forgetControl = () => cache.clear();
const clean = value => typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '';
const breedKey = name => clean(name).toLowerCase();

function parseRange(text) {
  const [min, max] = String(text).split('-').map(Number);
  return min > 0 && max > min && max <= 100 ? { min, max } : null;
}

// The log is the only store: rows are added, never changed, and the latest row about a subject wins.
export function currentState(rows) {
  const people = new Map();
  const breeds = new Map();
  const officers = new Map();
  let range = defaultRange;
  for (const { at, by, action, subject, value, reason } of rows) {
    if (action === 'ADMIN' || action === 'SEKAT') people.set(sameEmail(subject), { email: sameEmail(subject), role: action, by, at, reason });
    else if (action === 'BUANG ADMIN' || action === 'BUKA SEKATAN') people.delete(sameEmail(subject));
    else if (action === firstLogin) officers.set(sameEmail(subject), { email: sameEmail(subject), name: clean(value) });
    else if (action === 'JULAT GSI') range = parseRange(value) ?? range;
    else if (action === 'TAMBAH BAKA') breeds.set(breedKey(subject), clean(subject));
    else if (action === 'BUANG BAKA') breeds.delete(breedKey(subject));
  }
  return { people, officers, settings: { ...range, breeds: [...breeds.values()].sort((a, b) => a.localeCompare(b, 'ms')) } };
}

class ControlLog extends RecordSheet {
  constructor(env, write) {
    super({ ...env, SHEETS_TAB: logTab }, write);
    this.range = "'" + logTab + "'!A1:F";
  }

  // Returns null while the tab does not exist.
  async rows() {
    let values;
    try {
      ({ values = [] } = await this.request('/values/' + encodeURIComponent(this.range) +
        '?valueRenderOption=UNFORMATTED_VALUE&dateTimeRenderOption=FORMATTED_STRING'));
    } catch (error) {
      if (error.status === 400 && await this.tabId() === undefined) return null;
      throw error;
    }
    const [header = [], ...rows] = values;
    if (!logHeaders.every((label, index) => label === header[index])) throw new ApiError(503, 'control_schema');
    return rows.filter(row => row[2]).map(row => {
      const [at, by, action, subject, value, reason] = Array.from({ length: 6 }, (_, cell) => String(row[cell] ?? ''));
      return { at, by, action, subject, value, reason };
    });
  }

  async create() {
    const header = { values: rowData(logHeaders).values.map(cell => ({ ...cell, userEnteredFormat: {
      backgroundColor: { red: 0.118, green: 0.216, blue: 0.522 },
      textFormat: { bold: true, foregroundColor: { red: 1, green: 1, blue: 1 } },
    } })) };
    await this.request(':batchUpdate', { requests: [
      { addSheet: { properties: { sheetId: newSheetId, title: logTab,
        gridProperties: { rowCount: 1000, columnCount: 6, frozenRowCount: 1 } } } },
      { updateCells: { start: { sheetId: newSheetId, rowIndex: 0, columnIndex: 0 }, rows: [header],
        fields: 'userEnteredValue,userEnteredFormat' } },
      { addProtectedRange: { protectedRange: { range: { sheetId: newSheetId }, warningOnly: true,
        description: 'Diurus oleh GSI Calculator. Jangan ubah dengan tangan.' } } },
    ] });
  }
}

const append = (sheetId, officer, { action, subject, value = '', reason = '' }) => ({ appendCells: {
  sheetId,
  rows: [rowData([new Date().toISOString(), officer.email, action, subject, value, reason])],
  fields: 'userEnteredValue',
} });

// Everyone except an owner is refused when the log cannot be read, so a deleted tab never lifts a block.
export async function withAccess(officer, env) {
  let known = cache.get(env.SHEETS_SPREADSHEET_ID);
  if (!known || Date.now() - known.at > cacheMs) {
    const rows = await new ControlLog(env, false).rows();
    known = { at: Date.now(), state: rows && currentState(rows) };
    if (rows) cache.set(env.SHEETS_SPREADSHEET_ID, known);
  }
  if (!known.state && !officer.owner) throw new ApiError(503, 'control_missing');
  const { people, settings } = known.state ?? currentState([]);
  const role = people.get(officer.email)?.role;
  if (role === 'SEKAT' && !officer.owner) throw new ApiError(403, 'officer_blocked');
  return { ...officer, admin: officer.owner || role === 'ADMIN', settings };
}

// Keeps a list of officers to choose from. Runs once per officer and never stops a sign-in.
export async function rememberOfficer(officer, env) {
  const state = cache.get(env.SHEETS_SPREADSHEET_ID)?.state;
  if (!state || officer.owner || state.officers.has(officer.email) || env.GSI_WRITES_ENABLED !== 'true') return;
  try {
    const log = new ControlLog(env, true);
    const sheetId = await log.tabId();
    if (sheetId === undefined) return;
    const entry = { action: firstLogin, subject: officer.email, value: officer.name };
    await log.request(':batchUpdate', { requests: [append(sheetId, officer, entry)] });
    state.officers.set(officer.email, { email: officer.email, name: officer.name });
  } catch { /* The next sign-in tries again. */ }
}

export async function adminView(officer, env) {
  const log = new ControlLog(env, true);
  let rows = await log.rows();
  if (!rows) {
    if (env.GSI_WRITES_ENABLED !== 'true') throw new ApiError(503, 'control_missing');
    await log.create();
    rows = [];
  }
  const { people, officers, settings } = currentState(rows);
  const reasons = new Map(rows.filter(row => row.action === 'BATAL REKOD').map(row => [row.value, row]));
  const cancelled = (await new RecordSheet(env, false).cancelled(officer))
    .map(record => ({ ...record, reason: reasons.get(record.recordKey)?.reason ?? '' }));
  return { owners: officer.owners, people: [...people.values()], settings, cancelled,
    officers: [...officers.values()].sort((a, b) => a.name.localeCompare(b.name, 'ms')),
    log: rows.filter(row => row.action !== firstLogin).slice(-200).reverse() };
}

function requiredReason(value) {
  const reason = clean(value);
  if (reason.length < 3 || reason.length > 200) throw new ApiError(400, 'reason_required');
  return reason;
}

function personEntry(input, officer, people) {
  const email = sameEmail(clean(input.email));
  if (email.length > 200 || !new RegExp('^[a-z0-9._+-]+@' + officerDomain.replaceAll('.', '\\.') + '$').test(email)) throw new ApiError(400, 'invalid_email');
  if (officer.owners.includes(email)) throw new ApiError(400, 'protected_account');
  const now = people.get(email)?.role;
  if (input.action === 'addAdmin') return now === 'ADMIN' ? null : { action: 'ADMIN', subject: email };
  if (input.action === 'removeAdmin') return now === 'ADMIN' ? { action: 'BUANG ADMIN', subject: email } : null;
  if (input.action === 'unblock') return now === 'SEKAT' ? { action: 'BUKA SEKATAN', subject: email } : null;
  return now === 'SEKAT' ? null : { action: 'SEKAT', subject: email, reason: requiredReason(input.reason) };
}

function settingEntry(input, { breeds, min, max }) {
  if (input.action === 'setRange') {
    const [low, high] = [input.min, input.max].map(value => Math.round(Number(value) * 100) / 100);
    if (!parseRange(low + '-' + high)) throw new ApiError(400, 'invalid_range');
    return low === min && high === max ? null
      : { action: 'JULAT GSI', subject: min + '-' + max, value: low + '-' + high, reason: requiredReason(input.reason) };
  }
  const name = clean(input.name);
  if (!name || name.length > 100) throw new ApiError(400, 'invalid_breed_name');
  const known = breeds.find(breed => breedKey(breed) === breedKey(name));
  if (input.action === 'addBreed') {
    if (!known && breeds.length >= 200) throw new ApiError(400, 'invalid_breed_name');
    return known ? null : { action: 'TAMBAH BAKA', subject: name };
  }
  return known ? { action: 'BUANG BAKA', subject: known } : null;
}

const fieldNames = { date: 'tarikh', id: 'ID ayam', breed: 'baka', age: 'umur', location: 'ladang',
  body: 'berat badan', left: 'testis kiri', right: 'testis kanan' };
const personActions = ['addAdmin', 'removeAdmin', 'block', 'unblock'];
const settingActions = ['setRange', 'addBreed', 'removeBreed'];
const recordActions = ['cancelRecord', 'restoreRecord', 'correctRecord'];

export async function adminAction(input, officer, env) {
  if (![...personActions, ...settingActions, ...recordActions].includes(input?.action)) throw new ApiError(400, 'invalid_action');
  const log = new ControlLog(env, true);
  const rows = await log.rows();
  if (!rows) throw new ApiError(503, 'control_missing');
  const { people, settings } = currentState(rows);
  const logId = await log.tabId();

  if (recordActions.includes(input.action)) {
    if (!recordKeyPattern.test(input.recordKey)) throw new ApiError(400, 'invalid_record_key');
    const sheet = new RecordSheet(env, true);
    const reason = requiredReason(input.reason);
    const note = (action, record, value = record.recordKey) => append(logId, officer, { action,
      subject: [record.id, record.location, record.date].join(' | ').slice(0, 500), value, reason });
    if (input.action === 'correctRecord') {
      const fixed = validateRecord({ ...input.record, recordKey: input.newKey }, officer);
      await sheet.correct(input.recordKey, fixed, officer, settings, old => {
        const changed = Object.keys(fieldNames).filter(field => old[field] !== fixed[field])
          .map(field => fieldNames[field] + ': ' + old[field] + ' → ' + fixed[field]).join('; ');
        return note('BETULKAN REKOD', old, (old.recordKey + ' → ' + fixed.recordKey + '; ' + changed).slice(0, 2000));
      });
    } else {
      await sheet.setCancelled(input.recordKey, input.action === 'cancelRecord', officer,
        record => note(input.action === 'cancelRecord' ? 'BATAL REKOD' : 'PULIH REKOD', record));
    }
    return;
  }

  const entry = personActions.includes(input.action) ? personEntry(input, officer, people) : settingEntry(input, settings);
  if (entry) await log.request(':batchUpdate', { requests: [append(logId, officer, entry)] });
  cache.delete(env.SHEETS_SPREADSHEET_ID);
}

export function checkedBreed(breed, breeds) {
  if (!breeds.length) return breed;
  const known = breeds.find(item => breedKey(item) === breedKey(breed));
  if (!known) throw new ApiError(400, 'breed_not_listed');
  return known;
}
