// RSVP -> Google Sheet (via Apps Script Web App)
const RSVP_ENDPOINT = 'https://script.google.com/macros/s/AKfycbwO4daIhG_nyTuCH0poXZgn5DwTnTViG5VA2vtwHGHjGYOreXO4cVCfCZstl332lfsfTQ/exec';

window.addEventListener('load', function () {
  const form = document.getElementById('my-form');
  const list = document.getElementById('rsvp-list');
  if (!form || !list) return;

  const PAGE_SIZE = 10;
  let entries = [];
  let currentPage = 1;

  // Navigasi halaman daftar ucapan
  const pager = document.createElement('div');
  pager.className = 'd-flex justify-content-between align-items-center mt-3';
  pager.innerHTML = '<button type="button" class="btn btn-sm btn-outline-secondary" id="rsvp-prev">&laquo; Sebelumnya</button>' +
    '<small class="text-muted" id="rsvp-pageinfo"></small>' +
    '<button type="button" class="btn btn-sm btn-outline-secondary" id="rsvp-next">Berikutnya &raquo;</button>';
  pager.style.display = 'none';
  list.after(pager);
  const prevBtn = pager.querySelector('#rsvp-prev');
  const nextBtn = pager.querySelector('#rsvp-next');
  const pageInfo = pager.querySelector('#rsvp-pageinfo');
  prevBtn.addEventListener('click', function () { if (currentPage > 1) { currentPage--; renderList(); } });
  nextBtn.addEventListener('click', function () { if (currentPage < totalPages()) { currentPage++; renderList(); } });

  function totalPages() { return Math.max(1, Math.ceil(entries.length / PAGE_SIZE)); }

  function relativeTime(waktu) {
    if (!waktu) return '';
    const d = new Date(waktu);
    if (isNaN(d.getTime())) return waktu; // format tak dikenal: tampilkan apa adanya
    const diff = Date.now() - d.getTime();
    if (diff < 0) return 'baru saja';
    const menit = Math.floor(diff / 60000);
    if (menit < 1) return 'baru saja';
    if (menit < 60) return menit + ' menit lalu';
    const jam = Math.floor(menit / 60);
    if (jam < 24) return jam + ' jam' + (menit % 60 ? ', ' + (menit % 60) + ' menit' : '') + ' lalu';
    const hari = Math.floor(jam / 24);
    if (hari < 30) return hari + ' hari' + (jam % 24 ? ', ' + (jam % 24) + ' jam' : '') + ' lalu';
    const bulan = Math.floor(hari / 30);
    if (bulan < 12) return bulan + ' bulan lalu';
    return Math.floor(bulan / 12) + ' tahun lalu';
  }

  function normalize(item) {
    if (!item) return null;
    const nama = String(item.nama || '').trim();
    let status = String(item.status || '').trim();
    if (status === 'Tidak') status = 'Tidak Hadir';
    if (!nama || (status !== 'Hadir' && status !== 'Tidak Hadir')) return null;
    return Object.assign({}, item, { nama: nama, status: status });
  }

  function buildCard(item) {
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
    const rel = relativeTime(item.waktu);
    meta.textContent = (item.jumlah ? item.jumlah + ' orang' : '') + (rel ? ' \u2022 ' + rel : '');
    const text = document.createElement('p');
    text.className = 'mb-0 mt-2';
    text.textContent = item.ucapan || '';
    body.append(title, badge, meta, text);
    card.appendChild(body);
    return card;
  }

  function renderList() {
    list.innerHTML = '';
    if (!entries.length) {
      const empty = document.createElement('p');
      empty.id = 'rsvp-list-empty';
      empty.className = 'text-muted';
      empty.textContent = 'Belum ada ucapan. Jadilah yang pertama memberi doa untuk kedua mempelai.';
      list.appendChild(empty);
      pager.style.display = 'none';
      return;
    }
    const start = (currentPage - 1) * PAGE_SIZE;
    entries.slice(start, start + PAGE_SIZE).forEach(function (item) { list.appendChild(buildCard(item)); });
    if (entries.length > PAGE_SIZE) {
      pager.style.display = '';
      pageInfo.textContent = 'Halaman ' + currentPage + ' dari ' + totalPages();
      prevBtn.disabled = currentPage <= 1;
      nextBtn.disabled = currentPage >= totalPages();
    } else {
      pager.style.display = 'none';
    }
  }

  // Muat ucapan yang sudah ada di Google Sheet (terbaru dulu)
  if (RSVP_ENDPOINT) {
    fetch(RSVP_ENDPOINT)
      .then(r => r.json())
      .then(res => { entries = (res.data || []).map(normalize).filter(Boolean).reverse(); renderList(); })
      .catch(() => { renderList(); });
  } else {
    renderList();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const item = {
      nama: data.get('nama'),
      jumlah: data.get('jumlah'),
      status: data.get('status'),
      ucapan: data.get('ucapan'),
      waktu: new Date().toISOString()
    };
    if (RSVP_ENDPOINT) {
      fetch(RSVP_ENDPOINT, { method: 'POST', body: data }).catch(() => {});
    }
    entries.unshift(item);
    currentPage = 1;
    renderList();
    form.reset();
    alert('Konfirmasi Kehadiran Sukses Terkirim!');
  });
});
