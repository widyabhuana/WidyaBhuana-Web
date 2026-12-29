// Menampilkan isi website dari data/content.json
const app = document.getElementById('app');
const safeUrl = u => /^https:\/\//i.test(u || '') ? u : null;

const src = p => p ? '/' + p.replace(/^\/+/, '') : '';
const PEAKS = {
  petualangan: ['batukaru', 'Batukaru', '2.276'], 'olahraga-alam': ['batur', 'Batur', '1.717'], konservasi: ['abang', 'Abang', '2.151'],
  sosial: ['catur', 'Catur', '2.096'], pendidikan: ['pohen', 'Pohen', '2.063'], organisasi: ['sengayang', 'Sengayang', '2.087']
};
const mountain = ([file, name, h]) => [el('img', { class: 'peak', src: `/assets/img/gunung-${file}.svg`, alt: '' }), el('span', { class: 'spot' }, `Gunung ${name} · ${h} mdpl`)];

// Penampil foto: tombol, panah keyboard, dan geser di HP
function viewer(list, start) {
  let i = 0, x0 = 0;
  const img = el('img', { alt: 'Foto' }), count = el('span');
  const show = n => { i = (n + list.length) % list.length; img.classList.remove('swap'); img.src = src(list[i]); void img.offsetWidth; img.classList.add('swap'); count.textContent = `${i + 1} / ${list.length}`; };
  const d = el('dialog', { class: 'viewer' }, img, el('div', { class: 'bar' },
    el('button', { type: 'button', 'aria-label': 'Sebelumnya', onclick: () => show(i - 1) }, '←'), count,
    el('button', { type: 'button', 'aria-label': 'Berikutnya', onclick: () => show(i + 1) }, '→'),
    el('button', { type: 'button', onclick: () => d.close() }, 'Tutup')));
  d.onkeydown = e => { if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); };
  d.ontouchstart = e => { x0 = e.touches[0].clientX; };
  d.ontouchend = e => { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1)); };
  d.onclick = e => { if (e.target === d) d.close(); };
  d.onclose = () => setTimeout(() => d.remove(), 300);
  document.body.append(d); show(start); d.showModal();
}

// Kotak gambar: foto (bisa diperbesar jika diberi aksi), atau motif kontur jika kosong
function frame(path, label, cls, id, open) {
  if (!path) return el('figure', { class: 'frame empty ' + cls }, icon(id), el('span', {}, 'Foto belum tersedia'));
  const img = el('img', { src: src(path), alt: label, loading: 'lazy', decoding: 'async' });
  return open ? el('button', { type: 'button', class: 'frame ' + cls, onclick: open, 'aria-label': 'Perbesar ' + label }, img, el('span', { class: 'zoom' }, 'Perbesar'))
    : el('figure', { class: 'frame ' + cls }, img);
}

// Daftar foto tanpa batas; ditampilkan bertahap supaya tetap ringan
function photoGrid(list, label, step = 12) {
  const grid = el('div', { class: 'photos' + (list.length > 6 ? ' full' : '') }), more = el('div', { class: 'center' });
  let shown = 0;
  const add = () => {
    list.slice(shown, shown + step).forEach((p, k) => {
      const n = shown + k;
      grid.append(el('button', { type: 'button', class: 'frame reveal', onclick: () => viewer(list, n) }, el('img', { src: src(p), alt: `${label} ${n + 1}`, loading: 'lazy', decoding: 'async' })));
    });
    shown += step; reveal();
    more.replaceChildren(shown < list.length ? el('button', { type: 'button', class: 'btn', onclick: add }, `Tampilkan lebih banyak (${list.length - shown})`) : '');
  };
  queueMicrotask(add);
  return el('div', {}, grid, more);
}

const emptyGrid = id => el('div', { class: 'photos' }, [1, 2, 3, 4].map(() => frame('', 'dokumentasi', '', id)));
const allOf = (activities, gallery) => [...activities.flatMap(a => [a.cover, ...a.photos]), ...gallery].filter(Boolean);

function home({ site: s, activities, gallery }) {
  const wa = 'https://wa.me/' + String(s.whatsapp).replace(/\D/g, '');
  const latest = allOf(activities, gallery).slice(0, 8);
  return [
    el('section', { class: 'hero' }, mountain(['agung', 'Agung', '3.142']), el('div', { class: 'wrap hero-in' },
      el('div', {}, el('h1', {}, s.title1, el('br'), s.title2), el('p', {}, s.subtitle),
        el('div', { class: 'actions' }, el('a', { class: 'btn', href: '#gabung' }, 'Bergabung'), el('a', { class: 'btn line', href: '#kegiatan' }, 'Lihat kegiatan'))),
      s.heroImage ? frame(s.heroImage, 'Foto utama', 'hero-photo', 'petualangan', () => viewer([s.heroImage], 0)) : el('img', { class: 'hero-logo', src: '/assets/img/logo.webp', alt: 'Logo Mapala Widya Bhuana', width: 400, height: 400 }))),
    el('section', { class: 'wrap about reveal' }, el('div', {}, el('h2', {}, s.aboutTitle), el('small', {}, 'IDB Bali · Sejak 2015')), el('p', {}, s.about)),
    el('section', { class: 'wrap sec', id: 'kegiatan' }, el('div', { class: 'sec-head' }, el('h2', {}, 'Kegiatan')),
      el('div', { class: 'cards' }, activities.map(a => el('a', { class: 'card reveal', href: '/' + a.id },
        frame(a.cover, a.name, 'card-photo', a.id), el('h3', {}, a.name), el('p', {}, a.items.map(x => x.name).join(', ')))))),
    el('section', { class: 'wrap sec', id: 'galeri' }, el('div', { class: 'sec-head' }, el('h2', {}, 'Galeri'), el('a', { class: 'more', href: '/galeri' }, 'Buka galeri →')),
      latest.length ? photoGrid(latest, 'Foto kegiatan', 8) : emptyGrid('petualangan')),
    el('section', { class: 'wrap sec', id: 'gabung' }, el('div', { class: 'cta reveal' }, el('h2', {}, s.ctaTitle), el('p', {}, s.ctaText),
      el('a', { class: 'btn', href: wa, target: '_blank', rel: 'noopener' }, 'Hubungi via WhatsApp')))
  ];
}

function activity({ activities }) {
  const want = new URLSearchParams(location.search).get('id') || location.pathname.split('/').pop();
  const a = activities.find(x => x.id === want) || activities[0];
  if (location.protocol !== 'file:' && location.search) history.replaceState(null, '', '/' + a.id);
  document.title = a.name + ' | Mapala Widya Bhuana';
  const all = [a.cover, ...a.photos].filter(Boolean);
  return [
    el('div', { class: 'band' }, mountain(PEAKS[a.id] || PEAKS.petualangan), el('div', { class: 'wrap' }, el('h1', {}, a.name))),
    el('div', { class: 'wrap page' },
      el('div', { class: 'tabs' }, activities.map(x => el('a', { href: '/' + x.id, 'aria-current': x === a ? 'page' : false }, icon(x.id), x.name))),
      el('div', { class: 'split' },
        frame(a.cover, a.name, 'cover', a.id, () => viewer(all, 0)),
        el('div', {}, el('h2', {}, 'Tentang kegiatan'), el('p', { class: 'lead' }, a.intro),
          el('div', { class: 'acc' }, a.items.map((it, n) => el('details', { name: 'sub', open: n === 0 }, el('summary', {}, it.name), el('p', {}, it.desc)))))),
      el('div', { class: 'sec-head' }, el('h2', {}, 'Dokumentasi')),
      a.photos.length ? photoGrid(a.photos, 'Dokumentasi ' + a.name) : emptyGrid(a.id))
  ];
}

function gallery({ activities, gallery }) {
  const groups = [...activities.map(a => ({ name: a.name, photos: [a.cover, ...a.photos].filter(Boolean) })), { name: 'Lainnya', photos: gallery }].filter(g => g.photos.length);
  const out = el('div'), chips = el('div', { class: 'tabs' });
  const pick = name => {
    const list = groups.filter(g => !name || g.name === name).flatMap(g => g.photos);
    out.replaceChildren(list.length ? photoGrid(list, 'Foto kegiatan', 24) : emptyGrid('petualangan'));
    [...chips.children].forEach(c => c.setAttribute('aria-pressed', c.dataset.name === name));
  };
  chips.append(...['', ...groups.map(g => g.name)].map(n => el('button', { type: 'button', 'data-name': n, onclick: () => document.startViewTransition ? document.startViewTransition(() => pick(n)) : pick(n) }, n || 'Semua')));
  pick('');
  return [el('div', { class: 'band' }, mountain(['batur', 'Batur', '1.717']), el('div', { class: 'wrap' }, el('h1', {}, 'Galeri'))), el('div', { class: 'wrap page' }, chips, out)];
}

// Animasi muncul saat digulir
var seen = new IntersectionObserver(list => list.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); seen.unobserve(x.target); } }), { threshold: .08 });
function reveal() { requestAnimationFrame(() => document.querySelectorAll('.reveal:not(.in)').forEach((n, i) => { n.style.transitionDelay = (i % 4) * 70 + 'ms'; seen.observe(n); })); }

fetch('/data/content.json', { cache: 'no-cache' })
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(data => {
    const page = { home, activity, gallery }[document.body.dataset.page];
    app.replaceChildren(...[page(data)].flat());
    const s = data.site;
    document.getElementById('foot').replaceChildren(el('div', { class: 'wrap' }, el('span', {}, 'Salam Lestari. Mapala Widya Bhuana'), el('span', {},
      safeUrl(s.instagram) && el('a', { href: s.instagram, target: '_blank', rel: 'noopener' }, 'Instagram'),
      el('a', { href: 'mailto:' + s.email }, 'Email'),
      safeUrl(s.campus) && el('a', { href: s.campus, target: '_blank', rel: 'noopener' }, 'IDB Bali'))));
    reveal();
    document.querySelector('.links a[href="/galeri"]').toggleAttribute('aria-current', document.body.dataset.page === 'gallery');
    if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
  })
  .catch(() => app.replaceChildren(el('p', { class: 'wrap page' }, 'Isi halaman gagal dimuat. Coba muat ulang.')));
