# Mapala Widya Bhuana

## Alamat halaman

`/`, `/galeri`, `/petualangan`, `/olahraga-alam`, `/konservasi`, `/sosial`, `/pendidikan`, `/organisasi`, `/admin`

## Pasang

1. Upload semua isi folder ini ke halaman utama repo GitHub.
2. Buat token: https://github.com/settings/personal-access-tokens/new
   Pilih **Only select repositories** (repo website ini), izin **Contents: Read and write**.
3. Di Vercel: **Settings > Environment Variables**, tambahkan:

   | Nama | Isi |
   |---|---|
   | ADMIN_USER | username admin |
   | ADMIN_PASS | password admin (pakai yang panjang) |
   | GITHUB_TOKEN | token dari langkah 2 |

4. **Redeploy**, lalu buka `/admin`.

## Domain

Ganti di Vercel: **Settings > Domains**. Sitemap otomatis mengikuti.

## Penting

- Jangan menulis password atau token di file repo.
- Setelah memakai admin, jangan timpa `data/content.json` dan `assets/uploads` dengan zip lama.
- Gambar gunung adalah ilustrasi, bukan peta topografi asli.
