// sitemap.xml dan robots.txt otomatis mengikuti domain produksi Vercel
module.exports = (req, res) => {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || req.headers.host;
  const base = 'https://' + host;
  if (req.query.robots) {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    return res.status(200).send(`User-agent: *\nDisallow: /admin\n\nSitemap: ${base}/sitemap.xml\n`);
  }
  const pages = ['', 'galeri', 'petualangan', 'olahraga-alam', 'konservasi', 'sosial', 'pendidikan', 'organisasi'];
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.status(200).send('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    pages.map(p => `  <url><loc>${base}/${p}</loc></url>\n`).join('') + '</urlset>\n');
};
