// RSVP -> Google Sheet (via Apps Script Web App)
// Setelah Apps Script di-deploy, tempel URL Web App-nya di antara tanda kutip di bawah ini.
const RSVP_ENDPOINT = 'https://script.google.com/macros/s/AKfycbwO4daIhG_nyTuCH0poXZgn5DwTnTViG5VA2vtwHGHjGYOreXO4cVCfCZstl332lfsfTQ/exec';

window.addEventListener('load', function () {
  const form = document.getElementById('my-form');
  const list = document.getElementById('rsvp-list');
  if (!form || !list) return;

  function renderEntry(item) {
    const empty = document.getElementById('rsvp-list-empty');
    if (empty) empty.remove();
    const card = document.createElement('div');
    card.className = 'card text-bg-light';
    const body = document.createElement('div');
    body.className = 'card-body text-start';
    const title = document.createElement('strong');
    title.textContent = item.nama || 'Tanpa nama';
    const badge = document.createElement('span');
    badge.className = 'badge ms-2 ' + (item.status === 'Hadir' ? 'bg-success' : 'bg-secondary');
    badge.textContent = item.status || '';
    const meta = document.createElement('small');
    meta.className = 'd-block text-muted';
    meta.textContent = (item.jumlah ? item.jumlah + ' orang' : '') + (item.waktu ? ' \u2022 ' + item.waktu : '');
    const text = document.createElement('p');
    text.className = 'mb-0 mt-2';
    text.textContent = item.ucapan || '';
    body.append(title, badge, meta, text);
    card.appendChild(body);
    list.prepend(card);
  }

  // Muat ucapan yang sudah ada di Google Sheet
  if (RSVP_ENDPOINT) {
    fetch(RSVP_ENDPOINT)
      .then(r => r.json())
      .then(res => { (res.data || []).slice().reverse().forEach(renderEntry); })
      .catch(() => {});
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const data = new FormData(form);
    const item = {
      nama: data.get('nama'),
      jumlah: data.get('jumlah'),
      status: data.get('status'),
      ucapan: data.get('ucapan'),
      waktu: new Date().toLocaleString('id-ID')
    };
    if (RSVP_ENDPOINT) {
      fetch(RSVP_ENDPOINT, { method: 'POST', body: data }).catch(() => {});
    }
    renderEntry(item); // langsung muncul di halaman setelah dikirim
    form.reset();
    alert('Konfirmasi Kehadiran Sukses Terkirim!');
  });
});
