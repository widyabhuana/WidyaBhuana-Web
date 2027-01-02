// Bagian server (Vercel). Kunci rahasia diambil dari Environment Variables, JANGAN ditulis di file ini.
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const { createClient } = require('@supabase/supabase-js');

const norm = k => String(k || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const surel = k => norm(k).toLowerCase() + '@anggota.widyabhuana.local';
const acak = () => Array.from({ length: 4 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[crypto.randomInt(31)]).join('');
const sandiBaru = kode => norm(kode) + '-' + acak();
const wita = () => new Date(Date.now() + 8 * 36e5);
const daftarBuka = () => process.env.DAFTAR_BUKA === 'ya' || (wita().getUTCMonth() >= 6 && wita().getUTCMonth() <= 9);
const emailSah = e => /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(e);
const salah = (pesan, status = 400) => Object.assign(new Error(pesan), { status, tampil: true });

async function kirim(ke, subjek, isi) {
  const t = nodemailer.createTransport({ service: 'gmail', auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD } });
  await t.sendMail({ from: `"Mapala Widya Bhuana" <${process.env.GMAIL_USER}>`, to: ke, subject: subjek, text: isi });
}

async function buatAkun(db, data, sandi) {
  const { data: u, error } = await db.auth.admin.createUser({ email: surel(data.kode), password: sandi, email_confirm: true });
  if (error) throw salah('Kode ' + data.kode + ' sudah dipakai atau tidak bisa dibuat.');
  const { error: e2 } = await db.from('anggota').insert({ id: u.user.id, ...data });
  if (e2) { await db.auth.admin.deleteUser(u.user.id); throw salah('Data ' + data.kode + ' gagal disimpan (NIM mungkin sudah terdaftar).'); }
  return u.user.id;
}

module.exports = async (req, res) => {
  try {
    if (req.method === 'GET') return res.json({ daftarBuka: daftarBuka() });
    if (req.method !== 'POST') return res.status(405).end();
    const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
    const b = req.body || {};
    const situs = 'https://' + req.headers.host + '/anggota.html';

    if (b.aksi === 'daftar') {
      if (!daftarBuka()) throw salah('Pendaftaran dibuka 1 Juli sampai 31 Oktober.');
      const d = {};
      for (const k of ['nama', 'nim', 'prodi', 'email', 'wa']) d[k] = String(b[k] || '').trim().slice(0, 100);
      d.email = d.email.toLowerCase();
      if (!d.nama || !/^\d{12}$/.test(d.nim) || !emailSah(d.email)) throw salah('Periksa kembali nama, NIM (12 angka), dan email.');
      const { data: ada } = await db.from('anggota').select('id').or(`nim.eq.${d.nim},email.eq."${d.email.replace(/["\\]/g, '')}"`);
      if (ada && ada.length) throw salah('NIM atau email sudah terdaftar.');
      const th = String(wita().getUTCFullYear()).slice(2);
      const { data: ca } = await db.from('anggota').select('kode').like('kode', 'CA %-' + th);
      const n = Math.max(0, ...(ca || []).map(x => parseInt(x.kode.slice(3), 10) || 0)) + 1;
      d.kode = `CA ${String(n).padStart(2, '0')}-01-${th}`;
      d.peran = 'ca';
      d.angkatan = '20' + d.nim.slice(0, 2);
      const sandi = sandiBaru(d.kode);
      const id = await buatAkun(db, d, sandi);
      try {
        await kirim(d.email, 'Akun Calon Anggota Mapala Widya Bhuana',
          `Halo ${d.nama},\n\nPendaftaran Anda berhasil.\n\nKode: ${d.kode}\nKata sandi awal: ${sandi}\n\nMasuk di ${situs} lalu ganti kata sandi Anda.\n`);
      } catch (e) {
        await db.auth.admin.deleteUser(id);
        throw salah('Email gagal dikirim. Coba lagi nanti.', 502);
      }
      return res.json({ pesan: 'Pendaftaran berhasil. Kode dan kata sandi dikirim ke email Anda (cek juga folder spam).' });
    }

    if (b.aksi === 'lupa') {
      const { data: a } = await db.from('anggota').select('*').eq('kode', String(b.kode || '').trim().toUpperCase()).maybeSingle();
      if (a && a.email && a.email.toLowerCase() === String(b.email || '').trim().toLowerCase()) {
        const sandi = sandiBaru(a.kode);
        await kirim(a.email, 'Kata sandi baru Mapala Widya Bhuana', `Halo ${a.nama},\n\nKata sandi baru Anda: ${sandi}\n\nMasuk di ${situs} lalu ganti kata sandi.\n`);
        await db.auth.admin.updateUserById(a.id, { password: sandi });
        await db.from('anggota').update({ wajib_ganti: true }).eq('id', a.id);
      }
      return res.json({ pesan: 'Jika data cocok, kata sandi baru dikirim ke email Anda.' });
    }

    // dipakai Google Spreadsheet (hanya membaca), dilindungi REKAP_TOKEN
    if (b.aksi === 'rekap') {
      const t = process.env.REKAP_TOKEN;
      if (!t || t.length < 20 || b.token !== t) throw salah('Token rekap salah.', 403);
      const semua = async (tabel, kolom, urut) => {
        let hasil = [];
        for (let i = 0; ; i += 1000) {
          let q = db.from(tabel).select(kolom);
          for (const u of urut) q = q.order(u);
          const { data, error } = await q.range(i, i + 999);
          if (error) throw error;
          hasil = hasil.concat(data);
          if (data.length < 1000) return hasil;
        }
      };
      return res.json({
        anggota: await semua('anggota', 'id,kode,nama,peran', ['kode']),
        rapat: await semua('rapat', 'id,nama,mulai', ['mulai', 'id']),
        presensi: await semua('presensi', 'rapat_id,anggota_id,status', ['rapat_id', 'anggota_id'])
      });
    }

    // ----- khusus admin -----
    const token = String(req.headers.authorization || '').replace('Bearer ', '');
    const { data: saya } = await db.auth.getUser(token);
    const { data: adm } = saya && saya.user ? await db.from('anggota').select('peran').eq('id', saya.user.id).maybeSingle() : { data: null };
    if (!adm || adm.peran !== 'admin') throw salah('Khusus admin.', 403);

    if (b.aksi === 'impor') {
      const hasil = [];
      for (const x of (b.daftar || []).slice(0, 10)) {
        const kode = String(x.kode || '').trim().toUpperCase().replace(/\s+/g, ' ');
        const nama = String(x.nama || '').trim();
        const sandi = String(x.sandi || '').trim() || sandiBaru(kode);
        try {
          if (!/^WB \d{2}-\d{2}-\d{2}$/.test(kode) || !nama) throw salah('Format kode harus WB 00-00-00 dan nama wajib diisi.');
          await buatAkun(db, { kode, nama, peran: 'wb' }, sandi);
          hasil.push({ kode, nama, sandi, ket: 'Berhasil' });
        } catch (e) {
          hasil.push({ kode, nama, sandi: '', ket: e.tampil ? e.message : 'Gagal' });
        }
      }
      return res.json({ hasil });
    }

    const { data: a } = await db.from('anggota').select('*').eq('id', b.id).maybeSingle();
    if (!a || a.peran === 'admin') throw salah('Data tidak ditemukan.');

    if (b.aksi === 'lantik') {
      const kode = String(b.kode || '').trim().toUpperCase().replace(/\s+/g, ' ');
      if (a.peran !== 'ca' || !/^WB \d{2}-\d{2}-\d{2}$/.test(kode)) throw salah('Format nomor anggota: WB 00-00-00');
      const { error } = await db.auth.admin.updateUserById(a.id, { email: surel(kode), email_confirm: true });
      if (error) throw salah('Nomor anggota sudah dipakai.');
      await db.from('anggota').update({ kode, peran: 'wb' }).eq('id', a.id);
      return res.json({ pesan: `${a.nama} dilantik. Login berikutnya memakai ${kode}.` });
    }
    if (b.aksi === 'reset') {
      const sandi = sandiBaru(a.kode);
      await db.auth.admin.updateUserById(a.id, { password: sandi });
      await db.from('anggota').update({ wajib_ganti: true }).eq('id', a.id);
      return res.json({ pesan: `Kata sandi baru ${a.nama}: ${sandi}` });
    }
    if (b.aksi === 'hapus') {
      await db.auth.admin.deleteUser(a.id);
      return res.json({ pesan: 'Akun dihapus.' });
    }
    throw salah('Permintaan tidak dikenal.');
  } catch (e) {
    if (!e.tampil) console.error(e);
    return res.status(e.status || 500).json({ pesan: e.tampil ? e.message : 'Terjadi gangguan pada server.' });
  }
};
