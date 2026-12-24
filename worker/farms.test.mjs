import assert from 'node:assert/strict';
import { after, beforeEach, test } from 'node:test';
import { exportJWK, exportPKCS8, generateKeyPair, SignJWT } from 'jose';
import { logHeaders } from './control.mjs';
import { farmHeaders } from './farms.mjs';
import worker from './index.mjs';

const { privateKey, publicKey } = await generateKeyPair('RS256', { extractable: true });
const jwk = { ...await exportJWK(publicKey), kid: 'k', alg: 'RS256' };
const env = { APP_ORIGIN: 'https://itumelaka.github.io', GOOGLE_CLIENT_ID: '100-test.apps.googleusercontent.com',
  SHEETS_SPREADSHEET_ID: 'fixture', SHEETS_TAB: 'Rekod GSI', GSI_WRITES_ENABLED: 'true', GSI_ADMIN_EMAILS: 'admin@dvs.gov.my',
  GOOGLE_SERVICE_ACCOUNT_JSON: JSON.stringify({ type: 'service_account', client_email: 't@e.iam.gserviceaccount.com', private_key: await exportPKCS8(privateKey) }) };
const realFetch = globalThis.fetch;
let tab;
let writes;
let calls;
beforeEach(() => { tab = null; writes = 0; calls = 0; });
after(() => { globalThis.fetch = realFetch; });
const cells = row => row.values.map(cell => cell.userEnteredValue.stringValue);

globalThis.fetch = async (url, options) => {
  if (url.endsWith('/oauth2/v3/certs')) return Response.json({ keys: [jwk] });
  if (url.endsWith('/token')) return Response.json({ access_token: 'x', expires_in: 3600 });
  if (decodeURIComponent(url).includes("'Log Admin'!")) return Response.json({ values: [logHeaders] });
  calls += 1;
  const path = decodeURIComponent(new URL(url).pathname + new URL(url).search);
  if (path.includes('/values/')) {
    assert.ok(path.includes("'Ladang'!A1:G"));
    return tab ? Response.json({ values: tab.rows }) : Response.json({}, { status: 400 });
  }
  if (path.includes('?fields=')) return Response.json({ sheets: [{ properties: { sheetId: 0, title: 'Rekod GSI' } },
    ...tab ? [{ properties: { sheetId: tab.id, title: 'Ladang' } }] : []] });
  writes += 1;
  for (const { addSheet, updateCells, appendCells, ...other } of JSON.parse(options.body).requests) {
    assert.deepEqual(other, {});
    if (addSheet) tab = { id: addSheet.properties.sheetId, rows: [] };
    else {
      assert.equal(updateCells?.start.sheetId ?? appendCells.sheetId, tab.id, 'Only the Ladang tab is written');
      if (updateCells) tab.rows[updateCells.start.rowIndex] = cells(updateCells.rows[0]);
      else tab.rows.push(cells(appendCells.rows[0]));
    }
  }
  return Response.json({ replies: [] });
};

const token = (sub = '111', email = 'pilot@dvs.gov.my') => new SignJWT({ name: 'Pegawai', email, email_verified: true, hd: 'dvs.gov.my' })
  .setProtectedHeader({ alg: 'RS256', kid: 'k' }).setIssuer('https://accounts.google.com').setAudience(env.GOOGLE_CLIENT_ID)
  .setSubject(sub).setIssuedAt().setExpirationTime('10m').sign(privateKey);
async function call(method, { body, as, settings = env } = {}) {
  const response = await worker.fetch(new Request('https://w.example/api/farms', { method, headers: { Origin: env.APP_ORIGIN,
    ...as && { Authorization: 'Bearer ' + as }, ...body && { 'Content-Type': 'application/json' } }, body: body && JSON.stringify(body) }), settings);
  return { status: response.status, ...await response.json() };
}
const farm = { name: 'Ladang A', owner: 'Pemilik Contoh', phone: '012-345 6789', premise: '' };

test('missing tab reads as empty, then the first save creates it with headers', async () => {
  const as = await token();
  assert.deepEqual(await call('GET', { as }), { status: 200, farms: [] });
  assert.equal(writes, 0);
  assert.deepEqual(await call('POST', { as, body: farm }), { status: 200, farm: { ...farm, premise: 'TIADA' } });
  assert.deepEqual(tab.rows[0], farmHeaders);
  assert.equal(tab.rows[1][2], '012-345 6789');
  assert.equal(tab.rows[1][3], 'TIADA');
});

test('same farm is updated in place; another farm gets its own row', async () => {
  const as = await token();
  await call('POST', { as, body: farm });
  await call('POST', { as, body: { ...farm, name: ' LADANG  a', owner: 'Pemilik Baru', premise: 'mlk-01' } });
  await call('POST', { as, body: { ...farm, name: 'Ladang B' } });
  assert.equal(tab.rows.length, 3);
  assert.deepEqual((await call('GET', { as })).farms.map(item => [item.owner, item.premise]), [['Pemilik Baru', 'MLK-01'], ['Pemilik Contoh', 'TIADA']]);
});

test('owner contacts are visible to the officer who saved them and to an admin only', async () => {
  const [one, two, admin] = [await token(), await token('222', 'dua@dvs.gov.my'), await token('333', 'admin@dvs.gov.my')];
  await call('POST', { as: one, body: farm });
  assert.deepEqual((await call('GET', { as: two })).farms, []);
  await call('POST', { as: two, body: { ...farm, owner: 'Lain' } });
  assert.equal(tab.rows[1][1], 'Pemilik Contoh');
  assert.equal((await call('GET', { as: admin })).farms.length, 1);
  assert.equal((await call('GET', { as: one })).farms[0].owner, 'Pemilik Contoh');
});

test('sign-in, write switch and input checks run before Sheets', async () => {
  assert.equal((await call('GET')).status, 401);
  const as = await token();
  assert.equal((await call('POST', { as, body: farm, settings: { ...env, GSI_WRITES_ENABLED: 'false' } })).status, 403);
  for (const bad of [{ name: ' ' }, { owner: '' }, { phone: '' }, { phone: '12345' }, { phone: '=1+1' }, { phone: 'telefon' }, { premise: 'x'.repeat(101) }, { owner: 5 }]) {
    assert.deepEqual(await call('POST', { as, body: { ...farm, ...bad } }), { status: 400, error: 'invalid_farm' });
  }
  assert.equal(calls, 0);
});

test('unexpected headers stop a save instead of overwriting', async () => {
  tab = { id: 9, rows: [['Lain']] };
  assert.equal((await call('POST', { as: await token(), body: farm })).error, 'sheets_schema');
  assert.equal(writes, 0);
});
