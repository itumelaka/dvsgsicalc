// Owner-only page. The API checks every action again; hiding the button is only for tidiness.
const $ = id => document.getElementById(id);
const words = {
  ADMIN: 'Lantik admin', 'BUANG ADMIN': 'Buang admin', SEKAT: 'Sekat pegawai', 'BUKA SEKATAN': 'Buka sekatan', 'JULAT GSI': 'Tukar julat GSI',
  'TAMBAH BAKA': 'Tambah baka', 'BUANG BAKA': 'Buang baka', 'BATAL REKOD': 'Batalkan rekod', 'PULIH REKOD': 'Pulihkan rekod', 'BETULKAN REKOD': 'Betulkan rekod',
};
const inputs = ['date', 'id', 'breed', 'age', 'location', 'body', 'left', 'right'];
const when = text => {
  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? text : date.toLocaleString('ms-MY', { dateStyle: 'medium', timeStyle: 'short' });
};

function button(text, action, className = 'btn') {
  const element = document.createElement('button');
  element.type = 'button';
  element.className = className;
  element.textContent = text;
  element.addEventListener('click', action);
  return element;
}

function fill(list, items, empty) {
  list.replaceChildren(...items.map(({ title, detail, buttons = [], wide }) => {
    const row = document.createElement('li');
    row.classList.toggle('wide', Boolean(wide));
    const text = document.createElement('span');
    text.textContent = title;
    const small = document.createElement('small');
    small.textContent = detail;
    text.append(small);
    const acts = document.createElement('div');
    acts.className = 'acts';
    acts.append(...buttons);
    row.append(text, ...buttons.length ? [acts] : []);
    return row;
  }));
  if (!items.length) {
    const row = document.createElement('li');
    row.textContent = empty;
    list.append(row);
  }
}

// request(body) loads the page data, or performs one action first; null means it failed and was reported.
export function adminPage({ request, records, done, changed }) {
  let view = null;

  // One small form for every action that needs a reason. Resolves with the values, or null.
  function askFor({ title, text, yes, record, breeds = [] }) {
    const box = $('adminForm');
    $('adminFormTitle').textContent = title;
    $('adminFormText').textContent = text;
    $('adminFormYes').textContent = yes;
    $('adminFormError').textContent = '';
    $('adminReason').value = '';
    $('fixFields').hidden = !record;
    if (record) for (const field of inputs) $('fix-' + field).value = record[field] ?? '';
    $('fixBreeds').replaceChildren(...breeds.map(name => new Option('', name)));
    return new Promise(resolve => {
      let answer = null;
      $('adminFormNo').onclick = () => box.close();
      $('adminFormYes').onclick = () => {
        const reason = $('adminReason').value.trim();
        const values = record && Object.fromEntries(inputs.map(field => [field, $('fix-' + field).value.trim()]));
        const problem = values && Object.values(values).some(value => !value) ? 'Lengkapkan semua medan.'
          : values && inputs.every(field => values[field] === String(record[field] ?? '')) ? 'Belum ada apa-apa yang diubah.'
          : reason.length < 3 ? 'Tulis sebab, sekurang-kurangnya 3 huruf.' : '';
        $('adminFormError').textContent = problem;
        if (problem) return;
        answer = { reason, record: values };
        box.close();
      };
      box.addEventListener('close', () => resolve(answer), { once: true });
      box.showModal();
      if (!record) $('adminReason').focus();
    });
  }

  async function act(body, message, recordsChanged = false) {
    const next = await request(body);
    if (!next) return false;
    view = next;
    await changed(view.settings, recordsChanged);
    if (!view) return false; // Signed out meanwhile.
    draw();
    done(message, '');
    return true;
  }

  const describe = record => record.id + ' · ' + record.location;
  const readings = record => `${record.date} · ${record.breed} · badan ${record.body} g · testis ${record.left} + ${record.right} g · GSI ${record.gsi}% · ${record.officer}`;

  async function cancel(record) {
    const answer = await askFor({ title: 'Batalkan rekod ' + record.id + '?', yes: 'Batalkan', text: 'Rekod disorok daripada sejarah, graf dan laporan. Ia masih ada dalam Google Sheets dan boleh dipulihkan.' });
    if (answer) await act({ action: 'cancelRecord', recordKey: record.recordKey, reason: answer.reason }, 'Rekod dibatalkan', true);
  }

  async function restore(record) {
    const answer = await askFor({ title: 'Pulihkan rekod ' + record.id + '?', yes: 'Pulihkan', text: 'Rekod akan kembali ke sejarah, graf dan laporan.' });
    if (answer) await act({ action: 'restoreRecord', recordKey: record.recordKey, reason: answer.reason }, 'Rekod dipulihkan', true);
  }

  async function correct(record) {
    const answer = await askFor({ title: 'Betulkan rekod', yes: 'Simpan pembetulan', record, breeds: view.settings.breeds,
      text: 'GSI dikira semula. Bacaan asal kekal dalam Google Sheets sebagai rujukan.' });
    if (answer) await act({ action: 'correctRecord', recordKey: record.recordKey, newKey: crypto.randomUUID(), record: answer.record, reason: answer.reason }, 'Rekod dibetulkan', true);
  }

  function drawRecords() {
    const words = $('recordSearch').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const found = records().filter(record => record.recordKey && words.every(word =>
      [record.id, record.location, record.date, record.breed, record.officer].join(' ').toLowerCase().includes(word)));
    fill($('adminRecords'), found.slice(0, 30).map(record => ({ title: describe(record), detail: readings(record), wide: true,
      buttons: [button('✏️ Betulkan', () => correct(record)), button('Batalkan', () => cancel(record), 'btn red')] })), 'Tiada rekod ditemui.');
    $('recordMore').textContent = found.length > 30 ? `Menunjukkan 30 daripada ${found.length} rekod. Taip carian untuk kecilkan senarai.` : '';
  }

  // Officers who have signed in before; anyone else is typed after choosing "E-mel lain".
  function drawOfficers({ owners, people, officers = [] }) {
    const hidden = new Set([...owners, ...people.filter(person => person.role === 'SEKAT').map(person => person.email)]);
    const list = officers.filter(officer => !hidden.has(officer.email));
    $('blockPick').replaceChildren(new Option('Pilih pegawai', ''),
      ...list.map(({ name, email }) => new Option(name && name !== email ? name + ' (' + email + ')' : email, email)), new Option('E-mel lain…', 'lain'));
    $('blockPick').hidden = !list.length;
    $('blockEmail').value = '';
    showOther();
  }

  function showOther() {
    $('blockEmail').hidden = !$('blockPick').hidden && $('blockPick').value !== 'lain';
  }

  function draw() {
    const { owners, people, settings, cancelled, log } = view;
    drawOfficers(view);
    const admins = people.filter(person => person.role === 'ADMIN');
    const blocked = people.filter(person => person.role === 'SEKAT');
    fill($('adminPeople'), [
      ...owners.map(email => ({ title: email, detail: 'Admin utama. Ditetapkan di Cloudflare dan tidak boleh dibuang di sini.' })),
      ...admins.map(person => ({ title: person.email, detail: 'Admin sejak ' + when(person.at) + ', dilantik oleh ' + person.by,
        buttons: [button('Buang', () => act({ action: 'removeAdmin', email: person.email }, 'Admin dibuang'), 'btn red')] })),
    ], '');
    fill($('blockedPeople'), blocked.map(person => ({ title: person.email, detail: person.reason + ' · ' + when(person.at) + ' oleh ' + person.by,
      buttons: [button('Buka sekatan', () => act({ action: 'unblock', email: person.email }, 'Sekatan dibuka'))] })), 'Tiada pegawai disekat.');
    $('rangeMin').value = settings.min.toFixed(2);
    $('rangeMax').value = settings.max.toFixed(2);
    fill($('breedNames'), settings.breeds.map(name => ({ title: name, detail: '',
      buttons: [button('Buang', () => act({ action: 'removeBreed', name }, 'Baka dibuang'), 'btn red')] })), 'Senarai kosong. Pegawai masih menaip baka sendiri.');
    fill($('cancelledRecords'), cancelled.map(record => ({ title: describe(record), detail: 'Sebab: ' + (record.reason || 'tidak direkod') + ' · ' + readings(record), wide: true,
      buttons: [button('Pulihkan', () => restore(record))] })), 'Tiada rekod dibatalkan.');
    fill($('adminLog'), log.map(row => ({ title: (words[row.action] ?? row.action) + ': ' + (row.action === 'JULAT GSI' ? row.subject + ' → ' + row.value : row.subject),
      detail: [when(row.at), row.by, row.reason && 'Sebab: ' + row.reason, row.action === 'BETULKAN REKOD' && row.value.split('; ').slice(1).join('; ')].filter(Boolean).join(' · ') })), 'Belum ada perubahan.');
    drawRecords();
  }

  function choose(name) {
    for (const tab of $('adminTabs').children) {
      const selected = tab.dataset.tab === name;
      tab.setAttribute('aria-selected', selected);
      tab.tabIndex = selected ? 0 : -1;
      $('admin-' + tab.dataset.tab).hidden = !selected;
    }
  }

  const add = (field, send) => async () => {
    const value = $(field).value.trim();
    if (!value) return $(field).focus();
    if (await send(value)) $(field).value = '';
  };
  const people = {
    addAdmin: add('adminEmail', email => act({ action: 'addAdmin', email }, 'Admin ditambah')),
    async blockOfficer() {
      const field = $('blockEmail').hidden ? $('blockPick') : $('blockEmail');
      const email = field.value.trim();
      if (!email) return field.focus();
      const answer = await askFor({ title: 'Sekat pegawai?', yes: 'Sekat', text: email + ' tidak boleh log masuk, menyimpan atau melihat rekod sehingga sekatan dibuka. Rekod lamanya kekal.' });
      if (answer) await act({ action: 'block', email, reason: answer.reason }, 'Pegawai disekat');
    },
    addBreed: add('breedName', name => act({ action: 'addBreed', name }, 'Baka ditambah')),
    async saveRange() {
      const [min, max] = [$('rangeMin').value, $('rangeMax').value];
      const answer = await askFor({ title: 'Tukar julat GSI?', yes: 'Tukar julat', text: `Julat baharu ${min}%–${max}% digunakan untuk rekod selepas ini. Kategori rekod lama tidak berubah.` });
      if (answer) await act({ action: 'setRange', min, max, reason: answer.reason }, 'Julat ditukar');
    },
  };
  for (const [id, action] of Object.entries(people)) $(id).addEventListener('click', action);
  for (const [field, id] of [['adminEmail', 'addAdmin'], ['blockEmail', 'blockOfficer'], ['breedName', 'addBreed']]) $(field).addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing) $(id).click();
  });
  $('blockPick').addEventListener('change', () => {
    showOther();
    if (!$('blockEmail').hidden) $('blockEmail').focus();
  });
  $('recordSearch').addEventListener('input', drawRecords);
  $('adminTabs').addEventListener('click', event => { if (event.target.dataset.tab) choose(event.target.dataset.tab); });
  $('adminTabs').addEventListener('keydown', event => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    const tabs = [...$('adminTabs').children];
    const next = tabs[(tabs.indexOf(document.activeElement) + step + tabs.length) % tabs.length];
    choose(next.dataset.tab);
    next.focus();
  });

  return {
    async open() {
      const next = await request();
      if (!next) return false;
      view = next;
      choose('people');
      $('recordSearch').value = '';
      draw();
      return true;
    },
    // Personal data leaves the page together with the session.
    clear() {
      view = null;
      if ($('adminForm').open) $('adminForm').close();
      for (const id of ['adminPeople', 'blockPick', 'blockedPeople', 'breedNames', 'adminRecords', 'cancelledRecords', 'adminLog']) $(id).replaceChildren();
      for (const id of ['adminEmail', 'blockEmail', 'breedName', 'recordSearch']) $(id).value = '';
    },
  };
}
