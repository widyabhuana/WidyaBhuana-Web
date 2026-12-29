# Mapala Widya Bhuana

Website Unit Kegiatan Mahasiswa pecinta alam IDB Bali.

## Struktur

    public/index.html   halaman website
    build.js            pembuat sitemap.xml dan robots.txt
    vercel.json         pengaturan deploy Vercel
    .gitignore

## Upload ke GitHub

1. Buat repository baru di https://github.com/new, misalnya `mapala-widya-bhuana`.
2. Ekstrak file zip.
3. Di halaman repository, pilih **uploading an existing file**.
4. Seret semua isi folder (termasuk folder `public`), lalu klik **Commit changes**.

`.gitignore` adalah file tersembunyi. Jika tidak ikut terupload, website tetap berjalan.

## Deploy ke Vercel

1. Masuk ke https://vercel.com dengan akun GitHub.
2. Klik **Add New > Project**, lalu impor repository tadi.
3. Biarkan pengaturan bawaan, lalu klik **Deploy**.

## Cek sitemap

Buka `https://DOMAIN-KAMU/sitemap.xml`.

Jika domain di sitemap salah, tambahkan Environment Variable `SITE_URL`
(contoh: `mapala.example.com`) di Vercel, lalu Redeploy.

Agar muncul di Google, daftarkan sitemap di https://search.google.com/search-console.
