# Mapala Widya Bhuana

## Struktur

    index.html, kegiatan.html, galeri.html   halaman website
    admin/                                   halaman admin
    data/content.json                        semua teks dan daftar foto
    assets/css, assets/js, assets/img        tampilan, skrip, logo
    assets/uploads/                          foto dari admin

## Pasang

Upload semua isi folder ini ke halaman utama repo GitHub. Vercel deploy otomatis.

## Membuat token untuk admin (sekali saja)

1. Buka https://github.com/settings/personal-access-tokens/new
2. Repository access: **Only select repositories**, pilih repo website ini.
3. Permissions: tambahkan **Contents** dengan akses **Read and write**.
4. Generate, lalu salin token.

## Memakai admin

Buka `https://DOMAIN/admin/`, isi `username/nama-repo` dan token, ubah isi, lalu **Publikasikan**.

## Penting

- Setelah memakai admin, jangan upload ulang `data/content.json` dan folder `assets/uploads` dari zip lama. Isian Anda akan tertimpa.
- Token seperti kata sandi. Jangan disimpan di repo atau dibagikan.
- Membuka file langsung dari komputer (klik dua kali) tidak menampilkan isi. Gunakan lewat Vercel.
