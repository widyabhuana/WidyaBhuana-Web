export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ pesan: 'Metode salah.' });
  const { token, id, data = {}, diubah = [], sandi, hapus } = req.body || {};
  const { SUPABASE_URL: URL_SB, SUPABASE_SECRET_KEY: kunci, SINKRON_TOKEN } = process.env;
  if (!SINKRON_TOKEN || token !== SINKRON_TOKEN) return res.status(401).json({ pesan: 'Token salah.' });

  const headers = { apikey: kunci, 'Content-Type': 'application/json' };
  if (kunci.startsWith('eyJ')) headers.Authorization = 'Bearer ' + kunci;
  const panggil = async (alamat, method = 'GET', body) => {
    const r = await fetch(URL_SB + alamat, { method, headers, body: body && JSON.stringify(body) });
    const t = await r.text();
    if (!r.ok) throw new Error(t.slice(0, 200));
    return t ? JSON.parse(t) : null;
  };
  const norm = k => String(k || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const surel = k => norm(k).toLowerCase() + '@anggota.widyabhuana.local';
  const kolom = ['kode', 'nama', 'nim', 'prodi', 'angkatan', 'email', 'wa', 'darah', 'darurat'];

  try {
    const semua = await panggil('/rest/v1/anggota?select=id,kode,peran&limit=1000');
    const lama = semua.find(a => a.id === id) || semua.find(a => norm(a.kode) === norm(data.kode));
    if (lama && lama.peran === 'admin') throw new Error('Akun admin tidak boleh diubah dari sini.');

    if (hapus) {
      if (!lama) throw new Error('Akun tidak ditemukan.');
      await panggil('/rest/v1/presensi?anggota_id=eq.' + lama.id, 'DELETE');
      await panggil('/rest/v1/cek?anggota_id=eq.' + lama.id, 'DELETE');
      await panggil('/rest/v1/anggota?id=eq.' + lama.id, 'DELETE');
      await panggil('/auth/v1/admin/users/' + lama.id, 'DELETE');
      return res.status(200).json({ id: '', pesan: 'Akun dihapus' });
    }

    if (sandi && String(sandi).length < 8) throw new Error('Sandi minimal 8 karakter.');

    if (!lama) {
      if (!norm(data.kode) || !data.nama) throw new Error('No Anggota dan Nama wajib diisi.');
      if (!sandi) throw new Error('Isi kolom Sandi untuk membuat akun.');
      const u = await panggil('/auth/v1/admin/users', 'POST', { email: surel(data.kode), password: String(sandi), email_confirm: true });
      const baru = { id: u.id, peran: 'anggota', wajib_ganti: true };
      kolom.forEach(k => { if (data[k]) baru[k] = data[k]; });
      try {
        await panggil('/rest/v1/anggota', 'POST', baru);
      } catch (e) {
        await panggil('/auth/v1/admin/users/' + u.id, 'DELETE');
        throw e;
      }
      return res.status(200).json({ id: u.id, pesan: 'Akun dibuat', sandiDipakai: true });
    }

    const ubah = {};
    kolom.forEach(k => { if (diubah.includes(k) && data[k]) ubah[k] = data[k]; });
    const akun = {};
    if (ubah.kode) akun.email = surel(ubah.kode);
    if (sandi && diubah.includes('sandi')) {
      akun.password = String(sandi);
      ubah.wajib_ganti = true;
    }
    if (Object.keys(akun).length) await panggil('/auth/v1/admin/users/' + lama.id, 'PUT', akun);
    if (Object.keys(ubah).length) await panggil('/rest/v1/anggota?id=eq.' + lama.id, 'PATCH', ubah);
    return res.status(200).json({ id: lama.id, pesan: 'Tersimpan', sandiDipakai: !!akun.password });
  } catch (e) {
    return res.status(400).json({ pesan: e.message });
  }
}
