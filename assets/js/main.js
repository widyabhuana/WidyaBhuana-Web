// Menampilkan isi website dari data/content.json
const app = document.getElementById('app');
const safeUrl = u => /^https:\/\//i.test(u || '') ? u : null;

// Kotak gambar: menampilkan foto, atau ilustrasi kosong jika belum diisi
function frame(src, label, cls, id) {
  if (src) return el('figure', { class: 'frame ' + cls }, el('img', { src, alt: label, loading: 'lazy', decoding: 'async' }));
  return el('figure', { class: 'frame empty ' + cls, role: 'img', 'aria-label': 'Foto ' + label + ' belum tersedia' }, icon(id), el('span', {}, 'Foto belum tersedia'));
}

// Penampil foto dengan tombol sebelum/sesudah
function lightbox(list) {
  let i = 0;
  const img = el('img', { alt: '' }), count = el('span');
  const show = n => { i = (n + list.length) % list.length; img.src = list[i]; count.textContent = `${i + 1} / ${list.length}`; };
  const d = el('dialog', { class: 'viewer' }, img, el('div', { class: 'bar' },
    el('button', { type: 'button', 'aria-label': 'Sebelumnya', onclick: () => show(i - 1) }, '←'), count,
    el('button', { type: 'button', 'aria-label': 'Berikutnya', onclick: () => show(i + 1) }, '→'),
    el('button', { type: 'button', onclick: () => d.close() }, 'Tutup')));
  d.onkeydown = e => { if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); };
  d.onclick = e => { if (e.target === d) d.close(); };
  d.onclose = () => d.remove();
  return n => { document.body.append(d); show(n); d.showModal(); };
}

function photoGrid(list, label) {
  const open = lightbox(list);
  return el('div', { class: 'photos' }, list.map((src, n) =>
    el('button', { type: 'button', class: 'reveal', onclick: () => open(n) }, el('img', { src, alt: `${label} ${n + 1}`, loading: 'lazy', decoding: 'async' }))));
}

const emptyGrid = id => el('div', { class: 'photos' }, [1, 2, 3, 4].map(() => frame('', 'dokumentasi', 'square', id)));

function home({ site: s, activities }) {
  const wa = 'https://wa.me/' + String(s.whatsapp).replace(/\D/g, '');
  return [
    el('section', { class: 'hero' }, el('div', { class: 'wrap hero-in' },
      el('div', {}, el('p', { class: 'tag' }, 'IDB Bali · Sejak 2015'),
        el('h1', {}, s.title1, el('br'), el('em', {}, s.title2)), el('p', { class: 'lead' }, s.subtitle),
        el('div', { class: 'actions' }, el('a', { class: 'btn', href: '#gabung' }, 'Bergabung'), el('a', { class: 'btn ghost', href: '#kegiatan' }, 'Lihat kegiatan'))),
      s.heroImage ? frame(s.heroImage, 'utama', 'hero-photo') : el('img', { class: 'hero-logo', src: 'assets/img/logo.webp', alt: 'Logo Mapala Widya Bhuana', width: 400, height: 400 }))),
    el('section', { class: 'wrap about reveal' }, el('h2', {}, s.aboutTitle), el('p', {}, s.about)),
    el('section', { class: 'soft', id: 'kegiatan' }, el('div', { class: 'wrap' },
      el('h2', {}, 'Kegiatan'), el('p', { class: 'sub' }, 'Pilih bidang untuk melihat penjelasan dan dokumentasi.'),
      el('div', { class: 'cards' }, activities.map((a, n) => el('a', { class: 'card reveal', href: 'kegiatan.html?id=' + encodeURIComponent(a.id) },
        frame(a.cover, a.name, 'card-photo', a.id),
        el('div', { class: 'card-body' }, el('small', {}, String(n + 1).padStart(2, '0')), el('h3', {}, a.name), el('p', {}, a.items.map(x => x.name).join(' · ')), el('span', { class: 'go' }, 'Buka →'))))))),
    el('section', { class: 'wrap', id: 'gabung' }, el('div', { class: 'cta reveal' }, el('h2', {}, s.ctaTitle), el('p', {}, s.ctaText),
      el('a', { class: 'btn', href: wa, target: '_blank', rel: 'noopener' }, 'Hubungi via WhatsApp')))
  ];
}

function activity({ activities }) {
  const id = new URLSearchParams(location.search).get('id');
  const a = activities.find(x => x.id === id) || activities[0];
  document.title = a.name + ' | Mapala Widya Bhuana';
  return el('div', { class: 'wrap page' },
    el('div', { class: 'tabs' }, activities.map(x => el('a', { href: 'kegiatan.html?id=' + encodeURIComponent(x.id), 'aria-current': x === a ? 'page' : false }, icon(x.id), x.name))),
    el('div', { class: 'split' },
      frame(a.cover, a.name, 'cover', a.id),
      el('div', {}, el('h1', {}, a.name), el('p', { class: 'lead' }, a.intro),
        el('div', { class: 'acc' }, a.items.map((it, n) => el('details', { name: 'sub', open: n === 0 }, el('summary', {}, it.name), el('p', {}, it.desc)))))),
    el('h2', {}, 'Dokumentasi'),
    a.photos.length ? photoGrid(a.photos, 'Dokumentasi ' + a.name) : emptyGrid(a.id));
}

function gallery({ activities, gallery }) {
  const groups = [...activities.map(a => ({ name: a.name, photos: a.photos })), { name: 'Lainnya', photos: gallery }].filter(g => g.photos.length);
  const out = el('div');
  const chips = el('div', { class: 'tabs' });
  const pick = name => {
    const list = groups.filter(g => !name || g.name === name).flatMap(g => g.photos);
    out.replaceChildren(list.length ? photoGrid(list, 'Foto kegiatan') : emptyGrid('petualangan'));
    reveal();
    [...chips.children].forEach(c => c.setAttribute('aria-pressed', c.dataset.name === name));
  };
  if (groups.length) chips.append(...['', ...groups.map(g => g.name)].map(n => el('button', { type: 'button', 'data-name': n, onclick: () => pick(n) }, n || 'Semua')));
  queueMicrotask(() => pick(''));
  return el('div', { class: 'wrap page' }, el('h1', {}, 'Galeri'), el('p', { class: 'lead' }, 'Dokumentasi kegiatan kami.'), chips, out);
}

// Animasi muncul saat digulir
const seen = new IntersectionObserver(list => list.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); seen.unobserve(x.target); } }), { threshold: .08 });
const reveal = () => document.querySelectorAll('.reveal:not(.in)').forEach(n => seen.observe(n));

fetch('data/content.json', { cache: 'no-cache' })
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(data => {
    const page = { home, activity, gallery }[document.body.dataset.page];
    app.replaceChildren(...[page(data)].flat());
    const s = data.site;
    document.getElementById('foot').replaceChildren(el('span', {}, 'Salam Lestari. MAPALA Widya Bhuana'), el('span', {},
      safeUrl(s.instagram) && el('a', { href: s.instagram, target: '_blank', rel: 'noopener' }, 'Instagram'),
      el('a', { href: 'mailto:' + s.email }, 'Email'),
      safeUrl(s.campus) && el('a', { href: s.campus, target: '_blank', rel: 'noopener' }, 'IDB Bali')));
    reveal();
    if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
  })
  .catch(() => app.replaceChildren(el('p', { class: 'wrap loading' }, 'Isi halaman gagal dimuat. Coba muat ulang.')));
