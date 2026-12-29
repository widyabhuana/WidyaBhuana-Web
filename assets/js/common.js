// Fungsi bersama untuk website dan admin
const ICONS = {
  'petualangan': 'M2 20L9 7l4 7 3-4 6 10zM9 7V2l4 1.5L9 5',
  'olahraga-alam': 'M2 7q2.500-3 5 0t5 0 5 0 5 0M2 13q2.500-3 5 0t5 0 5 0 5 0M2 19q2.500-3 5 0t5 0 5 0 5 0',
  'konservasi': 'M5 19C3 10 9 4 20 4c0 11-6 17-15 15zM4 21L14 10',
  'sosial': 'M12 20s-9-5-9-11.500A4.500 4.500 0 0 1 12 6a4.500 4.500 0 0 1 9 2.500C21 15 12 20 12 20z',
  'pendidikan': 'M12 6C9 4 6 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1zM12 6v14',
  'organisasi': 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21v-1a7 7 0 0 1 14 0v1M16 3.500a4 4 0 0 1 0 7.500M18 13.500a7 7 0 0 1 4 6.500v1'
};

// Membuat elemen. Teks selalu dimasukkan sebagai teks biasa (aman dari injeksi HTML).
function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith('on')) n[k] = v;
    else if (v !== false && v != null) n.setAttribute(k, v);
  }
  n.append(...kids.flat().filter(x => x != null && x !== false));
  return n;
}

function icon(id) {
  const ns = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(ns, 'svg'), p = document.createElementNS(ns, 'path');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'icon'); s.setAttribute('aria-hidden', 'true');
  p.setAttribute('d', ICONS[id] || ICONS.petualangan); s.append(p);
  return s;
}
