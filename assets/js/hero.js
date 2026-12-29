// Garis topografi di hero, berpusat di logo
(() => {
  const root = document.getElementById('app');
  const NS = 'http://www.w3.org/2000/svg';

  function pasang() {
    const hero = root.querySelector('.hero');
    const logo = hero && hero.querySelector('.hero-logo, .hero-photo');
    if (!logo) return false;

    const lapis = ['topo', 'topo nyala'].map(cls => {
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('class', cls);
      svg.setAttribute('aria-hidden', 'true');
      svg.append(document.createElementNS(NS, 'path'));
      return svg;
    });
    hero.prepend(...lapis);

    function gambar() {
      const h = hero.getBoundingClientRect(), t = logo.getBoundingClientRect();
      const cx = t.left - h.left + t.width / 2, cy = t.top - h.top + t.height / 2;
      const max = Math.hypot(Math.max(cx, h.width - cx), Math.max(cy, h.height - cy));
      let d = '';
      for (let i = 0, R = t.width / 2 + 24; R < max * 1.15; i++, R += 28) {
        for (let k = 0; k <= 120; k++) {
          const a = k / 120 * Math.PI * 2;
          const r = R * (1 + .065 * Math.sin(3 * a + i * .18) + .04 * Math.sin(5 * a - i * .12 + 1) + .012 * Math.sin(11 * a + i * .1));
          d += (k ? 'L' : 'M') + (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1);
        }
        d += 'Z';
      }
      lapis.forEach(s => s.firstChild.setAttribute('d', d));
    }

    const ukur = new ResizeObserver(gambar);
    ukur.observe(hero);
    ukur.observe(logo);

    hero.onpointermove = hero.onpointerdown = e => {
      const b = hero.getBoundingClientRect();
      lapis[1].style.setProperty('--x', e.clientX - b.left + 'px');
      lapis[1].style.setProperty('--y', e.clientY - b.top + 'px');
    };
    hero.onpointerleave = () => lapis[1].style.setProperty('--x', '-999px');
    return true;
  }

  const tunggu = new MutationObserver(() => { if (pasang()) tunggu.disconnect(); });
  tunggu.observe(root, { childList: true });
})();
