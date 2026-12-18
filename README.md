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
- Deployment: `AKfycbwZp6f9qLN3izEvXhzuw0HTZCA3-jkAZ0c218JViddyAwkCPu3Y11rDeQZnzE7hAWhc5A`
- Akun Google Pemilik GAS & Database: `croosfaithdevotion666@gmail.com`

## Publikasi

1. Dari root proyek, jalankan `node --test tests/store-integrity.test.cjs` dan `git diff --check`. Tes memeriksa paritas `index.html` dan `storefront.html`, kontrak API, serta jalur regresi tanpa memakai database produksi.
2. Periksa `npx --yes @google/clasp status` dan `npx --yes @google/clasp deployments`. `.claspignore` memilih `appsscript.json`, `code.gs`, `setup.gs`, `storefront.html`, dan `bridge.html`. Catat versi backend aktif sebelum menggantinya.
3. Push berkas runtime dengan `clasp push`, buat versi, lalu arahkan deployment Web App yang sama ke versi baru. Dengan begitu URL `/exec` yang dipakai storefront tetap berlaku. Inisialisasi database tidak diperlukan untuk kontrol fitur. Kunci `DISABLED_STORE_FEATURES_JSON` dibuat saat kontrol disimpan pertama kali. [Panduan deployment Apps Script](https://developers.google.com/apps-script/concepts/deployments)
4. Push commit rilis ke `main`. GitHub Pages menerbitkan root branch tersebut. Tunggu run `pages-build-deployment` selesai, lalu periksa halaman Bio, etalase, login konsol staf di browser, dan pembacaan katalog melalui bridge. [Panduan publikasi GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
5. Jika perlu rollback, arahkan deployment Apps Script ke versi sebelumnya dan buat commit revert untuk GitHub Pages. Verifikasi ulang kedua runtime setelah publikasi. Perubahan data operasional yang terjadi selama rilis ditinjau secara terpisah.

## Operasional staf

- Buka [konsol staf](https://croosfaithdevotion.com/staff/) di tab browser, lalu masuk dengan nama terdaftar dan PIN. PWA dijeda sampai pemilik mengaktifkannya kembali. Jika membuka ikon aplikasi staf lama, gunakan tautan **Buka di browser**. Apps Script memeriksa sesi dan otorisasi untuk operasi staf.
- Masuk sebagai **Super Admin**, lalu pilih **Pengaturan** di sidebar desktop atau dropdown ponsel. Halaman **Pengaturan Toko** tersusun menjadi 4 sub-tab terpadu dengan 1 sticky bar **Simpan Perubahan** berbasis *dirty tracking* (tidak memutus sesi bila area/fitur disimpan bersamaan dengan kredensial):
  - **1. Toko & Staf:** Identitas brand, WhatsApp utama, domain, Provinsi Asal Pengirim default **Bali** (`SHIPPING_ORIGIN_PROVINCE`), Alamat Lengkap Pengirim/Toko (`ATELIER_ADDRESS`), kredensial Super Admin, serta akun Store Manager dan Customer Service.
  - **2. Pengiriman:** Ringkasan asal `Dikirim dari: Bali`, editor zona tarif ringkas (`1 kg pertama` & `Tiap +1 kg`, pemilih 38 provinsi langsung tanpa syarat ketik minimal 2 huruf, dan tombol **Muat Preset Bali** untuk 6 zona domestik + 1 zona Internasional opsional), ambang bebas ongkir domestik, serta lipatan **Opsi Tambahan: Layanan Jastip & Mata Uang**.
  - **3. Bio, Tautan & SEO:** Pengelola Bio Links (`/`), lipatan tautan marketplace & media sosial, serta metadata SEO + live pratinjau share dengan opsi **Samakan judul & deskripsi share media sosial dengan SEO**.
  - **4. Fitur & Sistem:** Kontrol Fitur diringkas menjadi **8 modul** (4 Pelanggan + 4 Operasional Staf) dengan sakelar induk per modul dan lipatan **Rincian** opsional untuk 45 fitur individual, serta lipatan **Penyimpanan Google Drive & Pemeriksaan Media**. Menjeda fitur tetap mempertahankan konfigurasi dan riwayatnya; muat ulang konsol atau etalase untuk melihat konfigurasi tampilan terbaru.
- Unggah gambar JPG, PNG, atau WebP ke Drive (SVG dan HEIC/HEIF ditolak; file besar dan PNG fotografis dikompresi otomatis di browser dengan fallback JPEG), lalu simpan formulir produk atau konten untuk menerbitkan referensinya di Sheets (penutupan modal produk dengan perubahan belum disimpan dilindungi konfirmasi). Pada modal produk tersedia tombol 1-klik **Terapkan ke Semua Foto Warna** dan opsi reset foto khusus varian SKU (`clear_variant_images`) agar Foto Utama tampil konsisten. Saat mengisi item bundle, tulis SKU diikuti `*jumlah` untuk beberapa unit, misalnya `KAOS-M*2`, dan pisahkan item dengan koma.
- Pilih **Pengaturan -> 4. Fitur & Sistem -> Penyimpanan Google Drive & Pemeriksaan Media -> Periksa media** untuk melihat gambar tanpa rujukan di data yang dipindai dan rujukan di luar folder media. Pemeriksaan membaca hingga 2.000 file dan menampilkan sampai 40 contoh per kelompok. Tinjau pemakaian file sebelum memindahkannya, termasuk di dokumen atau kanal luar toko.
- Pelanggan wajib mengisi nomor WhatsApp aktif (9–15 digit valid tanpa huruf atau awalan `620...`) saat checkout, dan memakai invoice + WhatsApp pemesan untuk unggah bukti bayar atau pengajuan retur. Bukti transfer pelanggan di `CROOSFAITHDEVOTION_PAYMENTS` disimpan secara **privat** (`DriveApp.Access.PRIVATE` / referensi `drive-private://<id>`, tanpa `ANYONE_WITH_LINK`) dan hanya dapat dibuka oleh `Super Admin` atau `Customer Service` terautentikasi melalui RPC `getOrderPaymentProof`. Tanggal kirim di modal resi disimpan sebagai teks ISO `YYYY-MM-DD` (ditampilkan `DD/MM/YYYY`), dan antrean bukti bayar dapat disaring lewat **Verifikasi Pembayaran**.
- Pengaturan **Slide Halaman Utama** pada **Konten & Tampilan Toko** tidak memakai tombol panah overlay ataupun tombol Putar/Jeda terpisah; geser otomatis diatur lewat `HERO_AUTOPLAY_SECONDS` (default `5` detik, isi `0` untuk nonaktif atau `2`-`60` detik), dapat dijeda atau dilanjutkan langsung dengan mengklik/mengetuk gambar slide (otomatis lanjut saat swipe atau memilih titik slide). Mode tampilan gambar default menggunakan `Proporsional Utuh` (`image_fit: 'contain'`) supaya bagian penting foto tidak terpotong, dengan opsi per-slide `Penuh Bingkai` (`cover`), titik fokus (`image_position`), serta unggah **Foto Khusus Mobile** opsional (`image_url_mobile`).
