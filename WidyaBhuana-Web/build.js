// Membuat sitemap.xml dan robots.txt sesuai domain Vercel saat deploy.
const fs = require('fs');

// SITE_URL (opsional) diisi manual di Vercel; jika kosong, pakai domain produksi Vercel.
const host = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || 'localhost:3000';
const url = 'https://' + host.replace(/^https?:\/\//, '').replace(/\/+$/, '') + '/';

fs.writeFileSync('public/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${url}</loc>
    <lastmod>${new Date().toISOString().slice(0, 10)}</lastmod>
  </url>
</urlset>
`);

fs.writeFileSync('public/robots.txt', `User-agent: *
Allow: /

Sitemap: ${url}sitemap.xml
`);

console.log('Sitemap dibuat untuk ' + url);
