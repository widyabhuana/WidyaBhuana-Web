export default async function handler(req, res) {
  const { token, id } = req.body || {};
  if (req.method !== 'POST' || !process.env.REKAP_TOKEN || token !== process.env.REKAP_TOKEN)
    return res.status(401).json({ pesan: 'Tidak diizinkan.' });
  if (!/^\d+$/.test(String(id))) return res.status(400).json({ pesan: 'ID rapat salah.' });

  const r = await fetch(process.env.SUPABASE_URL + '/rest/v1/rapat?id=eq.' + id, {
    method: 'DELETE',
    headers: { apikey: process.env.SUPABASE_SECRET_KEY }
  });
  if (!r.ok) return res.status(500).json({ pesan: 'Gagal menghapus.' });
  res.status(200).json({ pesan: 'Terhapus.' });
}
