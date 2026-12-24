import { adminPage } from './admin.mjs';
import { drawCharts } from './charts.mjs';
import { farmKey, farmNames, farmSummary, filterRecords, matchFarm } from './farms.mjs';
import { category, defaultRange, formatGsi, measures, recordsCsv } from './record.mjs';
import { ask, done, flip, hatch, loading } from './fx.mjs';
import { measure, signalLevel } from './signal.mjs';

// GitHub Pages cannot send frame-ancestors, so refuse to run inside another site's page.
if (window.top !== window.self) {
  document.body.textContent = 'Buka aplikasi ini terus di itumelaka.github.io/dvsgsicalc.';
  throw new Error('Aplikasi tidak boleh dipaparkan dalam laman lain.');
}

const $ = id => document.getElementById(id);
const fields = ['id', 'breed', 'age', 'date', 'officer', 'location', 'body', 'left', 'right'];
const apiRoot = $('cloudAccess').dataset.apiUrl.trim().replace(/\/+$/, '');
const errors = {
  api_unconfigured: 'API GSI belum dikonfigurasi.',
  breed_not_listed: 'Baka ini tiada dalam senarai. Tekan Muat Semula Sejarah, kemudian pilih baka semula.',
  control_missing: 'Sistem belum disediakan atau tab Log Admin hilang. Hubungi admin utama GSI.',
  control_schema: 'Tajuk tab Log Admin telah berubah. Hubungi admin utama GSI.',
  dvs_account_required: 'Guna akaun Google Workspace @dvs.gov.my untuk log masuk.',
  google_signin_unavailable: 'Pengesahan Google tergendala. Cuba semula sebentar lagi.',
  invalid_breed_name: 'Semak nama baka. Senarai boleh memuatkan 200 baka.',
  invalid_email: 'Taip satu e-mel @dvs.gov.my yang betul.',
  invalid_farm: 'Semak nama ladang, nama pemilik dan no. telefon.',
  invalid_login: 'Sesi telah tamat atau tidak sah. Log masuk semula.',
  invalid_range: 'Minimum mesti melebihi 0 dan kurang daripada maksimum.',
  invalid_record: 'Semak maklumat pemeriksaan, tarikh dan bacaan berat.',
  login_required: 'Log masuk dengan akaun @dvs.gov.my dahulu.',
  no_records: 'Tiada rekod dalam Google Sheets untuk dieksport.',
  officer_blocked: 'Akaun ini telah disekat. Hubungi admin utama GSI.',
  officer_not_allowed: 'Akaun ini belum dibenarkan mengakses projek GSI.',
  owner_only: 'Hanya admin utama boleh membuka bahagian ini.',
  protected_account: 'Akaun admin utama tidak boleh diubah di sini.',
  reason_required: 'Tulis sebab, antara 3 hingga 200 aksara.',
  record_changed: 'Rekod telah berubah. Muat semula sejarah sebelum cuba semula.',
  record_deleted: 'Rekod ini telah dipadam. Reset borang untuk membuat pemeriksaan baharu.',
  record_key_conflict: 'ID simpanan bertindih. Tekan Simpan Rekod sekali lagi.',
  record_not_found: 'Rekod tidak ditemui atau tiada kebenaran untuk memadam.',
  sheets_access: 'Worker tiada akses ke Google Sheets. Hubungi penyelaras GSI.',
  sheets_credentials_invalid: 'Pengesahan Google Sheets gagal. Hubungi penyelaras GSI.',
  sheets_quota: 'Kuota sementara Google Sheets dicapai. Cuba semula dalam satu minit.',
  sheets_schema: 'Struktur tab Rekod GSI perlu disemak oleh penyelaras.',
  sheets_unavailable: 'Google Sheets tidak dapat dihubungi. Cuba semula dengan borang yang sama.',
  too_many_requests: 'Terlalu banyak permintaan. Tunggu seminit, kemudian cuba semula.',
  writes_disabled: 'Akses Google Sheets dalam mod baca sahaja. Simpan atau padam belum diaktifkan.',
};

let liveRecords = null;
let limits = defaultRange;
let managing = false; // The owner's page is open.
let farms = []; // Owner contacts live in memory only, never in browser storage.
let filledFarm = false;
let session = null;
let browsing = false; // History opened from the start screen, without starting a visit.
let visit = ''; // Farm being recorded; chosen after sign-in, cleared on logout.
let pendingSave = null;
let busy = false;
let loginLoading = false;
let googleInitialized = false;
let loginUnavailable = '';
let serverReachable = true;
let signalTimer;
let signalRun = 0;
let expiryTimer;

function today() {
  const date = new Date();
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function notify(message, fail = false) {
  $('notice').textContent = message;
  $('notice').className = fail ? 'notice fail' : 'notice';
}

function notifyHistory(message, fail = false) {
  $('historyNotice').textContent = message;
  $('historyNotice').className = fail ? 'notice fail' : 'notice';
}

function calculate() {
  const result = measures($('body').value, $('left').value, $('right').value);
  $('gsi').textContent = result ? formatGsi(result.gsi, limits) + '%' : '—';
  $('total').textContent = result ? result.total.toFixed(2) + ' g' : '—';
  $('weight').textContent = result ? result.b.toLocaleString('en-MY') + ' g' : '—';
  // An untouched form is not a mistake; only complete readings can be wrong.
  const blank = ['body', 'left', 'right'].some(field => !$(field).value.trim() && !$(field).validity.badInput);
  const label = result ? category(result.gsi, limits) : blank ? 'ISI BERAT' : 'DATA TIDAK SAH';
  const range = result ? (label.startsWith('DALAM') ? 'in' : 'out') : blank ? 'empty' : 'out';
  for (const id of ['status', 'miniStatus']) {
    if ($(id).textContent !== label) flip($(id));
    $(id).textContent = label;
    $(id).dataset.range = range;
  }
  $('miniGsi').textContent = $('gsi').textContent;
  $('error').textContent = result || blank ? ''
    : 'Sila isi berat dalam gram. Berat badan mesti melebihi 0 dan jumlah testis tidak boleh melebihi berat badan.';
  return result;
}

function formRecord() {
  const result = calculate();
  if (!result) {
    notify('Rekod tidak disimpan. Semak semua bacaan berat.', true);
    return null;
  }
  const empty = fields.find(field => !$(field).value.trim());
  if (empty) {
    notify('Lengkapkan ID ayam, baka, umur dan tarikh sebelum menyimpan.', true);
    (empty === 'breed' && !$('breedPick').hidden ? $('breedPick') : $(empty)).focus();
    return null;
  }
  const age = Number($('age').value);
  if (!Number.isFinite(age) || age < 0 || age > 240) {
    notify('Umur mesti antara 0 hingga 240 bulan.', true);
    $('age').focus();
    return null;
  }
  return Object.fromEntries(fields.map(field => [field, $(field).value.trim()]));
}

// Range and breed list come from the server; the calculator keeps its defaults without them.
function applySettings(settings) {
  if (!settings) return;
  limits = { min: settings.min, max: settings.max };
  for (const place of document.querySelectorAll('[data-range-text]')) place.textContent = limits.min.toFixed(2) + '%–' + limits.max.toFixed(2) + '%';
  chartData = '';
  const pick = $('breedPick');
  pick.replaceChildren(new Option('Pilih baka', ''), ...settings.breeds.map(name => new Option(name, name)));
  pick.hidden = !settings.breeds.length;
  $('breed').hidden = !pick.hidden;
  showBreed();
  calculate();
}

function showBreed() {
  const pick = $('breedPick');
  if (pick.hidden) return;
  pick.value = [...pick.options].find(option => farmKey(option.value) === farmKey($('breed').value))?.value ?? '';
  $('breed').value = pick.value;
}

function setOfficerField() {
  $('officer').value = session?.name ?? '';
}

function showSignal(ms) {
  const { bars, label } = signalLevel(ms);
  const text = ms == null ? label : label + ' · ' + ms + ' ms';
  $('signal').dataset.bars = bars;
  $('signal').title = 'Sambungan ke pelayan GSI: ' + text;
  $('signalText').textContent = text;
}

async function checkSignal() {
  clearTimeout(signalTimer);
  if (!apiRoot || document.hidden) return;
  const current = ++signalRun;
  const ms = await measure(apiRoot + '/health');
  if (current !== signalRun) return;
  showSignal(ms);
  const reachable = ms != null;
  if (reachable !== serverReachable) {
    serverReachable = reachable;
    render();
    if (reachable) prepareLogin();
  }
  signalTimer = setTimeout(checkSignal, 20000);
}

function shownRecords() {
  return filterRecords(liveRecords ?? [], {
    farm: $('farmFilter').value, from: $('fromDate').value, to: $('toDate').value,
  });
}

let chartWidth = 0;
let chartData = '';
// Redrawn only when the records or the width change, so the bars do not regrow on every refresh.
function showCharts(list = shownRecords()) {
  const box = $('charts');
  box.hidden = !list.length;
  $('chartTip').hidden = true;
  const width = box.clientWidth;
  if (box.hidden || !width) {
    chartData = '';
    return;
  }
  const data = JSON.stringify(list.map(record => [record.recordKey, record.location, record.id, record.date, record.gsi]));
  if (data === chartData && width === chartWidth) return;
  chartData = data;
  chartWidth = width;
  drawCharts(box, list, width, { columns: width >= 720 ? 2 : 1, limits });
}

let tipBar = null;
let tipTop = 0;
function showTip(event) {
  const bar = event.target.closest?.('[data-tip]');
  tipBar = bar ?? null;
  const tip = $('chartTip');
  tip.hidden = !bar;
  if (!bar) return;
  tip.textContent = bar.dataset.tip;
  const area = bar.getBoundingClientRect();
  tipTop = area.top;
  const half = tip.offsetWidth / 2 + 8;
  tip.style.left = Math.min(innerWidth - half, Math.max(half, area.left + area.width / 2)) + 'px';
  tip.style.top = Math.max(tip.offsetHeight + 12, area.top - 6) + 'px';
}

function fillRecords(body, list) {
  for (const record of list) {
    const row = body.insertRow();
    const weights = measures(record.body, record.left, record.right);
    const gsi = String(record.gsi ?? '').replace(/%$/, '');
    const values = [record.date, record.location, record.id, record.breed, record.body,
      record.total || weights?.total.toFixed(2), gsi ? gsi + '%' : '', record.officer];
    for (const value of values) row.insertCell().textContent = value === '' || value == null ? '—' : value;
  }
}

function fillSummary(body, list, clickable = false) {
  body.replaceChildren();
  for (const item of farmSummary(list)) {
    const row = body.insertRow();
    const name = row.insertCell();
    if (clickable) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'farm-link';
      button.textContent = item.farm;
      button.addEventListener('click', () => {
        $('farmFilter').value = item.farm;
        render();
      });
      name.append(button);
    } else name.textContent = item.farm;
    for (const value of [item.count, item.average == null ? '—' : item.average.toFixed(2) + '%',
      item.below, item.within, item.above]) row.insertCell().textContent = value;
    if (clickable) {
      const print = document.createElement('button');
      print.type = 'button';
      print.className = 'btn print-one';
      print.textContent = '🖨️ Cetak';
      print.setAttribute('aria-label', 'Cetak laporan ' + item.farm);
      print.addEventListener('click', () => printFarmReport(item.farm));
      row.insertCell().append(print);
    }
  }
}

const farmFields = { owner: 'farmOwner', phone: 'farmPhone', premise: 'farmPremise' };

function knownFarm(name) {
  return farms.find(farm => farmKey(farm.name) === farmKey(name));
}

// Every place with a stored name: saved farm details first, then older records.
function knownPlaces() {
  return [...farms.map(farm => ({ location: farm.name })), ...liveRecords ?? []];
}

// A farm already on file fills in its own details; they can still be corrected.
function fillFarm() {
  const farm = knownFarm($('visitFarm').value);
  if (farm) {
    for (const [field, id] of Object.entries(farmFields)) $(id).value = farm[field] === 'TIADA' ? '' : farm[field];
  } else if (filledFarm) {
    for (const id of Object.values(farmFields)) $(id).value = '';
  }
  filledFarm = Boolean(farm);
  $('farmKnown').hidden = !farm;
}

function clearFarmForm() {
  for (const id of ['visitFarm', ...Object.values(farmFields)]) $(id).value = '';
  filledFarm = false;
  $('farmKnown').hidden = true;
  $('visitError').textContent = '';
}

async function startVisit() {
  const name = matchFarm($('visitFarm').value, knownPlaces());
  const tidy = id => $(id).value.trim().replace(/\s+/g, ' ');
  const farm = { name, owner: tidy('farmOwner'), phone: tidy('farmPhone'), premise: tidy('farmPremise').toUpperCase() || 'TIADA' };
  const digits = farm.phone.replace(/\D/g, '').length;
  const [problem, field] = !name ? ['Taip nama ladang dahulu.', 'visitFarm']
    : !farm.owner ? ['Isi nama pemilik ladang.', 'farmOwner']
    : !/^\+?[\d\s()-]{7,25}$/.test(farm.phone) || digits < 7 || digits > 15 ? ['Isi no. telefon pemilik yang betul, contoh 012-345 6789.', 'farmPhone']
    : ['', ''];
  $('visitError').textContent = problem;
  if (problem) {
    $(field).focus();
    return;
  }
  if (busy) return;
  document.activeElement?.blur(); // Put the phone keyboard away before the show.
  const show = hatch(name);
  const saved = knownFarm(name);
  if (!saved || Object.keys(farm).some(key => farm[key] !== saved[key])) {
    const active = session;
    let stored = null;
    await run(async () => {
      const response = await api('/api/farms', { method: 'POST', body: farm });
      const result = await response.json();
      if (session === active) stored = result.farm;
    });
    if (!stored) {
      show.cancel();
      return;
    }
    farms = [...farms.filter(item => farmKey(item.name) !== farmKey(stored.name)), stored];
  }
  visit = name;
  browsing = false;
  $('location').value = name;
  if (!farmNames(liveRecords ?? []).includes(name)) $('farmFilter').append(new Option(name, name));
  $('farmFilter').value = name;
  notify('');
  render();
  window.scrollTo(0, 0);
  show.crack();
}

async function changeVisit() {
  if (['id', 'body', 'left', 'right'].some(field => $(field).value.trim()) && !pendingSaved() &&
      !await ask({ icon: '🥚', title: 'Bacaan belum disimpan', text: 'Kalau tukar ladang sekarang, bacaan dalam borang akan dikosongkan.',
        yes: 'Tukar juga', no: 'Kembali' })) return;
  visit = '';
  browsing = false;
  resetForm();
  clearFarmForm();
  $('farmFilter').value = '';
  notify('');
  render();
  $('visitFarm').focus();
}

// True when the form still shows the record that was just saved.
function pendingSaved() {
  return Boolean(pendingSave?.saved && session && pendingSave.fingerprint ===
    JSON.stringify([session.email, Object.fromEntries(fields.map(field => [field, $(field).value.trim()]))]));
}

function render() {
  const signedIn = Boolean(session);
  const connected = Boolean(session && navigator.onLine);
  // A phone can report a network while nothing gets through, so the measured result counts too.
  const online = navigator.onLine && serverReachable;
  // Sign-in needs a connection, so offline only the calculator opens; history and saving stay behind sign-in.
  $('openAdmin').hidden = !session?.owner || managing;
  $('openAdmin').disabled = busy || !connected;
  $('adminSection').hidden = !managing;
  $('calculatorArea').hidden = signedIn ? !visit || managing : online;
  $('visitCard').hidden = !signedIn || Boolean(visit) || managing;
  $('visitBar').hidden = !signedIn || !visit || managing;
  $('visitName').textContent = visit;
  const current = knownFarm(visit);
  $('visitOwner').textContent = current ? current.owner + ' · ID Premis: ' + current.premise : '';
  $('startVisit').disabled = busy;
  $('changeVisit').disabled = busy;
  $('historySection').hidden = !signedIn || managing || (!visit && !browsing);
  $('browse').textContent = browsing ? 'Tutup sejarah' : 'Lihat sejarah & laporan';
  const isDisabled = busy || !connected;
  $('googleButton').hidden = Boolean(session) || !navigator.onLine;
  $('retryLogin').hidden = Boolean(session) || !loginUnavailable || !navigator.onLine;
  $('retryLogin').disabled = loginLoading;
  $('logout').hidden = !session;
  $('logout').disabled = busy;
  $('save').disabled = isDisabled;
  $('saveNext').disabled = isDisabled;
  $('cloudAccess').classList.toggle('signed', signedIn);
  $('reset').disabled = busy;
  $('refresh').disabled = isDisabled;
  $('accountStatus').textContent = session
    ? '👤 ' + session.name + (online ? '' : ' · Luar talian')
    : online ? loginUnavailable || 'Log masuk dengan akaun @dvs.gov.my untuk rekod Google Sheets.'
      : 'Luar talian. Kalkulator boleh digunakan. Untuk simpan, sambung internet dan log masuk; jangan tutup halaman ini supaya bacaan kekal.';
  const names = farmNames(liveRecords ?? []);
  $('farmList').replaceChildren(...farmNames(knownPlaces()).map(name => new Option('', name)));
  const chosen = $('farmFilter').value;
  if (chosen && !names.some(name => farmKey(name) === farmKey(chosen))) names.push(chosen);
  $('farmFilter').replaceChildren(new Option('Semua ladang', ''), ...names.map(name => new Option(name, name)));
  $('farmFilter').value = names.find(name => farmKey(name) === farmKey(chosen)) ?? '';
  $('accountStatus').title = session?.email ?? '';
  const list = shownRecords();
  $('csv').disabled = isDisabled || !list.length;
  $('printFarm').disabled = !list.length;
  $('printFarm').textContent = '🖨️ Cetak ' + ($('farmFilter').value || 'Semua Ladang');
  fillSummary($('summaryRows'), list, true);
  $('summary').hidden = !list.length;
  showCharts(list);
  const rows = $('rows');
  rows.replaceChildren();
  $('count').textContent = list.length + ' rekod';
  if (!list.length) {
    const cell = rows.insertRow().insertCell();
    cell.colSpan = 8;
    cell.textContent = liveRecords?.length ? 'Tiada rekod untuk pilihan ini.' : liveRecords ? 'Belum ada rekod disimpan.'
      : session ? 'Sejarah belum dimuatkan.' : 'Log masuk untuk membaca sejarah.';
    return;
  }
  fillRecords(rows, list);
}

async function api(path, { token = session?.token, method = 'GET', body } = {}) {
  const response = await fetch(apiRoot + path, {
    method,
    mode: 'cors',
    cache: 'no-store',
    credentials: 'omit',
    headers: {
      ...(token && { Authorization: 'Bearer ' + token }),
      ...(body && { 'Content-Type': 'application/json' }),
    },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) {
    const { error: code } = await response.json().catch(() => ({}));
    const failure = new Error(errors[code] || 'Pelayan rekod GSI tidak dapat dihubungi.');
    failure.code = code;
    failure.status = response.status;
    throw failure;
  }
  return response;
}

function clearSession() {
  clearTimeout(expiryTimer);
  session = null;
  liveRecords = null;
  managing = false;
  admin.clear();
  farms = [];
  setOfficerField();
  window.google?.accounts?.id?.disableAutoSelect();
}

async function run(operation, label) {
  if (busy) return;
  busy = true;
  loading(label);
  render();
  try {
    await operation();
  } catch (error) {
    if (error.status === 401 || error.code === 'officer_blocked') clearSession();
    if (error.code === 'record_key_conflict') pendingSave = null;
    const message = error.status ? error.message : 'Permintaan gagal. Semak sambungan dan cuba semula.';
    notify(message, true);
    loading();
    ask({ icon: '😵', title: 'Alamak, tak berjaya', text: message });
  } finally {
    busy = false;
    loading();
    render();
  }
}

async function refreshRecords() {
  const active = session;
  const response = await api('/api/records');
  const { records, settings } = await response.json();
  // Missing farm details must not stop the records from opening.
  const details = await api('/api/farms').then(reply => reply.json()).catch(() => ({ farms }));
  if (session !== active) return;
  liveRecords = records;
  applySettings(settings);
  farms = details.farms;
}

async function signIn({ credential }) {
  if (!credential) return;
  await run(async () => {
    const response = await api('/api/me', { token: credential });
    session = { ...await response.json(), token: credential };
    expiryTimer = setTimeout(() => {
      clearSession();
      render();
      ask({ icon: '⏰', title: 'Sesi telah tamat', text: 'Log masuk semula untuk sambung. Bacaan dalam borang masih kekal selagi halaman ini tidak ditutup.' });
    }, Math.max(0, session.expiresAt - Date.now()));
    setOfficerField();
    await refreshRecords();
    notify('Log masuk berjaya.');
  }, 'Membuka rekod GSI…');
}

async function prepareLogin() {
  if (!apiRoot || loginLoading || googleInitialized || !navigator.onLine) return;
  loginLoading = true;
  loginUnavailable = '';
  render();
  try {
    const response = await api('/api/config', { token: '' });
    const settings = await response.json();
    if (!window.google?.accounts?.id) {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.onload = resolve;
        script.onerror = () => {
          script.remove();
          reject(new Error('Google Identity Services unavailable'));
        };
        document.head.append(script);
      });
    }
    const google = window.google.accounts.id;
    google.initialize({ client_id: settings.clientId, callback: signIn });
    google.renderButton($('googleButton'), { type: 'standard', theme: 'outline', size: 'large' });
    googleInitialized = true;
  } catch (error) {
    loginUnavailable = error.status ? error.message : 'Log masuk Google gagal dimuatkan. Cuba semula.';
  } finally {
    loginLoading = false;
    render();
  }
}

function resetForm() {
  for (const field of fields) $(field).value = '';
  $('date').value = today();
  $('location').value = visit;
  showBreed();
  pendingSave = null;
  setOfficerField();
  calculate();
}

async function saveRecord(next = false) {
  const record = formRecord();
  if (!record) return;
  const active = session;
  if (!active) return;
  const fingerprint = JSON.stringify([active.email, record]);
  if (pendingSave?.fingerprint !== fingerprint) {
    pendingSave = { fingerprint, recordKey: crypto.randomUUID() };
  }
  await run(async () => {
    const response = await api('/api/records', {
      method: 'POST',
      body: { ...record, recordKey: pendingSave.recordKey },
    });
    const { record: saved } = await response.json();
    if (session !== active) return;
    liveRecords = [saved, ...(liveRecords ?? []).filter(item => item.recordKey !== saved.recordKey)];
    if (pendingSave) pendingSave.saved = true;
    done('Rekod ' + saved.id + ' tersimpan!', 'GSI ' + $('gsi').textContent + ' · ' + saved.category, String(saved.category).startsWith('DALAM') ? 'in' : 'out');
    if (next) {
      for (const field of ['id', 'age', 'body', 'left', 'right']) $(field).value = '';
      pendingSave = null;
      calculate();
    }
    notify('Rekod ' + saved.id + ' disahkan tersimpan dalam Google Sheets.' + (next ? ' Isi ayam seterusnya.' : ''));
    if (next) $('id').focus();
  }, 'Menyimpan ke Google Sheets…');
}

function exportCsv() {
  const active = session;
  run(async () => {
    await refreshRecords();
    if (session !== active) return;
    const list = shownRecords();
    if (!list.length) {
      notifyHistory('Tiada rekod untuk dieksport.', true);
      return;
    }
    const farm = $('farmFilter').value.replace(/[^\p{L}\p{N}]+/gu, '_').slice(0, 60);
    const url = URL.createObjectURL(new Blob([recordsCsv(list)], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'GSI_' + (farm || 'Semua_Ladang') + '_' + today() + '.csv';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    notifyHistory(list.length + ' rekod dieksport. Semak folder Downloads.');
    done('CSV sedia!', list.length + ' rekod dieksport');
  }, 'Menyediakan CSV…');
}

function printFarmReport(farm = $('farmFilter').value) {
  const [from, to] = [$('fromDate').value, $('toDate').value];
  const list = filterRecords(liveRecords ?? [], { farm, from, to });
  if (!list.length) return;
  $('reportTitle').textContent = 'Laporan GSI — ' + (farm || 'Semua ladang');
  $('reportPeriod').textContent = (from || to ? 'Tarikh: ' + (from || 'awal') + ' hingga ' + (to || 'terkini') + ' · ' : '') +
    list.length + ' rekod · Dicetak ' + today();
  const details = farm && knownFarm(farm);
  $('reportFarm').textContent = details ? 'Pemilik: ' + details.owner + ' · ID Premis: ' + details.premise : '';
  fillSummary($('reportSummary'), list);
  drawCharts($('reportCharts'), list, 680, { columns: 2, paper: true, limits });
  $('reportRows').replaceChildren();
  fillRecords($('reportRows'), list);
  $('farmReport').classList.toggle('one-farm', Boolean(farm));
  document.body.classList.add('print-farm');
  window.print();
}

function printReport() {
  const weights = calculate();
  if (!weights) {
    notify('Cetakan dibatalkan kerana bacaan berat tidak sah.', true);
    return;
  }
  const entries = [
    ['ID Ayam', $('id').value], ['Baka', $('breed').value], ['Umur (bulan)', $('age').value],
    ['Tarikh pemeriksaan', $('date').value], ['Pegawai', $('officer').value], ['Lokasi', $('location').value],
    ['Berat badan (g)', weights.b], ['Testis kiri (g)', weights.l], ['Testis kanan (g)', weights.r],
    ['Jumlah testis (g)', weights.total.toFixed(2)], ['GSI (%)', formatGsi(weights.gsi, limits)],
    ['Kategori (sementara)', category(weights.gsi, limits)],
  ];
  const table = document.createElement('table');
  for (const [label, value] of entries) {
    const row = table.insertRow();
    row.insertCell().textContent = label;
    row.insertCell().textContent = String(value);
  }
  const title = document.createElement('h2');
  title.textContent = 'Laporan Pemeriksaan GSI';
  $('printSummary').replaceChildren(title, table);
  notify('Dialog cetakan dibuka. Pilih “Save as PDF” untuk fail PDF.');
  window.print();
}

const admin = adminPage({
  records: () => liveRecords ?? [],
  done: (title, text) => done(title, text),
  async request(body) {
    const active = session;
    let view = null;
    await run(async () => {
      const reply = await (await api('/api/admin', body && { method: 'POST', body })).json();
      if (session === active) view = reply;
    }, body ? 'Menyimpan perubahan…' : 'Membuka urusan sistem…');
    return view;
  },
  async changed(settings, recordsChanged) {
    applySettings(settings);
    if (recordsChanged) await run(refreshRecords, 'Mengemas kini rekod…');
  },
});

$('openAdmin').addEventListener('click', async () => {
  if (!await admin.open()) return;
  managing = true;
  render();
  window.scrollTo(0, 0);
});
$('closeAdmin').addEventListener('click', () => {
  managing = false;
  admin.clear();
  render();
});
$('breedPick').addEventListener('change', () => {
  $('breed').value = $('breedPick').value;
  notify('');
});
for (const field of fields) $(field).addEventListener('input', () => {
  calculate();
  notify('');
});
$('save').addEventListener('click', () => saveRecord());
$('saveNext').addEventListener('click', () => saveRecord(true));
$('reset').addEventListener('click', () => {
  resetForm();
  notify('Borang dikosongkan. Rekod tersimpan kekal.');
});
$('print').addEventListener('click', printReport);
$('csv').addEventListener('click', exportCsv);
$('retryLogin').addEventListener('click', prepareLogin);
$('startVisit').addEventListener('click', startVisit);
for (const id of ['visitFarm', ...Object.values(farmFields)]) $(id).addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.isComposing) startVisit();
});
for (const id of ['visitFarm', ...Object.values(farmFields)]) $(id).addEventListener('input', () => { $('visitError').textContent = ''; });
$('visitFarm').addEventListener('input', fillFarm);
$('changeVisit').addEventListener('click', changeVisit);
$('browse').addEventListener('click', () => {
  browsing = !browsing;
  render();
});
for (const id of ['farmFilter', 'fromDate', 'toDate']) $(id).addEventListener('change', () => {
  notifyHistory('');
  render();
});
for (const type of ['pointerover', 'focusin', 'click']) $('charts').addEventListener(type, showTip);
for (const type of ['pointerleave', 'focusout']) $('charts').addEventListener(type, () => { $('chartTip').hidden = true; });
window.addEventListener('scroll', () => {
  if ($('chartTip').hidden || !tipBar) return;
  // A tap can nudge the page a little; follow that, and close on a real scroll.
  if (Math.abs(tipBar.getBoundingClientRect().top - tipTop) > 60) $('chartTip').hidden = true;
}, { passive: true, capture: true });
window.addEventListener('resize', () => showCharts());
$('printFarm').addEventListener('click', () => printFarmReport());
window.addEventListener('afterprint', () => document.body.classList.remove('print-farm'));
$('logout').addEventListener('click', () => {
  visit = '';
  browsing = false;
  clearFarmForm();
  for (const id of ['farmFilter', 'fromDate', 'toDate']) $(id).value = '';
  notifyHistory('');
  clearSession();
  pendingSave = null;
  resetForm();
  render();
  notify('Anda telah log keluar.');
});
$('refresh').addEventListener('click', () => run(async () => {
  await refreshRecords();
  notifyHistory('Sejarah Google Sheets dikemas kini.');
}, 'Memuatkan sejarah…'));
window.addEventListener('offline', () => {
  render();
  checkSignal();
});
document.addEventListener('visibilitychange', checkSignal);
window.addEventListener('online', () => {
  render();
  checkSignal();
  prepareLogin();
});

resetForm();
render();
prepareLogin();
checkSignal();
if ('serviceWorker' in navigator) {
  // Use a new release straight away, but never while somebody is signed in or typing.
  const updating = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    const typed = ['id', 'breed', 'age', 'body', 'left', 'right'].some(field => $(field).value.trim());
    if (updating && !session && !busy && !typed) location.reload();
  });
  navigator.serviceWorker.register('./sw.js').catch(error => console.warn('PWA service worker:', error));
}
