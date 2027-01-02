export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ pesan: 'Metode salah.' });

  const { id, token } = req.body || {};
  const { SUPABASE_URL, SUPABASE_SECRET_KEY: kunci, REKAP_TOKEN } = process.env;
  if (!REKAP_TOKEN || token !== REKAP_TOKEN) return res.status(401).json({ pesan: 'Token salah.' });
  if (!/^\d+$/.test(String(id))) return res.status(400).json({ pesan: 'ID rapat tidak valid.' });

  const headers = { apikey: kunci };
  if (kunci.startsWith('eyJ')) headers.Authorization = 'Bearer ' + kunci;

  for (const alamat of ['presensi?rapat_id=eq.', 'rapat_qr?rapat_id=eq.', 'rapat?id=eq.']) {
    const r = await fetch(SUPABASE_URL + '/rest/v1/' + alamat + id, { method: 'DELETE', headers });
    if (!r.ok) return res.status(500).json({ pesan: await r.text() });
  }
  res.status(200).json({ pesan: 'Rapat dihapus.' });
}
