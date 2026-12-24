import assert from 'node:assert/strict';
import { after, beforeEach, test } from 'node:test';
import { exportJWK, exportPKCS8, generateKeyPair, SignJWT } from 'jose';
import { recordHeaders } from '../record.mjs';
import { currentState, forgetControl, logHeaders } from './control.mjs';
import worker from './index.mjs';
import { forgetLimits } from './limits.mjs';

const { privateKey, publicKey } = await generateKeyPair('RS256', { extractable: true });
const jwk = { ...await exportJWK(publicKey), kid: 'k', alg: 'RS256' };
const env = { APP_ORIGIN: 'https://itumelaka.github.io', GOOGLE_CLIENT_ID: '100-test.apps.googleusercontent.com',
  SHEETS_SPREADSHEET_ID: 'fixture', SHEETS_TAB: 'Rekod GSI', GSI_WRITES_ENABLED: 'true', GSI_ADMIN_EMAILS: 'utama@dvs.gov.my,contoh.itu@gmail.com',
  GOOGLE_SERVICE_ACCOUNT_JSON: JSON.stringify({ type: 'service_account', client_email: 't@e.iam.gserviceaccount.com', private_key: await exportPKCS8(privateKey) }) };
const realFetch = globalThis.fetch;
let tabs;
let writes;
let loseReply;
let beforeWrite;
let markers;
const headers = [...recordHeaders, 'ID Rekod API', 'ID Akaun Pegawai', 'Status Rekod API'];
beforeEach(() => {
  tabs = [{ sheetId: 0, title: 'Rekod GSI', rows: [headers] }];
  writes = 0;
  loseReply = false;
  beforeWrite = null;
  markers = new Set();
  forgetControl();
  forgetLimits();
});
after(() => { globalThis.fetch = realFetch; });
const entered = row => row.values.map(cell => cell.userEnteredValue.stringValue ?? cell.userEnteredValue.numberValue);

globalThis.fetch = async (url, options) => {
  if (url.endsWith('/oauth2/v3/certs')) return Response.json({ keys: [jwk] });
  if (url.endsWith('/token')) return Response.json({ access_token: 'x', expires_in: 3600 });
  const path = decodeURIComponent(new URL(url).pathname + new URL(url).search);
  const title = path.match(/\/values\/'(.+)'!/)?.[1];
  if (title) {
    const tab = tabs.find(item => item.title === title);
    return tab ? Response.json({ values: tab.rows }) : Response.json({}, { status: 400 });
  }
  if (path.includes('?fields=')) return Response.json({ sheets: tabs.map(({ sheetId, title: name }) => ({ properties: { sheetId, title: name, gridProperties: { columnCount: 17 } } })) });
  if (path.includes('/developerMetadata/')) return Response.json({}, { status: 404 });
  writes += 1;
  beforeWrite?.();
  const { requests } = JSON.parse(options.body);
  const marker = requests.find(item => item.createDeveloperMetadata)?.createDeveloperMetadata.developerMetadata.metadataId;
  if (marker && markers.has(marker)) return Response.json({}, { status: 400 });
  if (marker) markers.add(marker);
  const replies = requests.map(({ addSheet, updateCells, appendCells, findReplace }) => {
    if (addSheet) tabs.push({ ...addSheet.properties, rows: [] });
    if (updateCells) tabs.find(tab => tab.sheetId === updateCells.start.sheetId).rows[0] = entered(updateCells.rows[0]);
    if (appendCells) tabs.find(tab => tab.sheetId === appendCells.sheetId).rows.push(entered(appendCells.rows[0]));
    if (!findReplace) return {};
    const row = tabs[0].rows.slice(1).find(item => item[15] === findReplace.find);
    if (row) row[15] = findReplace.replacement;
    return { findReplace: row ? { occurrencesChanged: 1 } : {} };
  });
  if (loseReply) { loseReply = false; throw new Error('Reply lost after commit'); }
  return Response.json({ replies });
};

const token = (email, sub) => new SignJWT({ name: email.split('@')[0], email, email_verified: true, ...email.endsWith('dvs.gov.my') && { hd: 'dvs.gov.my' } })
  .setProtectedHeader({ alg: 'RS256', kid: 'k' }).setIssuer('https://accounts.google.com').setAudience(env.GOOGLE_CLIENT_ID)
  .setSubject(sub).setIssuedAt().setExpirationTime('10m').sign(privateKey);
const owner = await token('utama@dvs.gov.my', '1');
const ali = await token('ali@dvs.gov.my', '2');
const siti = await token('siti@dvs.gov.my', '3');
async function call(path, as, body, settings = env) {
  const response = await worker.fetch(new Request('https://w.example/api/' + path, { method: body ? 'POST' : 'GET', headers: { Origin: env.APP_ORIGIN,
    ...as && { Authorization: 'Bearer ' + as }, ...body && { 'Content-Type': 'application/json' } }, body: body && JSON.stringify(body) }), settings);
  return { status: response.status, ...await response.json() };
}
const act = (action, fields, as = owner) => call('admin', as, { action, ...fields });
const bird = fields => ({ recordKey: crypto.randomUUID(), id: 'A1', breed: 'Kampung', age: '5', date: '2026-12-24', location: 'Ladang A', body: '1000', left: '2.5', right: '2.5', ...fields });
const log = () => tabs.find(tab => tab.title === 'Log Admin').rows;

test('a missing log refuses everyone except an owner, whose first visit creates it', async () => {
  assert.deepEqual(await call('me', ali), { status: 503, error: 'control_missing' });
  assert.equal((await call('me', owner)).owner, true);
  const view = await call('admin', owner);
  assert.deepEqual([view.status, view.people, view.settings], [200, [], { min: 0.3, max: 1.1, breeds: [] }]);
  assert.deepEqual(log()[0], logHeaders);
  assert.equal((await call('me', ali)).status, 200);
});

test('only owners reach the admin route, including appointed admins', async () => {
  await call('admin', owner);
  await act('addAdmin', { email: ' Siti@DVS.gov.my ' });
  assert.equal((await call('me', siti)).admin, true);
  for (const as of [ali, siti]) {
    assert.deepEqual(await call('admin', as), { status: 403, error: 'owner_only' });
    assert.deepEqual(await act('addAdmin', { email: 'ali@dvs.gov.my' }, as), { status: 403, error: 'owner_only' });
  }
  assert.equal((await call('admin')).status, 401);
  assert.equal((await call('admin', owner, { action: 'addBreed', name: 'X' }, { ...env, GSI_WRITES_ENABLED: 'false' })).status, 403);
  assert.deepEqual(log().slice(1).map(row => row[2]).filter(action => action !== 'LOG MASUK PERTAMA'), ['ADMIN']);
});

test('admin sees all records until removed; officers see their own', async () => {
  await call('admin', owner);
  await call('records', ali, bird());
  assert.equal((await call('records', siti)).records.length, 0);
  await act('addAdmin', { email: 'siti@dvs.gov.my' });
  assert.equal((await call('records', siti)).records.length, 1);
  await act('removeAdmin', { email: 'siti@dvs.gov.my' });
  assert.equal((await call('records', siti)).records.length, 0);
});

test('a blocked officer loses every route; owners cannot be blocked', async () => {
  await call('admin', owner);
  assert.equal((await act('block', { email: 'ali@dvs.gov.my' })).error, 'reason_required');
  assert.equal((await act('block', { email: 'ali@dvs.gov.my', reason: 'Bertukar tempat' })).people[0].role, 'SEKAT');
  for (const [path, body] of [['me'], ['records'], ['farms'], ['records', bird()]]) assert.deepEqual(await call(path, ali, body), { status: 403, error: 'officer_blocked' });
  for (const email of ['utama@dvs.gov.my', 'contohitu@gmail.com']) assert.notEqual((await act('block', { email, reason: 'cubaan' })).status, 200);
  await act('unblock', { email: 'ali@dvs.gov.my' });
  assert.equal((await call('me', ali)).status, 200);
});

test('deleting the log tab does not lift a block', async () => {
  await call('admin', owner);
  await act('block', { email: 'ali@dvs.gov.my', reason: 'Bertukar tempat' });
  tabs = tabs.filter(tab => tab.title !== 'Log Admin');
  forgetControl();
  assert.equal((await call('me', ali)).error, 'control_missing');
});

test('bad input is refused without a write', async () => {
  await call('admin', owner);
  const before = writes;
  for (const [action, fields, error] of [
    ['addAdmin', { email: 'luar@gmail.com' }, 'invalid_email'], ['addAdmin', { email: 'a@dvs.gov.my,b@dvs.gov.my' }, 'invalid_email'],
    ['addAdmin', { email: 'a@dvs.gov.my.evil.com' }, 'invalid_email'], ['addAdmin', {}, 'invalid_email'], ['addAdmin', { email: 'utama@dvs.gov.my' }, 'protected_account'],
    ['setRange', { min: 1.1, max: 0.3, reason: 'salah' }, 'invalid_range'], ['setRange', { min: 0, max: 1, reason: 'salah' }, 'invalid_range'],
    ['setRange', { min: 'x', max: 1, reason: 'salah' }, 'invalid_range'], ['setRange', { min: 0.4, max: 1 }, 'reason_required'],
    ['addBreed', { name: ' ' }, 'invalid_breed_name'], ['cancelRecord', { recordKey: 'x', reason: 'cubaan' }, 'invalid_record_key'],
    ['cancelRecord', { recordKey: crypto.randomUUID(), reason: 'cubaan' }, 'record_not_found'], ['apa', {}, 'invalid_action'], ['constructor', {}, 'invalid_action'],
  ]) assert.equal((await act(action, fields)).error, error, action + ' ' + JSON.stringify(fields));
  assert.equal(writes, before);
});

test('a new range applies to new records only', async () => {
  await call('admin', owner);
  await call('records', ali, bird());
  assert.deepEqual((await act('setRange', { min: '0.6', max: '1.2', reason: 'Semakan pakar' })).settings, { min: 0.6, max: 1.2, breeds: [] });
  await call('records', ali, bird({ id: 'A2' }));
  const { records, settings } = await call('records', ali);
  assert.deepEqual(records.map(record => record.category), ['BAWAH JULAT RUJUKAN', 'DALAM JULAT RUJUKAN']);
  assert.equal(settings.min, 0.6);
});

test('breeds: free text while empty, then only listed names, in the listed spelling', async () => {
  await call('admin', owner);
  assert.equal((await call('records', ali, bird({ breed: 'apa saja' }))).status, 201);
  await act('addBreed', { name: 'Ayam  Saga' });
  await act('addBreed', { name: 'ayam saga' });
  assert.equal(log().length, 2);
  assert.equal((await call('records', ali, bird())).error, 'breed_not_listed');
  assert.equal((await call('records', ali, bird({ breed: ' ayam saga' }))).record.breed, 'Ayam Saga');
  assert.deepEqual((await act('removeBreed', { name: 'AYAM SAGA' })).settings.breeds, []);
});

test('cancel hides a record and restore brings it back, with the reason logged', async () => {
  await call('admin', owner);
  const body = bird();
  await call('records', ali, body);
  const view = await act('cancelRecord', { recordKey: body.recordKey, reason: 'Tersilap ayam' });
  assert.deepEqual([view.cancelled.length, view.cancelled[0].reason, view.log[0].by], [1, 'Tersilap ayam', 'utama@dvs.gov.my']);
  assert.equal((await call('records', ali)).records.length, 0);
  assert.equal(tabs[0].rows.length, 2);
  await act('restoreRecord', { recordKey: body.recordKey, reason: 'Rupanya betul' });
  assert.equal((await call('records', ali)).records.length, 1);
});

test('a correction keeps the officer, retires the old row and survives a lost reply', async () => {
  await call('admin', owner);
  const body = bird();
  await call('records', ali, body);
  const fix = { recordKey: body.recordKey, newKey: crypto.randomUUID(), record: { ...body, left: '7.5' }, reason: 'Tersilap taip' };
  loseReply = true;
  assert.equal((await act('correctRecord', fix)).status, 200);
  const view = await act('correctRecord', fix);
  assert.equal(view.status, 200);
  assert.equal(view.cancelled.length, 0);
  assert.match(view.log[0].value, /testis kiri: 2\.5 → 7\.5/);
  const { records } = await call('records', ali);
  assert.deepEqual(records.map(record => [record.gsi, record.officer, record.category]), [['1.00', 'ali', 'DALAM JULAT RUJUKAN']]);
  assert.equal(tabs[0].rows.length, 3);
  assert.equal((await act('restoreRecord', { recordKey: body.recordKey, reason: 'cubaan' })).error, 'record_not_found');
});

test('a correction that loses a race leaves no second active row', async () => {
  await call('admin', owner);
  const body = bird();
  await call('records', ali, body);
  beforeWrite = () => { beforeWrite = null; tabs[0].rows[1][15] = 'DIPADAM:2026-12-24T00:00:00.000Z:9'; };
  const reply = await act('correctRecord', { recordKey: body.recordKey, newKey: crypto.randomUUID(), record: { ...body, left: '7.5' }, reason: 'Tersilap taip' });
  assert.equal(reply.error, 'record_changed');
  assert.equal((await call('records', ali)).records.length, 0);
});

test('one account sending too much is slowed down without affecting others', async () => {
  await call('admin', owner);
  const replies = [];
  for (let index = 0; index < 62; index += 1) replies.push((await call('me', ali)).status);
  assert.deepEqual([replies[0], replies[59], replies[60]], [200, 200, 429]);
  assert.equal((await call('me', siti)).status, 200);
});

test('officers are listed once after their first sign-in, and the list never blocks a sign-in', async () => {
  await call('admin', owner);
  await call('me', owner);
  await call('me', ali);
  await call('me', ali);
  forgetControl();
  await call('me', ali);
  const view = await call('admin', owner);
  assert.deepEqual(view.officers, [{ email: 'ali@dvs.gov.my', name: 'ali' }]);
  assert.equal(view.log.length, 0);
  assert.equal(log().length, 2);
  beforeWrite = () => { throw new Error('Sheets is down'); };
  assert.equal((await call('me', siti)).status, 200);
  beforeWrite = null;
  assert.equal((await call('me', siti)).status, 200);
  assert.equal((await call('admin', owner)).officers.length, 2);
  assert.equal((await call('me', siti)).officers, undefined);
});

test('the latest log row wins and unknown rows are ignored', () => {
  const row = (action, subject, value = '') => ({ at: '', by: '', action, subject, value, reason: '' });
  const { people, settings } = currentState([row('ADMIN', 'a@dvs.gov.my'), row('SEKAT', 'a@dvs.gov.my'), row('JULAT GSI', '', '0.5-2'), row('JULAT GSI', '', 'rosak'), row('LAIN', 'x')]);
  assert.equal(people.get('a@dvs.gov.my').role, 'SEKAT');
  assert.deepEqual(settings, { min: 0.5, max: 2, breeds: [] });
});
