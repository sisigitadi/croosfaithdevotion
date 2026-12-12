# Croosfaith Devotion

## Status proyek

Mode produksi aktif. Linktree tersedia di https://croosfaithdevotion.com/ dan etalase di https://croosfaithdevotion.com/?view=home. Katalog dan konsol staf membaca data dari Google Sheets melalui Apps Script.

## Runtime

- `index.html` dan `storefront.html` memakai source yang sama. GitHub Pages menyajikan `index.html`; Apps Script menyajikan `storefront.html`.
- Domain mengirim permintaan melalui iframe koneksi `bridge.html`, tanpa navigasi halaman utama. Koneksi hanya menerima pesan dari domain resmi, mencocokkan channel acak, dan memanggil daftar operasi server yang diizinkan.
- Operasi admin membawa session token dan tetap memerlukan otorisasi server. PIN, kunci API, dan folder Drive tidak masuk respons konfigurasi publik.
- `CROOSFAITH_CLIENT_TEST_MODE=false` mengaktifkan checkout dan pencatatan analitik produksi.
- Validasi harga, stok, promo, ongkir, kontak, dan berat resmi tetap berlaku. Konfigurasi yang belum lengkap menghasilkan pesan kesalahan, tanpa transaksi tiruan.
- Setup mempertahankan data yang ada dan tidak menambahkan katalog, transaksi, atau analitik contoh.

## Integrasi

- Domain: https://croosfaithdevotion.com/
- Repository: https://github.com/sisigitadi/croosfaithdevotion
- Database: https://docs.google.com/spreadsheets/d/1OQLXPtI__Sd4RpePd6ME_wPt8Q0R6uqCsDVQWpVOTdo/edit
- Script ID: `1kGWKRVrlIHxsuWOAm84rkrS2CloMLD-Lg-rLVUGET-s8bN9lkm3QkIC8`
- Deployment: `AKfycbxXmX6kufouOelu5TMIRqCwFKA3Bfrq0YccngKBoCixLVUDZSNkXBU7PQiWEE0PQ94C`

## Publikasi

1. Dari root proyek, jalankan `node --test tests/store-integrity.test.cjs` dan `git diff --check`. Tes memeriksa paritas `index.html` dan `storefront.html`, kontrak API, serta jalur regresi tanpa memakai database produksi.
2. Periksa `npx --yes @google/clasp status` dan `npx --yes @google/clasp deployments`. `.claspignore` memilih `appsscript.json`, `code.gs`, `setup.gs`, `storefront.html`, dan `bridge.html`. Catat versi backend aktif sebelum menggantinya.
3. Push berkas runtime dengan `clasp push`, buat versi, lalu arahkan deployment Web App yang sama ke versi baru. Dengan begitu URL `/exec` yang dipakai storefront tetap berlaku. Inisialisasi database tidak diperlukan untuk kontrol fitur. Kunci `DISABLED_STORE_FEATURES_JSON` dibuat saat kontrol disimpan pertama kali. [Panduan deployment Apps Script](https://developers.google.com/apps-script/concepts/deployments)
4. Push commit rilis ke `main`. GitHub Pages menerbitkan root branch tersebut. Tunggu run `pages-build-deployment` selesai, lalu periksa halaman Bio, etalase, login konsol staf di browser, dan pembacaan katalog melalui bridge. [Panduan publikasi GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
5. Jika perlu rollback, arahkan deployment Apps Script ke versi sebelumnya dan buat commit revert untuk GitHub Pages. Verifikasi ulang kedua runtime setelah publikasi. Perubahan data operasional yang terjadi selama rilis ditinjau secara terpisah.

## Operasional staf

- Buka [konsol staf](https://croosfaithdevotion.com/staff/) di tab browser, lalu masuk dengan nama terdaftar dan PIN. PWA dijeda sampai pemilik mengaktifkannya kembali. Jika membuka ikon aplikasi staf lama, gunakan tautan **Buka di browser**. Apps Script memeriksa sesi dan otorisasi untuk operasi staf.
- Masuk sebagai **Super Admin**, lalu pilih **Pengaturan** di sidebar desktop atau dropdown ponsel. Di halaman **Pengaturan Toko**, bagian **Kontrol fitur** berada di atas formulir pengaturan. Centang fitur yang ingin digunakan, lalu simpan. Menjeda fitur mempertahankan konfigurasi dan riwayatnya. Login, otorisasi, audit, dan akses pengaturan inti tetap aktif. Muat ulang konsol atau etalase untuk mengambil konfigurasi tampilan terbaru.
- Unggah gambar JPG, PNG, atau WebP ke Drive, lalu simpan formulir produk atau konten untuk menerbitkan referensinya di Sheets. Teks, harga, dan SKU tetap dikelola di Sheets. Saat mengisi item bundle, tulis SKU diikuti `*jumlah` untuk beberapa unit, misalnya `KAOS-M*2`, dan pisahkan item dengan koma.
- Pilih **Pengaturan → Periksa referensi media Drive** untuk melihat gambar tanpa rujukan di data yang dipindai dan rujukan di luar folder media. Pemeriksaan membaca hingga 2.000 file dan menampilkan sampai 40 contoh per kelompok. Tinjau pemakaian file sebelum memindahkannya, termasuk di dokumen atau kanal luar toko.
- Pelanggan memakai invoice dan WhatsApp pemesan untuk unggah bukti bayar dan pengajuan retur. Retur tersedia setelah pengiriman. Staf dapat melihat antrean bukti yang masuk di filter **Verifikasi Pembayaran**.
