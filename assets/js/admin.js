// Admin: semua penyimpanan lewat /api/admin (server Vercel).
const root = document.getElementById('admin');
let token = sessionStorage.getItem('mapala-sesi'), data, loadedSha, tab = 'umum', dirty = false;
const pending = new Map();  // path foto baru -> data URL (belum tersimpan)
const previews = new Map(); // foto yang baru disimpan, sebelum deploy selesai

async function api(body) {
  const r = await fetch('/api/admin', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify(body) });
  const out = await r.json().catch(() => null);
  if (!r.ok || !out) throw Object.assign(new Error(out?.error || 'Server admin tidak merespons (' + r.status + ').'), { status: r.status });
  return out;
}
const allPhotos = d => [d.site.heroImage, ...d.gallery, ...d.activities.flatMap(a => [a.cover, ...a.photos])].filter(Boolean);
const change = () => { dirty = true; const s = document.querySelector('[role=status]'); if (s) s.textContent = 'Ada perubahan belum dipublikasikan.'; };
addEventListener('beforeunload', e => { if (dirty) e.preventDefault(); });

function login(message) {
  const user = el('input', { required: true, autocomplete: 'username' });
  const pass = el('input', { required: true, type: 'password', autocomplete: 'current-password' });
  const btn = el('button', { class: 'b main' }, 'Masuk');
  root.replaceChildren(el('form', {
    class: 'box login', onsubmit: async e => {
      e.preventDefault(); btn.disabled = true;
      try {
        ({ token } = await api({ action: 'login', user: user.value.trim(), pass: pass.value }));
        sessionStorage.setItem('mapala-sesi', token);
        await load(); render();
      } catch (err) { login(err.message); }
    }
  }, el('h1', {}, 'Admin'), el('label', {}, 'Username', user), el('label', {}, 'Password', pass),
    el('div', { class: 'row' }, btn), message && el('p', { class: 'err', role: 'alert' }, message)));
}

async function load() {
  const out = await api({ action: 'load' });
  loadedSha = out.sha; data = out.content; pending.clear(); dirty = false;
}

// Perkecil foto di browser supaya website tetap ringan
async function shrink(file) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = el('canvas', { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  let url = c.toDataURL('image/webp', .8), ext = 'webp';
  if (!url.startsWith('data:image/webp')) { url = c.toDataURL('image/jpeg', .82); ext = 'jpg'; }
  const path = `assets/uploads/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
  pending.set(path, url);
  return path;
}
const preview = p => pending.get(p) || previews.get(p) || '/' + p;

function field(obj, key, label, long) {
  const input = el(long ? 'textarea' : 'input', { oninput: () => { obj[key] = input.value; change(); } });
  input.value = obj[key] || '';
  return el('label', {}, label, input);
}

// Area unggah: pilih banyak sekaligus atau seret ke sini
function picker(text, multiple, done) {
  const add = async files => {
    const list = [...files].filter(f => f.type.startsWith('image/'));
    const paths = [], bad = [], note = zone.querySelector('small');
    for (const [n, f] of (multiple ? list : list.slice(0, 1)).entries()) {
      note.textContent = `Memproses ${n + 1} dari ${list.length}…`;
      try { paths.push(await shrink(f)); } catch { bad.push(f.name); }
    }
    if (bad.length) alert('Tidak bisa dibaca (pakai JPG, PNG, atau WebP):\n' + bad.join('\n'));
    if (paths.length) { done(paths); change(); render(); }
  };
  const input = el('input', { type: 'file', accept: 'image/*', multiple, onchange: () => add(input.files) });
  const zone = el('label', { class: 'drop' }, text, el('small', {}, multiple ? 'Seret banyak foto ke sini, atau klik untuk memilih' : 'Seret foto ke sini, atau klik untuk memilih'), input);
  zone.ondragover = e => { e.preventDefault(); zone.classList.add('over'); };
  zone.ondragleave = () => zone.classList.remove('over');
  zone.ondrop = e => { e.preventDefault(); zone.classList.remove('over'); add(e.dataTransfer.files); };
  return zone;
}

const act = (label, fn, cls = '') => el('button', { type: 'button', class: cls, onclick: () => { fn(); change(); render(); } }, label);
const thumb = (path, ...buttons) => el('div', { class: 'thumb' }, el('img', { src: preview(path), alt: 'Foto', loading: 'lazy' }), el('div', {}, buttons));

function single(obj, key, label) {
  return el('div', { class: 'row single' }, el('div', {}, picker(label, false, ([p]) => { obj[key] = p; })),
    obj[key] && el('div', { class: 'cover-box' }, thumb(obj[key], act('Hapus', () => { obj[key] = ''; }, 'b del'))));
}

function many(list, label, owner) {
  return el('div', {}, el('p', { class: 'note' }, `${list.length} foto`), picker(label, true, paths => list.push(...paths)),
    el('div', { class: 'thumbs' }, list.map((p, i) => thumb(p,
      i > 0 && act('←', () => { [list[i - 1], list[i]] = [list[i], list[i - 1]]; }),
      owner && act('Utama', () => { const old = owner.cover; owner.cover = p; list.splice(i, 1); if (old) list.unshift(old); }),
      act('Hapus', () => list.splice(i, 1))))),
    list.length > 1 && el('div', { class: 'row' }, el('button', { type: 'button', class: 'b del', onclick: () => { if (confirm('Hapus semua foto di bagian ini?')) { list.splice(0); change(); render(); } } }, 'Hapus semua')));
}

const box = (title, ...kids) => el('div', { class: 'box' }, el('h3', {}, title), ...kids);

function panel() {
  const s = data.site;
  if (tab === 'umum') return [
    box('Beranda', field(s, 'title1', 'Judul baris 1'), field(s, 'title2', 'Judul baris 2'), field(s, 'subtitle', 'Subjudul', true), single(s, 'heroImage', 'Foto utama (kosong = logo)')),
    box('Tentang', field(s, 'aboutTitle', 'Judul'), field(s, 'about', 'Isi', true)),
    box('Ajakan dan kontak', field(s, 'ctaTitle', 'Judul ajakan'), field(s, 'ctaText', 'Isi ajakan', true), field(s, 'whatsapp', 'Nomor WhatsApp (62...)'), field(s, 'instagram', 'Link Instagram (https://)'), field(s, 'email', 'Email'), field(s, 'campus', 'Link kampus (https://)'))];
  if (tab === 'galeri') return [box('Galeri lainnya', el('p', { class: 'note' }, 'Foto kegiatan otomatis masuk galeri. Tambahkan di sini foto di luar kategori.'), many(data.gallery, 'Tambah foto'))];
  const a = data.activities.find(x => x.id === tab);
  return [
    box(a.name, field(a, 'name', 'Nama kegiatan'), field(a, 'intro', 'Penjelasan singkat', true), single(a, 'cover', 'Gambar besar'), el('h3', {}, 'Foto dokumentasi'), many(a.photos, 'Tambah foto', a)),
    box('Rincian kegiatan', a.items.map((it, i) => el('div', { class: 'sub-item' }, field(it, 'name', 'Nama'), field(it, 'desc', 'Penjelasan', true),
      el('div', { class: 'row' }, el('button', { type: 'button', class: 'b del', onclick: () => { if (confirm('Hapus rincian ini?')) { a.items.splice(i, 1); change(); render(); } } }, 'Hapus rincian')))),
      el('div', { class: 'row' }, el('button', { type: 'button', class: 'b', onclick: () => { a.items.push({ name: '', desc: '' }); change(); render(); } }, '+ Tambah rincian')))];
}

function render() {
  const y = scrollY;
  const tabs = [['umum', 'Umum'], ...data.activities.map(a => [a.id, a.name]), ['galeri', 'Galeri']];
  const status = el('span', { role: 'status' }, dirty ? 'Ada perubahan belum dipublikasikan.' : '');
  const save = el('button', { type: 'button', class: 'b main', onclick: () => publish(save, status) }, 'Publikasikan');
  root.replaceChildren(el('h1', {}, 'Admin'),
    el('div', { class: 'row' }, el('a', { class: 'b', href: '/', target: '_blank' }, 'Lihat website'),
      el('button', { type: 'button', class: 'b', onclick: () => { if (!dirty || confirm('Perubahan belum disimpan. Keluar?')) { dirty = false; sessionStorage.removeItem('mapala-sesi'); token = null; login(); } } }, 'Keluar')),
    el('div', { class: 'tabs' }, tabs.map(([id, name]) => el('button', { type: 'button', 'aria-pressed': String(id === tab), onclick: () => { tab = id; render(); } }, name))),
    ...panel(), el('div', { class: 'save' }, status, save));
  scrollTo({ top: y, behavior: 'instant' });
}

async function publish(btn, status) {
  btn.disabled = true;
  try {
    const used = new Set(allPhotos(data));
    const queue = [...pending].filter(([path]) => used.has(path));
    const files = [];
    for (const [n, [path, url]] of queue.entries()) {
      status.textContent = `Mengunggah foto ${n + 1} dari ${queue.length}…`;
      files.push({ path, sha: (await api({ action: 'blob', data: url.split(',')[1] })).sha });
    }
    status.textContent = 'Menyimpan…';
    ({ sha: loadedSha } = await api({ action: 'publish', content: data, sha: loadedSha, files }));
    queue.forEach(([path, url]) => previews.set(path, url));
    pending.clear(); dirty = false;
    status.textContent = 'Tersimpan. Tampil di website dalam 1–2 menit.';
  } catch (err) {
    status.textContent = err.message;
    if (err.status === 401) alert(err.message + ' Buka admin di tab baru untuk masuk lagi.');
  }
  btn.disabled = false;
}

if (token) load().then(render, e => login(e.message)); else login();
