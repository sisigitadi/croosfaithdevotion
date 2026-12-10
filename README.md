# croosfaithdevotion

## Status proyek

Produksi diaktifkan atas instruksi pemilik pada 10 Desember 2026. Storefront dirender langsung pada https://croosfaithdevotion.com tanpa pengalihan ke Apps Script. Katalog, keranjang, login admin, dan checkout menggunakan Google Sheets melalui backend Apps Script.

## Runtime

- `index.html` dan `storefront.html` memakai source yang sama. GitHub Pages menyajikan `index.html`; Apps Script menyajikan `storefront.html`.
- Domain mengirim permintaan melalui iframe koneksi `bridge.html`, tanpa navigasi halaman utama. Koneksi hanya menerima pesan dari domain resmi, mencocokkan channel acak, dan memanggil daftar operasi server yang diizinkan.
- Operasi admin membawa session token dan tetap memerlukan otorisasi server. PIN, kunci API, dan folder Drive tidak masuk respons konfigurasi publik.
- `CROOSFAITH_CLIENT_TEST_MODE=false` membuka pembuatan pesanan. Order yang berhasil disimpan akan mengurangi stok dan menghasilkan invoice nyata.
- Validasi harga, stok, promo, ongkir, kontak, dan berat resmi tetap berlaku. Konfigurasi yang belum lengkap menghasilkan pesan kesalahan, tanpa transaksi tiruan.
- Setup mempertahankan data yang ada dan tidak menambahkan katalog, transaksi, atau analitik contoh.

## Integrasi

- Domain: https://croosfaithdevotion.com/
- Repository: https://github.com/sisigitadi/croosfaithdevotion
- Database: https://docs.google.com/spreadsheets/d/1OQLXPtI__Sd4RpePd6ME_wPt8Q0R6uqCsDVQWpVOTdo/edit
- Script ID: `1kGWKRVrlIHxsuWOAm84rkrS2CloMLD-Lg-rLVUGET-s8bN9lkm3QkIC8`
- Deployment: `AKfycbxXmX6kufouOelu5TMIRqCwFKA3Bfrq0YccngKBoCixLVUDZSNkXBU7PQiWEE0PQ94C`

## Publikasi

Push source runtime dengan clasp, perbarui deployment Web App yang sama, lalu push source ke `main` agar GitHub Pages diterbitkan. `bridge.html` harus disertakan dalam `.claspignore`. Jaga paritas `index.html` dan `storefront.html` ketika mengubah UI.

Data warisan dari spreadsheet salinan tetap perlu ditinjau pemilik selama audit. Instruksi produksi membuka transaksi riil; status produksi tidak berarti seluruh isi katalog dan kebijakan sudah diaudit.
# Akses Console Staf

Console staf dibuka melalui [`https://croosfaithdevotion.com/staff/`](https://croosfaithdevotion.com/staff/). Jalur ini memuat antarmuka statis dari domain yang sama dan membuka modal login staf; operasi backend tetap memakai koneksi API tersembunyi ke Apps Script. Tidak ada tombol login admin pada storefront publik. Akses tetap memerlukan PIN dan pemeriksaan peran server-side; URL staf sendiri bukan pengganti autentikasi.
