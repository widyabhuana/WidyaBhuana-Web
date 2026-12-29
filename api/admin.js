// Server admin. Password dan token disimpan di Environment Variables Vercel, bukan di file.
const crypto = require('crypto');
const FILE = 'data/content.json';
const UPLOAD = /^assets\/uploads\/[\w-]+\.(webp|jpg)$/;
const env = process.env;

const hash = v => crypto.createHash('sha256').update(String(v)).digest();
const same = (a, b) => crypto.timingSafeEqual(hash(a), hash(b));
const sign = exp => crypto.createHmac('sha256', hash(env.ADMIN_PASS + env.GITHUB_TOKEN)).update(String(exp)).digest('hex');
const fail = (status, message) => Object.assign(new Error(message), { status });

async function gh(path, method = 'GET', body) {
  const repo = env.GITHUB_REPO || `${env.VERCEL_GIT_REPO_OWNER}/${env.VERCEL_GIT_REPO_SLUG}`;
  const r = await fetch(`https://api.github.com/repos/${repo}/${path}`, {
    method,
    headers: { Authorization: 'Bearer ' + env.GITHUB_TOKEN, Accept: 'application/vnd.github+json', 'User-Agent': 'mapala-admin' },
    body: body && JSON.stringify(body)
  });
  if (!r.ok) throw fail(502, { 401: 'GITHUB_TOKEN salah atau kedaluwarsa.', 403: 'GITHUB_TOKEN belum punya izin Contents: Read and write.', 404: 'Repo tidak ditemukan. Cek izin token.', 422: 'Repo berubah saat menyimpan. Coba lagi.' }[r.status] || 'GitHub error ' + r.status);
  return r.json();
}
const branch = () => env.GITHUB_BRANCH || env.VERCEL_GIT_COMMIT_REF || 'main';
const read = async ref => {
  const f = await gh(`contents/${FILE}?ref=${encodeURIComponent(ref)}`);
  return { sha: f.sha, content: JSON.parse(Buffer.from(f.content, 'base64').toString('utf8')) };
};
const photos = d => [d.site.heroImage, ...d.gallery, ...d.activities.flatMap(a => [a.cover, ...a.photos])].filter(Boolean);
const valid = d => d && d.site && Array.isArray(d.gallery) && Array.isArray(d.activities) &&
  d.activities.every(a => a.id && Array.isArray(a.photos) && Array.isArray(a.items));

async function publish({ content, sha, files }) {
  if (!valid(content) || !Array.isArray(files)) throw fail(400, 'Data tidak lengkap.');
  const head = (await gh(`git/ref/heads/${branch()}`)).object.sha;
  const old = await read(head);
  if (old.sha !== sha) throw fail(409, 'Isi website sudah diubah dari tempat lain. Muat ulang halaman admin.');
  const base = (await gh(`git/commits/${head}`)).tree.sha;
  const used = new Set(photos(content));
  const tree = [{ path: FILE, mode: '100644', type: 'blob', content: JSON.stringify(content, null, 2) + '\n' }];
  for (const f of files) {
    if (!UPLOAD.test(f.path) || !/^[\w]+$/.test(f.sha)) throw fail(400, 'File tidak valid.');
    if (used.has(f.path)) tree.push({ path: f.path, mode: '100644', type: 'blob', sha: f.sha });
  }
  for (const p of new Set(photos(old.content))) // hapus foto yang tidak dipakai lagi
    if (UPLOAD.test(p) && !used.has(p)) tree.push({ path: p, mode: '100644', type: 'blob', sha: null });
  const t = await gh('git/trees', 'POST', { base_tree: base, tree });
  const c = await gh('git/commits', 'POST', { message: 'Update konten dari admin', tree: t.sha, parents: [head] });
  await gh(`git/refs/heads/${branch()}`, 'PATCH', { sha: c.sha });
  return { sha: (await read(c.sha)).sha };
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method !== 'POST') throw fail(405, 'Metode tidak didukung.');
    if (!env.ADMIN_USER || !env.ADMIN_PASS || !env.GITHUB_TOKEN) throw fail(500, 'Isi ADMIN_USER, ADMIN_PASS, dan GITHUB_TOKEN di Vercel, lalu Redeploy.');
    const body = req.body || {};
    if (body.action === 'login') {
      const ok = same(body.user, env.ADMIN_USER) & same(body.pass, env.ADMIN_PASS);
      if (!ok) { await new Promise(r => setTimeout(r, 1500)); throw fail(401, 'Username atau password salah.'); }
      const exp = Date.now() + 8 * 3600e3;
      return res.status(200).json({ token: exp + '.' + sign(exp) });
    }
    const [exp, mac] = String(req.headers.authorization || '').replace('Bearer ', '').split('.');
    if (!(Number(exp) > Date.now() && mac && same(mac, sign(exp)))) throw fail(401, 'Sesi habis. Silakan masuk lagi.');
    if (body.action === 'load') return res.status(200).json(await read(branch()));
    if (body.action === 'blob') return res.status(200).json({ sha: (await gh('git/blobs', 'POST', { content: body.data, encoding: 'base64' })).sha });
    if (body.action === 'publish') return res.status(200).json(await publish(body));
    throw fail(400, 'Aksi tidak dikenal.');
  } catch (e) {
    res.status(e.status || 500).json({ error: e.status ? e.message : 'Terjadi kesalahan di server.' });
  }
};
