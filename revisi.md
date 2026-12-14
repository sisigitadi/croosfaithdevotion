# Revisi Produksi Domain Utama

## Pengiriman Asal Bali & Penyederhanaan Pengaturan Toko (14 Desember 2026)

Disetujui dengan **OKE TERAPKAN** dan dipublikasikan ke produksi pada 14 Desember 2026: Apps Script Web App diperbarui dari versi `38` ke versi `39` pada deployment `AKfycbxXmX6kufouOelu5TMIRqCwFKA3Bfrq0YccngKBoCixLVUDZSNkXBU7PQiWEE0PQ94C`, dokumentasi (`README.md`, `AGENTS.md`) diperbarui, serta GitHub Pages branch `main` dipublikasikan.

- **Asal Pengiriman Bali & Preset Tujuan:**
  - `code.gs` & `setup.gs`: menambahkan kunci `SHIPPING_ORIGIN_PROVINCE` (default `'Bali'`), mengeksposnya di `getPublicConfig()`, menyimpan metadata `origin` di `saveShippingAreas()`, serta memperbarui `mapProvinceToZone_()` / `inferProvinceFromZone_()` agar `Bali` memiliki zona tersendiri (`BALI`) terpisah dari `NTB_NTT`.
  - `index.html` & `storefront.html`: menambahkan label **`Dikirim dari: Bali`** di checkout pelanggan (`#cart-shipping-origin-badge` dan rute ringkasan `#cart-live-shipping-panel`), input Provinsi Asal (`#cfg-shipping-origin`) & Alamat Pengirim (`#cfg-atelier-address`), serta preset **6 zona domestik berbasis jarak dari Bali** (`Bali (Dalam Pulau)`, `Jawa & Madura`, `NTB & NTT`, `Sumatera`, `Kalimantan & Sulawesi`, `Maluku & Papua`) + 1 zona `Internasional` opsional.
- **Editor Area Pengiriman & Kontrol Fitur Ringkas:**
  - Mengganti lipatan bertingkat pada kartu area ongkir menjadi baris ringkas dengan input tarif langsung (`1 kg` & `+1 kg`), pemilih 38 provinsi sekali klik tanpa syarat ketik 2 huruf (otomatis memindahkan provinsi jika sebelumnya berada di zona lain), tombol **Muat Preset Bali**, dan penggabungan **Jastip & Mata Uang** dalam 1 lipatan opsional.
  - Meringkas 45 checkbox Kontrol Fitur menjadi **8 modul ringkas** dalam grid 2 kolom (`STORE_FEATURE_GROUPS`) dengan sakelar induk per modul, indikator `aktif/total`, dan lipatan **Rincian** opsional tanpa mengurangi proteksi 45 fitur di server.
- **Layout & Alur Simpan Terpadu (4 Tab + 1 Sticky Save Bar):**
  - Menggabungkan 5 tab & 3 tombol simpan terpisah menjadi **4 tab ARIA** (`1. Toko & Staf`, `2. Pengiriman`, `3. Bio, Tautan & SEO`, `4. Fitur & Sistem`), menambahkan opsi **Samakan judul & deskripsi share media sosial dengan SEO**, serta 1 tombol **`Simpan Perubahan`** cerdas dengan pelacakan perubahan (*dirty tracking*) per bagian.
- **Verifikasi:** `node --test tests/store-integrity.test.cjs` lulus **11/11** dan `git diff --check` bersih.

## Favicon Admin & Penataan Ulang Pengaturan Toko (14 Desember 2026)

Disetujui dengan **OKE TERAPKAN** dan dipublikasikan ke produksi pada 14 Desember 2026 (**Opsi A**): Apps Script Web App diperbarui dari versi `37` ke versi `38` pada deployment `AKfycbxXmX6kufouOelu5TMIRqCwFKA3Bfrq0YccngKBoCixLVUDZSNkXBU7PQiWEE0PQ94C`, serta GitHub Pages branch `main` dipublikasikan.

- **Favicon Admin & Runtime GAS:**
  - `staff/index.html`: ditambahkan `<link rel="icon">` untuk `/logo.webp?v=20261214`, `/favicon.png?v=20261214`, `<link rel="apple-touch-icon">`, dan cache-busting `?v=20261214` pada ikon halaman notice.
  - `code.gs` (`doGet(e)`): ditambahkan `.setFaviconUrl(...)` mengarah ke `favicon.png?v=20261214` serta judul khusus `Konsol staf | Croosfaith Devotion` untuk `?staff=1`.
  - `index.html` & `storefront.html`: ditambahkan fallback `<link rel="icon" type="image/png" sizes="64x64" href="https://croosfaithdevotion.com/favicon.png?v=20261214">`.
- **Layout 5 Sub-Tab `#admin-panel-settings` & Aksesibilitas WCAG AA:**
  - Mengubah 9 blok memanjang di Pengaturan Toko menjadi 5 sub-tab ARIA (`1. Umum & Akses`, `2. Pengiriman & Valas`, `3. Bio & Tautan`, `4. SEO & Pratinjau`, `5. Kontrol Fitur`) dengan navigasi keyboard `ArrowLeft`/`ArrowRight`/`Home`/`End`, blok lipat `<details>` untuk Drive/Audit Media, Jastip, dan Valas, serta sticky action bar `#admin-settings-save-bar`.
  - Menambahkan field `cfg-seo-desc` (`SEO_DESCRIPTION`) dan `cfg-seo-keywords` (`SEO_KEYWORDS`) beserta simulator OG menempel di desktop pada tab `SEO & Pratinjau`.
  - Memperbaiki keterhubungan `<label for>`, `aria-label` pada editor baris dinamis staf & Bio Links, base CSS `cursor: pointer`, target sentuh `min-h-[44px]`, kontras border `#737373` & teks `#525252`, auto-switch tab saat validasi gagal, serta menghapus karakter em dash pada `renderShippingAreaCard()`.
- **Verifikasi:** `node --test tests/store-integrity.test.cjs` lulus 10/10 (`pass 10, fail 0`) dan `git diff --check` bersih.

## Paket A: Revisi Logo & Identitas Dark Art Bali (14 Desember 2026)

Disetujui dengan **OKE TERAPKAN** dan dipublikasikan pada 14 Desember 2026. Apps Script memakai versi **37** pada deployment `/exec` yang sama (`AKfycbxXmX6kufouOelu5TMIRqCwFKA3Bfrq0YccngKBoCixLVUDZSNkXBU7PQiWEE0PQ94C`, sebelumnya versi **36**), bersama rilis GitHub Pages cabang `main`.

- **Aset Logo, Ikon & Banner OG (dari berkas logo terlampir monogram `CF` putih pada latar `#000000`):**
  - `logo.webp` (`512x512` WEBP, 7.316 byte), `favicon.png` (`64x64` PNG, 2.285 byte), `icon-192.png` (`192x192` PNG, 7.419 byte), `icon-512.png` (`512x512` PNG, 31.644 byte), dan `og-image.jpg` (`1200x630` JPEG, 30.666 byte, monogram terpusat bersih di `#000000`).
  - `logo.svg`: subjudul `STUDIO ATELIER` diperbarui menjadi `C. F. D BALI`.
- **Metadata SEO, OpenGraph & Copy Fallback:**
  - `index.html` dan `storefront.html` (identik byte-for-byte) diperbarui pada `<title>`, meta SEO/OG/Twitter, JSON-LD (`croosfaithdevotion666@gmail.com`), simulator OG Admin, fallback Trust Bar, fallback bio Linktree (`C. F. D Bali` / Dark Art Bali), fallback `document.title`, serta query cache-busting `?v=20261214` untuk `logo.webp`.
  - `code.gs` (`L267-L269`): fallback server-side `ogTitle`, `ogDesc`, dan `ogImage` diselaraskan ke identitas Dark Art Bali dan `logo.webp?v=20261214`.
  - `llms.txt`: diperbarui dengan ringkasan Dark Art Apparel asal Bali (`C. F. D Bali`), alamat `Jln Suradipa I gg Dewi Fortuna No A2, Bali`, kontak `croosfaithdevotion666@gmail.com` / `6281239758591`, serta 2 lini t-shirt (`Demons VS Angels`, `FALLIN`).
- **Verifikasi:** `node --test tests/store-integrity.test.cjs` lulus 9/9 (`pass 9, fail 0`).
- **Catatan Lanjutan (Paket B & C, belum diubah):** Pembaruan baris `Settings` di Google Sheets (WA, email CS, alamat Bali, ongkir dari Bali, CMS hero/linktree) dan input 2 produk nyata beserta harga/stok ukuran `S-2XL` menunggu kelengkapan data dari klien.

## Hygiene Permukaan GAS & Privasi `CS_WHATSAPP_CONTACTS` (14 Desember 2026)

Disetujui dengan **OKE TERAPKAN** dan dipublikasikan pada 14 Desember 2026 bersama versi Apps Script **37** pada deployment `/exec` yang sama (sebelumnya versi **36**).

- Helper internal `normalizePhoneNumber` dan `verifyRoleAuthorization` pada `code.gs` diubah menjadi fungsi privat `normalizePhoneNumber_()` dan `verifyRoleAuthorization_()`, sehingga tidak ada helper internal non-underscore yang ikut terekspos pada runtime `google.script.run`.
- `buildPublicCsContacts_()` pada `code.gs` disanitasi agar `getPublicConfig().config.CS_WHATSAPP_CONTACTS` hanya mengembalikan maksimal 1 entri generik (`id: 'CS-DEFAULT'`, nama generik toko, nomor WhatsApp primer dari akun CS aktif atau fallback `WA_NUMBER`) tanpa membocorkan `staff.id`, `staff.name` login akun Customer Service, maupun daftar nomor staf.
- Seluruh 9 tes regresi pada `tests/store-integrity.test.cjs` lulus (`node --test tests/store-integrity.test.cjs`: 9 pass, 0 fail), mencakup pemeriksaan sanitasi `CS_WHATSAPP_CONTACTS` dan validasi bahwa tidak ada helper top-level non-underscore di `code.gs` di luar `doGet`, `storefrontRpc`, dan allowlist RPC.

## Jeda PWA staf (13 Desember 2026)

Rilis `d1a64b4` menjeda PWA staf di produksi. Apps Script memakai versi **36** pada deployment `/exec` yang sama. [Build GitHub Pages](https://github.com/sisigitadi/croosfaithdevotion/actions/runs/49011744051)

- Buka [`/staff/`](https://croosfaithdevotion.com/staff/) di tab browser untuk masuk dengan nama terdaftar dan PIN. Super Admin dapat membuka **Pengaturan → Kontrol fitur** setelah masuk.
- Halaman staf melepas manifest dan tombol pemasangan. Jika aplikasi lama sudah terpasang, halaman pembukanya menampilkan tautan **Buka di browser**. Aktifkan kembali PWA setelah pemilik memberi instruksi go live.
- Delapan tes regresi lulus. Uji Chrome lokal mencakup masuk dengan data uji dari tab biasa dan pemeriksaan tampilan aplikasi terpasang. Uji baca-saja di produksi mengonfirmasi form login tampil di tab biasa serta bridge berhasil membaca konfigurasi publik dan katalog. Uji produksi berhenti di form login dan tidak memakai kredensial staf.

## Audit alur transaksi, Drive, tombol, dan kontrol fitur (13 Desember 2026)

Disetujui dengan **OKE TERAPKAN**. Rilis produksi `6c73063` terbit pada 13 Desember 2026, dengan Apps Script versi **35** pada deployment `/exec` yang sama. Versi sebelumnya adalah Apps Script **34** dan commit storefront `661579f`. [Build GitHub Pages](https://github.com/sisigitadi/croosfaithdevotion/actions/runs/49009896655)

- Kontrol fitur di Settings memisahkan aksi pelanggan dan staf. Sakelar backend berlaku untuk panggilan melalui dispatcher dan runtime Apps Script langsung.
- Foto utama, warna, varian, sudut kedua, bundle, dan konten menggunakan kontrak unggahan Drive yang sama. Tombol simpan menunggu unggahan. Audit media menampilkan kandidat file tanpa referensi atau referensi di luar folder, dengan batas 2.000 file per pemeriksaan.
- Alur pesanan dan retur memeriksa tahap, kepemilikan invoice, benturan stok, serta keputusan yang sudah berubah. Penghapusan produk/varian memeriksa pesanan aktif. Bundle menyimpan SKU, kuantitas, dan sampul sebagai satu referensi katalog.
- Delapan tes regresi dan uji Chrome lokal lulus dengan data uji. Pemeriksaan produksi memastikan HTML publik cocok dengan file rilis, halaman pemasangan staf merespons, dan bridge dapat membaca konfigurasi publik serta katalog tanpa mengekspos kredensial staf. Pemeriksaan produksi bersifat baca saja dan belum menguji login staf, transaksi, atau unggahan Drive.

## Konsol staf memakai koneksi native Apps Script

Timeout bridge pada iframe staf muncul kembali setelah reload, meskipun percobaan login versi 8 sempat berhasil. `/staff/` sekarang memuat Web App Apps Script secara langsung dalam frame konsol. Server menandai permintaan `staff=1` untuk membuka login dan menambahkan noindex; `callApi` memakai `google.script.run` native termasuk session token untuk operasi admin. Login staf tidak lagi bergantung pada handshake postMessage storefront. Storefront publik tetap disajikan GitHub Pages. Uji terarah memverifikasi marker staf, noindex, rute publik tanpa marker, login native, serta upload dengan session token. Versi server: 10.

Tanggal: 10 Desember 2026. Disetujui langsung melalui instruksi go live production.

- Storefront lengkap kembali pada domain utama, tanpa redirect navigasi.
- Ditambahkan koneksi `bridge.html` dan dispatcher server dengan daftar operasi eksplisit, validasi origin dan channel, serta session/RBAC untuk admin.
- Pembuatan order dibuka dengan validasi server yang sudah ada. Order sukses ditulis ke Sheets dan mengurangi stok riil.
- Setup tidak dijalankan dan tidak ada penghapusan data Sheet.
- UI dan dokumen diselaraskan dengan status production; audit data bisnis masih dapat berlanjut.

## Audit Akses Staf, Sinkronisasi, dan QR Produk

### Perbaikan koneksi staf

### Perbaikan foto produk setelah unggah

Endpoint `uploadProductImage` mengembalikan `imageUrl`, sedangkan empat formulir foto (utama, warna, varian, hover) membaca `url`. Ditambahkan alias `url` dengan nilai identik tanpa mengubah hak akses atau lokasi file. File yang diunggah kini dapat diteruskan ke preview dan field produk sebelum disimpan. Uji endpoint dengan stub Drive memverifikasi kontrak kedua URL, setSharing, dan penolakan peran yang tidak diizinkan. Deployment produksi diperbarui ke versi 9 pada 10 Desember 2026. Foto yang gagal terpasang sebelumnya perlu dipilih ulang dan produk disimpan; pengujian ini tidak membuat produk atau order baru.

Jalur `/staff/` menempatkan storefront di iframe. Bridge Apps Script sebelumnya hanya mengirim handshake ke `window.top`, sehingga storefront di dalam iframe tidak menerima koneksi. Bridge sekarang mengirim handshake ke rantai jendela induk dan mengikat permintaan pada satu sumber domain resmi dengan channel yang cocok. Uji protokol mencakup storefront langsung, iframe staf, respons RPC, dan penolakan origin/sumber/channel tidak sah.

Deployment produksi diperbarui ke versi 8 pada 10 Desember 2026. Verifikasi browser pada `/staff/` berhasil masuk sebagai Super Admin menggunakan form yang sudah diisi pemilik, kemudian dashboard memuat data Sheets. Tidak ada order uji atau reset data pada perbaikan koneksi ini.

- Login tidak lagi memiliki tombol dari storefront, navigasi mobile, atau pelacakan pesanan. Jalur staf adalah `https://croosfaithdevotion.com/staff/`, dengan login PIN dan RBAC yang sama. Jalur query `?admin=1` saja tidak membuka login.
- Setiap produk mendapatkan URL kanonis berbentuk `https://croosfaithdevotion.com/?product=<ID>`. QR dan URL ditampilkan otomatis setelah produk baru dibuat; tidak ada kolom URL/QR tersimpan yang berisiko tidak sinkron.
- Pembuatan produk memakai lock dan ID berikutnya ditentukan dari ID tertinggi untuk mencegah duplikasi setelah baris dihapus.
- Ringkasan `Customers.total_orders` dan `Customers.total_spent` dihitung ulang dari ledger `Orders` pada pembuatan order dan perubahan status. Total order mengecualikan order dibatalkan; total pembelanjaan hanya menjumlah order `Selesai`.
- Commit order menyimpan snapshot stok dan pelanggan agar perubahan parsial dapat dikompensasi jika penulisan ledger gagal. Order yang dibatalkan dibuat terminal agar stok tidak direstock dua kali melalui perubahan status berulang.
- Audit baca-saja spreadsheet menemukan 19 Products, 116 ProductVariants, 5 CampaignsAndBundles, 8 Orders, 7 Customers, 7 Coupons, 1 Returns, 8 AuditLogs, 22 EventLogs, serta tab `Sheet1` kosong. Pembersihan data untuk trial belum dijalankan; konfigurasi dan PIN Super Admin belum diubah.
