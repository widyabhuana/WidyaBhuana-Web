// Admin: mengubah teks dan foto, lalu menyimpannya sebagai satu commit ke GitHub.
const root = document.getElementById('admin');
const FILE = 'data/content.json';
let cfg, data, loadedSha, oldPhotos, tab = 'umum', dirty = false;
const pending = new Map(); // path foto baru -> data URL

async function gh(path, method = 'GET', body) {
  const r = await fetch(`https://api.github.com/repos/${cfg.repo}/${path}`, {
    method, cache: 'no-store',
    headers: { Authorization: 'Bearer ' + cfg.token, Accept: 'application/vnd.github+json' },
    body: body && JSON.stringify(body)
  });
  if (!r.ok) {
    const why = { 401: 'Token salah atau kedaluwarsa.', 403: 'Token tidak punya izin Contents: Read and write.', 404: 'Repo, branch, atau file tidak ditemukan. Cek nama repo dan izin token.', 422: 'Repo berubah saat menyimpan. Coba lagi.' }[r.status];
    throw new Error(why || 'GitHub menolak permintaan (' + r.status + ').');
  }
  return r.json();
}
const decode = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), c => c.charCodeAt(0)));
const allPhotos = d => [d.site.heroImage, ...d.gallery, ...d.activities.flatMap(a => [a.cover, ...a.photos])].filter(Boolean);
const change = () => { dirty = true; };
addEventListener('beforeunload', e => { if (dirty) e.preventDefault(); });

function login(message) {
  const saved = JSON.parse(sessionStorage.getItem('mapala') || '{}');
  const repo = el('input', { required: true, placeholder: 'username/nama-repo', value: saved.repo || localStorage.getItem('mapala-repo') || '' });
  const branch = el('input', { required: true, value: saved.branch || 'main' });
  const token = el('input', { required: true, type: 'password', autocomplete: 'off', value: saved.token || '' });
  const btn = el('button', { class: 'b main' }, 'Masuk');
  root.replaceChildren(el('h1', {}, 'Admin'), el('form', {
    class: 'box', onsubmit: async e => {
      e.preventDefault(); btn.disabled = true;
      cfg = { repo: repo.value.trim().replace(/^https:\/\/github\.com\//, '').replace(/\/$/, ''), branch: branch.value.trim(), token: token.value.trim() };
      try {
        await load();
        sessionStorage.setItem('mapala', JSON.stringify(cfg)); localStorage.setItem('mapala-repo', cfg.repo);
        render();
      } catch (err) { login(err.message); }
    }
  }, el('label', {}, 'Repository GitHub', repo), el('label', {}, 'Branch', branch), el('label', {}, 'Token GitHub', token),
    el('p', { class: 'note' }, 'Token hanya disimpan sampai tab ditutup. Jangan bagikan ke orang lain.'),
    el('div', { class: 'row' }, btn), message && el('p', { class: 'err' }, message)));
}

async function load() {
  const f = await gh(`contents/${FILE}?ref=${encodeURIComponent(cfg.branch)}`);
  loadedSha = f.sha; data = JSON.parse(decode(f.content)); oldPhotos = allPhotos(data); pending.clear(); dirty = false;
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
const preview = p => pending.get(p) || '../' + p;

function field(obj, key, label, long) {
  const input = el(long ? 'textarea' : 'input', { oninput: () => { obj[key] = input.value; change(); } });
  input.value = obj[key] || '';
  return el('label', {}, label, input);
}

function picker(text, multiple, done) {
  const input = el('input', {
    type: 'file', accept: 'image/*', multiple, onchange: async () => {
      const paths = [];
      for (const f of input.files) {
        try { paths.push(await shrink(f)); } catch { alert(`"${f.name}" tidak bisa dibaca. Pakai JPG, PNG, atau WebP.`); }
      }
      if (paths.length) { done(paths); change(); render(); }
    }
  });
  return el('label', {}, text, input);
}

function single(obj, key, label) {
  return el('div', {}, picker(label, false, ([p]) => { obj[key] = p; }),
    obj[key] && el('div', { class: 'thumbs' }, el('div', {}, el('img', { src: preview(obj[key]), alt: label }),
      el('button', { type: 'button', class: 'b del', onclick: () => { obj[key] = ''; change(); render(); } }, 'Hapus'))));
}

function many(list, label) {
  return el('div', {}, picker(label, true, paths => list.push(...paths)),
    el('div', { class: 'thumbs' }, list.map((p, i) => el('div', {}, el('img', { src: preview(p), alt: 'Foto ' + (i + 1) }),
      el('button', { type: 'button', class: 'b del', onclick: () => { list.splice(i, 1); change(); render(); } }, 'Hapus')))));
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
    box(a.name, field(a, 'name', 'Nama kegiatan'), field(a, 'intro', 'Penjelasan singkat', true), single(a, 'cover', 'Gambar besar'), many(a.photos, 'Foto dokumentasi')),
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
    el('div', { class: 'row' }, el('a', { class: 'b', href: '../index.html', target: '_blank' }, 'Lihat website'),
      el('button', { type: 'button', class: 'b', onclick: () => { if (!dirty || confirm('Perubahan belum disimpan. Keluar?')) { dirty = false; sessionStorage.removeItem('mapala'); login(); } } }, 'Keluar')),
    el('div', { class: 'tabs' }, tabs.map(([id, name]) => el('button', { type: 'button', 'aria-pressed': String(id === tab), onclick: () => { tab = id; render(); } }, name))),
    ...panel(), el('div', { class: 'save' }, status, save));
  scrollTo({ top: y, behavior: 'instant' });
}

async function publish(btn, status) {
  btn.disabled = true; status.textContent = 'Menyimpan…';
  try {
    const head = (await gh(`git/ref/heads/${cfg.branch}`)).object.sha;
    const now = await gh(`contents/${FILE}?ref=${head}`);
    if (now.sha !== loadedSha) throw new Error('Isi website sudah diubah dari tempat lain. Muat ulang halaman, lalu ulangi.');
    const base = (await gh(`git/commits/${head}`)).tree.sha;
    const used = new Set(allPhotos(data));
    const json = JSON.stringify(data, null, 2) + '\n';
    const tree = [{ path: FILE, mode: '100644', type: 'blob', content: json }];
    for (const [path, url] of pending) {
      if (!used.has(path)) continue;
      const blob = await gh('git/blobs', 'POST', { content: url.split(',')[1], encoding: 'base64' });
      tree.push({ path, mode: '100644', type: 'blob', sha: blob.sha });
    }
    for (const path of new Set(oldPhotos)) // hapus file foto yang tidak dipakai lagi
      if (path.startsWith('assets/uploads/') && !used.has(path)) tree.push({ path, mode: '100644', type: 'blob', sha: null });
    const t = await gh('git/trees', 'POST', { base_tree: base, tree });
    const c = await gh('git/commits', 'POST', { message: 'Update konten dari admin', tree: t.sha, parents: [head] });
    await gh(`git/refs/heads/${cfg.branch}`, 'PATCH', { sha: c.sha });
    loadedSha = (await gh(`contents/${FILE}?ref=${c.sha}`)).sha;
    oldPhotos = [...used]; dirty = false;
    status.textContent = 'Tersimpan. Website diperbarui setelah Vercel selesai deploy.';
  } catch (err) { status.textContent = err.message; }
  btn.disabled = false;
}

const saved = JSON.parse(sessionStorage.getItem('mapala') || 'null');
if (saved) { cfg = saved; load().then(render, e => login(e.message)); } else login();
