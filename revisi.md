# Revisi Produksi Domain Utama

## Migrasi GAS ke Akun Klien & Pembaruan Tipografi Brand New Rocker (18 Desember 2026)

Disetujui pemilik (`dokumentasi & deploy`) dan dipublikasikan ke produksi pada 18 Desember 2026: Google Apps Script Web App aktif pada versi `49` dengan deployment baru `AKfycbwZp6f9qLN3izEvXhzuw0HTZCA3-jkAZ0c218JViddyAwkCPu3Y11rDeQZnzE7hAWhc5A` milik `croosfaithdevotion666@gmail.com` (sebelumnya `AKfycbxXmX6kufouOelu5TMIRqCwFKA3Bfrq0YccngKBoCixLVUDZSNkXBU7PQiWEE0PQ94C` versi `43`), bersama publikasi GitHub Pages branch `main` (`index.html`, `storefront.html`, `code.gs`, `logo.svg`, `design.md`, `AGENTS.md`, `tests/store-integrity.test.cjs`, `README.md`, `revisi.md`).

- **Migrasi Backend GAS & Kepemilikan Aset (Opsi B):**
  - Kepemilikan Spreadsheet database (`1OQLXPtI__Sd4RpePd6ME_wPt8Q0R6uqCsDVQWpVOTdo`) dan folder Drive (`CROOSFAITHDEVOTION_PRODUCTS`, `CROOSFAITHDEVOTION_PAYMENTS`) dipindahkan ke `croosfaithdevotion666@gmail.com`, sedangkan GAS Portal Klien ([docs/portal-klien.html](docs/portal-klien.html)) tetap terisolasi.
  - `STOREFRONT_API` pada `index.html` & `storefront.html` diperbarui ke URL `/exec` deployment baru milik `croosfaithdevotion666@gmail.com` (`AKfycbwZp6f9qLN3izEvXhzuw0HTZCA3-jkAZ0c218JViddyAwkCPu3Y11rDeQZnzE7hAWhc5A`), dan `README.md` disinkronkan.
  - Memperbaiki `doGet()` di `code.gs` dengan menghapus query string `?v=20261214` pada `.setFaviconUrl(faviconBase + '/favicon.png')` dan membungkusnya dengan `try/catch` agar eksekusi langsung `/exec` tidak melempar `Exception: Jenis gambar ikon favicon tidak didukung`.
- **Pembaruan Tipografi Brand & Judul Utama (`New Rocker`):**
  - Menambahkan Google Font `New Rocker` melalui token `.font-brand` (tegak tanpa faux-italic/faux-bold) untuk seluruh wordmark `CROOSFAITH DEVOTION`, lockup bertingkat 2 baris (`CROOSFAITH` / `✦ ✦ ✦` / `DEVOTION`) di Bio Links `#linktree-title` & Footer Kolom 1, judul Hero, seksi Bundles & Collab Events, modal utama pelanggan, topbar/login Admin, cetakan Hangtag/KPI, serta [logo.svg](logo.svg).
  - Mempertahankan `Archivo` (`.font-display`) dan `Plus Jakarta Sans` (`.font-sans`) untuk label `"Terlaris"` / `"Produk terlaris"` pada Bio Links (`#linktree-best-sellers`), navigasi kecil, label tombol, angka `tabular-nums`, formulir, dan tabel Konsol Admin, serta menambahkan helper DOM aman `applyBrandWordmarkElement()`.
- **Verifikasi Lokal & Endpoint GAS:** `node --test tests/store-integrity.test.cjs` lulus **20/20** (`pass 20, fail 0`), `git diff --check` bersih, SHA-256 `index.html` serta `storefront.html` identik (`D317FCA9528E64DB233E8EE15C4B026A3A7DA668C8BEA1D3B3367A3A6735E0BD`), serta uji GET `?bridge=1` dan `/exec` langsung mengembalikan HTTP `200`.

## Revisi Hero Carousel: Hapus Tombol Putar/Jeda & Pause via Klik Gambar (18 Desember 2026)

Disetujui pemilik (`dokumentasi dan deploy`) dan dipublikasikan ke produksi pada 18 Desember 2026: Google Apps Script Web App diperbarui dari versi `42` ke versi `43` pada deployment `AKfycbxXmX6kufouOelu5TMIRqCwFKA3Bfrq0YccngKBoCixLVUDZSNkXBU7PQiWEE0PQ94C`, bersama publikasi GitHub Pages branch `main` (`index.html`, `storefront.html`, `tests/store-integrity.test.cjs`, `README.md`, `design.md`, `AGENTS.md`, `revisi.md`).

- Menghapus `#hero-autoplay-toggle` dari `#hero-carousel-controls` dan menggantinya dengan indikator status pasif `#hero-carousel-status` (`aria-live="polite"`) yang hanya muncul saat slide dijeda (`Dijeda, klik gambar untuk lanjut`).
- Menjadikan `#hero-carousel-stage` dapat diklik/tap (serta `Enter`/`Space` di keyboard) untuk menjeda atau melanjutkan geser otomatis tanpa listener `mouseenter` pada gambar, sehingga klik kedua langsung melanjutkan timer secara andal.
- Menjaga agar gesture swipe sentuh (`lastSwipeAt`) tidak dianggap klik dan otomatis melanjutkan slideshow ketika pengguna swipe atau mengklik titik slide.
- **Verifikasi Lokal:** `node --test tests/store-integrity.test.cjs` lulus **19/19** (`pass 19, fail 0`), `git diff --check` bersih, dan SHA-256 `index.html` serta `storefront.html` identik (`E4D3C2EA1EC7350A67336B48E8C4F03F1B7108DA40B80011ED2F4ACF7D8E1E2A`).

## Audit & Revisi Klien: Hero Carousel Tanpa Panah, Autoplay 5 Detik, & Gambar Proporsional (18 Desember 2026)

Disetujui pemilik (`dokumentasi dan deploy`) dan dipublikasikan ke produksi pada 18 Desember 2026: Google Apps Script Web App diperbarui dari versi `41` ke versi `42` pada deployment `AKfycbxXmX6kufouOelu5TMIRqCwFKA3Bfrq0YccngKBoCixLVUDZSNkXBU7PQiWEE0PQ94C`, bersama publikasi GitHub Pages branch `main` (`index.html`, `storefront.html`, `code.gs`, `setup.gs`, `tests/store-integrity.test.cjs`, `README.md`, `design.md`, `AGENTS.md`, `revisi.md`).

- **Penghapusan Tombol Panah Overlay & Autoplay Konfigurabel (`HERO_AUTOPLAY_SECONDS`, default 5 detik):**
  - Menghapus `#hero-prev-btn` dan `#hero-next-btn` dari `#hero-carousel-section` agar foto slide di tampilan mobile maupun desktop tidak tertutup tombol panah.
  - Menambahkan pengaturan durasi geser otomatis (`HERO_AUTOPLAY_SECONDS`, default `5` detik; valid `0` untuk nonaktif atau `2`-`60` detik) di `code.gs` (`getPublicConfig()`, `updateStorefrontContent()`, `seedDatabase_()`), `setup.gs` (`seedDatabase_()`), dan panel Admin Console **Konten & Tampilan Toko -> Slide Halaman Utama** (`#cms-hero-autoplay-seconds`).
  - Memperbaiki rendering carousel (`syncHeroCarouselSlideState()`) agar pergantian slide berlangsung mulus tanpa me-render ulang DOM gambar, dilengkapi swipe sentuh mobile, indikator titik `>= 44x44px`, tombol **Jeda / Putar** (`#hero-autoplay-toggle`, R-39), jeda otomatis saat hover/fokus, navigasi keyboard `ArrowLeft`/`ArrowRight`, dan dukungan `prefers-reduced-motion`.
- **Tampilan Gambar Proporsional Tanpa Terpotong:**
  - Memisahkan wadah gambar `#hero-carousel-stage` (`aspect-[4/3] sm:aspect-[16/9] lg:h-[500px] xl:h-[560px]`) dari strip caption & kontrol `#hero-carousel-footer` di bawah gambar sehingga teks dan kontrol tidak menutupi gambar.
  - Mengubah mode default slide menjadi `image_fit: 'contain'` (**Proporsional Utuh**) dengan latar adaptif gelap buram halus (`#111111`) agar seluruh bagian gambar tetap utuh di berbagai rasio layar tanpa terpotong.
  - Menambahkan kontrol per-slide di Admin Console untuk memilih mode tampilan (`contain` vs `cover`), titik fokus (`center`, `top`, `bottom`, `left`, `right`), serta **Foto Khusus Mobile (Opsional)** (`image_url_mobile`) yang dirender melalui elemen `<picture>` pada viewport `< 640px`.
- **Verifikasi Lokal:** `node --test tests/store-integrity.test.cjs` lulus **19/19** (`pass 19, fail 0`), `git diff --check` bersih, dan SHA-256 `index.html` serta `storefront.html` identik (`0681BBD23D038184C29D4454B93B07D0046EA8F5EDF71A798B510B166ABDD9B2`).

## Verifikasi QA Final Round — GO DENGAN CATATAN (16 Desember 2026)

Berdasarkan laporan uji live `qa_report_final.md` (`16 Desember 2026, 22:35–22:56 WIB`) pada build produksi **GitHub Pages `main` commit `7a2437c`** (`Last-Modified: Wed, 16 Dec 2026 15:08:30 GMT`) dan **Google Apps Script versi `@41`** (`AKfycbxXmX6kufouOelu5TMIRqCwFKA3Bfrq0YccngKBoCixLVUDZSNkXBU7PQiWEE0PQ94C`), seluruh alur dinyatakan **GO DENGAN CATATAN** dengan **0 temuan terbuka (`0` P0, `0` P1, `0` P2, `0` P3)** sehingga tidak ada perubahan kode runtime maupun redeploy Apps Script tambahan.

- **9 Skenario Verifikasi Live Lulus Penuh:**
  - **Gate Deploy & Runtime:** build produksi aktif (`1.027.660 B`) dengan `translateTrackerStatus`, `translateShippingStatus`, dan guard `isJastip && jastipNote`.
  - **Smoke Upload U6 & U1:** status `#cms-slide-status-0` terjaga setelah upload Slide Hero, produk & varian uji tersimpan bersih.
  - **Isolasi `#cart-jastip-note` (`QA-R3-002`):** beralih dari `Layanan Jastip` ke `Ongkir Toko` memastikan catatan Jastip lama tidak terbawa ke `shipping_notes` pesanan reguler (`INV-202612-006`).
  - **Privasi Bukti Bayar U10 (`QA-R2-003` / `QA-014`):** respons upload bebas `fileId`/`drive-private://` dan URL Drive redirect ke login Google saat dibuka tanpa autentikasi.
  - **Tanggal Kirim Resi (`QA-R3-001`):** `shipped_at` tersimpan dan terekspor sebagai `2026-12-16` (tidak terkoersi Sheets menjadi durasi jam) serta tampil `Kirim: 16/12/2026` di Admin dan `16/12/2026` di Lacak Pesanan.
  - **Lacak Pesanan Mode `EN` (`QA-R3-002`):** seluruh status dan label tampil dalam bahasa Inggris (`Shipped`, `In Transit`, `Shipped Date:`, `Tracking Number`, `Copy Tracking`, `Courier Notes: ...`) dengan 0 label Indonesia tersisa.
  - **Target Sentuh & Responsif (`QA-R3-003`):** chip ukuran kartu katalog & Quick-Buy mobile berukuran `44×44px`, kontras tombol `BERANDA` di Bio Links `12,63:1`, dan 4 sub-tab Pengaturan di tablet `768x1024` `0px` overflow.
  - **RBAC `Store Manager` & Integritas Katalog:** `manager` ditolak pada `getOrderPaymentProof` dan hanya melihat mode `Stok saja`; produk asli `PRD-001` (`Ready 500`) dan `PRD-002` (`Ready 499`) tetap utuh.
- **Tindak Lanjut Manual Pemilik (Di Luar Kode):** pembersihan manual **38 file Google Drive uji** dan baris uji (`INV-202612-002..006`, `RTR-202612-001`) sesuai `test_data_log.md`, serta 1 sesi uji HP fisik (iPhone Safari/HEIC, Android >6 MB, & login multi-akun Google) sesuai `mobile_manual_checklist.md`.

## Eksekusi QA Report Round 3 `QA-R3-001` s.d. `QA-R3-003` (16 Desember 2026)

Disetujui pemilik (`dokumentasi dan deploy`) dan dipublikasikan ke produksi pada 16 Desember 2026: Google Apps Script Web App diperbarui dari versi `40` ke versi `41` pada deployment `AKfycbxXmX6kufouOelu5TMIRqCwFKA3Bfrq0YccngKBoCixLVUDZSNkXBU7PQiWEE0PQ94C`, bersama publikasi GitHub Pages branch `main` (`code.gs`, `index.html`, `storefront.html`, `tests/store-integrity.test.cjs`) dan pembaruan dokumentasi pada `README.md` serta `AGENTS.md`.

- **Perbaikan P2/P3 Putaran ke-3:**
  - `QA-R3-001` (`code.gs`, `index.html`, `storefront.html`): mengubah `#ship-form-date` (`onStructuredDateChange`) agar mengirim tanggal ISO `YYYY-MM-DD` (dan menampilkan `DD/MM/YYYY`), menormalkan `shipped_at` di `updateOrderShipping()` menjadi `YYYY-MM-DD`, serta menulisnya dengan format teks `@` (`setNumberFormat('@')`) agar tidak terkoersi Google Sheets menjadi durasi jam (`16:45:46`) maupun tampil `Kirim: -`.
  - `QA-R3-002` (`index.html`, `storefront.html`): menambahkan terjemahan `EN` dan atribut `data-i18n` pada label `#tracker-shipping-card` (`Tanggal Kirim`, `Nomor Resi Pengiriman`, `Salin Resi`, `Pilih berkas bukti pembayaran`), menambahkan `translateTrackerStatus()` & `translateShippingStatus()` untuk badge status di Lacak Pesanan, menjaga agar `#cart-jastip-note` hanya dikirim bila `isJastip` aktif, serta mengosongkan input catatan setelah checkout sukses.
  - `QA-R3-003` (`index.html`, `storefront.html`): menaikkan ukuran tombol pilihan ukuran di kartu katalog dan modal Quick-Buy (`renderQuickBuySizes` / `selectQuickBuySize`), tombol salin resi Lacak Pesanan (`#tracker-copy-resi-btn`), serta tombol aksi produk Bio ke target sentuh `min-h-[44px] min-w-[44px]`.
- **Verifikasi Lokal:** `node --test tests/store-integrity.test.cjs` lulus **18/18** (`pass 18, fail 0`), `git diff --check` bersih, dan SHA-256 `index.html` serta `storefront.html` identik (`9C0E3895C6F14B2CF1D4F3DC2A655F936F7F7E129466996A71BE065DED49D629`).

## Eksekusi QA Report Round 2 `QA-R2-001` s.d. `QA-R2-014` (16 Desember 2026)

Disetujui pemilik (`setuju`) dan dipublikasikan ke produksi pada 16 Desember 2026 (`QA-R2-000`): Google Apps Script Web App diperbarui dari versi `39` ke versi `40` pada deployment `AKfycbxXmX6kufouOelu5TMIRqCwFKA3Bfrq0YccngKBoCixLVUDZSNkXBU7PQiWEE0PQ94C`, bersama publikasi GitHub Pages branch `main` (`index.html`, `storefront.html`, `code.gs`, `tests/store-integrity.test.cjs`, `AGENTS.md`).

- **Perbaikan P0/P1 (Cache, Mutex, Security, Hitungan, Validasi, Upload CMS, Keranjang, & Notes):**
  - `QA-R2-001` (`index.html`, `storefront.html`): menambahkan `mergeCachedPublicConfig()` serta validasi `BRAND_NAME` di `cachePublicConfig()` agar simpan/hapus Collab Events dari `/staff/` tidak menimpa `localStorage` `croosfaithdevotion_public_config_v1` dengan konfigurasi parsial.
  - `QA-R2-002` (`code.gs`): memindahkan `if (storeFeatureDisabled_('shippingAreas')) return featurePaused_();` di `saveShippingAreas()` ke dalam blok `try { ... } finally { lock.releaseLock(); }` sehingga `ScriptLock` selalu dilepas.
  - `QA-R2-003 [SECURITY]` (`code.gs`, `index.html`, `storefront.html`): menyaring balik respons `uploadPaymentProof()` agar tidak membocorkan `fileId`/`drive-private://` ke pelanggan, menyamarkan `payment_proof_url` pada `recentOrders` `getAdminDashboard()` (`'private'` + `has_payment_proof`), memberlakukan verifikasi folder *fail-closed* di `getOrderPaymentProof()`, dan menambahkan `paymentProofModalRequestSeq` di `openPaymentProofModal()`/`closePaymentProofModal()` untuk mencegah race pratinjau.
  - `QA-R2-004` (`index.html`, `storefront.html`): menyelaraskan `calculateJastipCost()` dan rincian `#cart-jastip-breakdown` dengan `calculateJastipFee_()` server agar batas `min_fee`/`max_fee` meng-clamp `(flat + rawPctFee)` sebelum ditambah `weightFee`.
  - `QA-R2-005` (`code.gs`, `index.html`, `storefront.html`): memperketat `isValidWhatsAppPhone_` / `isValidWhatsAppPhone` sebelum penghapusan karakter agar string berhuruf (mis. `abc123456789`), simbol tak sah di tengah nomor, serta awalan `620...` (`+62 08...`) ditolak secara konsisten.
  - `QA-R2-006` (`index.html`, `storefront.html`): memperbarui preview & URL slide Hero CMS secara *in-place* (`#cms-slide-img-*`, `#cms-slide-url-*`), mengunci aksi tambah/hapus/geser slide selama unggahan berjalan, dan memanggil `mergeCachedPublicConfig(payload)` di `submitStorefrontContentAction()`.
  - `QA-R2-007` (`index.html`, `storefront.html`): memanggil `updateCartDrawerSummary()` & `revalidateAppliedCouponAfterCartChange()` setelah `getActiveCampaigns()` selesai maupun setiap mutasi keranjang, serta menyamakan hitungan `normalPrice` di `renderBundles()` dengan total item bundle di keranjang/server.
  - `QA-R2-008` (`code.gs`, `index.html`, `storefront.html`): menyimpan `payload.shipping_notes` dan `payload.jastip_note` tanpa saling menimpa pada `COL_ORDERS.SHIPPING_NOTES` dan `addressObj`.
- **Perbaikan P2/P3 (Ekspor, UX Admin, Kompresi, Aksesibilitas, & EN Parity):**
  - `QA-R2-009` (`code.gs`): membaca `addrObj.street || addrObj.street_address` pada `exportOrdersCSV()`.
  - `QA-R2-010` (`index.html`, `storefront.html`): menjadikan `openAdminShippingModal()` asinkron agar klik **Input Resi** langsung dari tab Ringkasan otomatis memuat daftar pesanan terlebih dahulu bila `cachedAdminOrders` masih kosong.
  - `QA-R2-011` (`code.gs`, `index.html`, `storefront.html`): menandai form produk dirty saat tombol Reset hover diklik (`clearProductHoverImage(true)`), menyinkronkan `SHIPPING_ORIGIN_PROVINCE` ke `SHIPPING_RATES_JSON.origin` di `updateSettings()`, serta memanggil `cachePublicConfig(fresh.config)` setelah simpan Pengaturan Toko.
  - `QA-R2-012` (`index.html`, `storefront.html`): menambahkan `resolveAllowedImageMime()` (fallback ekstensi saat `file.type` kosong, tetap menolak SVG/HEIC) dan fallback kompresi ke JPEG bertahap saat payload PNG/WebP melebihi batas unggahan.
  - `QA-R2-013` (`index.html`, `storefront.html`): melengkapi `<label for>` pada `#cart-cust-province-text` dan `#cart-coupon-social-handle`, menaikkan target sentuh ke `min-h-[44px]` pada tombol `-`/`+` keranjang, toggle bahasa Bio, editor slide Hero, serta modal varian & resi, melengkapi terjemahan `EN` di PDP, dropdown ongkir, & Pelacak Pesanan, serta mengosongkan `#tracker-file-input` setelah unggah bukti bayar berhasil.
  - `QA-R2-014` (`code.gs`, `index.html`, `storefront.html`): menyelaraskan `exportDashboardToGoogleSheet()` agar menerima `sheets` & `sections` (termasuk builder `Tren Harian`, `Status Pesanan`, dan `Segmen Pelanggan`) dan mengirim `sections` dari UI.
- **Verifikasi Lokal:** `node --test tests/store-integrity.test.cjs` lulus **17/17** (`pass 17, fail 0`), `git diff --check` bersih, dan SHA-256 `index.html` serta `storefront.html` identik (`76DE2F67B1602A34224C5C24789FE7897B16FF8158F5DA5932484B018C64A557`).

## Audit & Revisi QA Menyeluruh QA-001 s.d. QA-021 (16 Desember 2026)

Disetujui pemilik dan dipublikasikan ke produksi bersama rilis Round 2 pada 16 Desember 2026 (Apps Script versi `40` pada deployment `AKfycbxXmX6kufouOelu5TMIRqCwFKA3Bfrq0YccngKBoCixLVUDZSNkXBU7PQiWEE0PQ94C` dan GitHub Pages branch `main`). Menindaklanjuti seluruh temuan `qa_report.md` dan `test_data_log.md` pada `code.gs`, `index.html`, `storefront.html`, `tests/store-integrity.test.cjs`, dan `AGENTS.md`.

- **Perbaikan P1 Major (Upload, Hitungan, Validasi, & Keamanan):**
  - `QA-001` (`index.html`, `storefront.html`): memindahkan `#cms-hero-slides-list` ke dalam `<form id="admin-cms-form">` dan memperlonggar `uploadAdminMedia()` agar menggunakan scope panel/dialog terdekat serta menampilkan status per slide (`#cms-slide-status-*`).
  - `QA-002` (`index.html`, `storefront.html`, `code.gs`): menambahkan `#prod-image-priority-notice`, tombol 1-klik **Terapkan ke Semua Foto Warna**, serta opsi `clear_variant_images` pada `updateProduct()` untuk mereset foto khusus varian SKU agar mengikuti Foto Utama.
  - `QA-013` (`code.gs`, `index.html`, `storefront.html`): menyinkronkan kalkulasi bundle di keranjang (`computeCartBundlePricing()`), menghapus pemotongan harga satuan tersembunyi di `addBundleToCart()`, menampilkan baris `#cart-bundle-discount-row`, serta mengembalikan `items_subtotal`, `bundle_discount`, dan `applied_bundles` dari `createOrder()` ke ringkasan WhatsApp.
  - `QA-014 [SECURITY]` (`code.gs`, `index.html`, `storefront.html`): memisahkan mode privat pada `createSharedStoreImage_()` agar `uploadPaymentProof()` menyimpan file `CROOSFAITHDEVOTION_PAYMENTS` sebagai `DriveApp.Access.PRIVATE` (`drive-private://<id>`) tanpa `ANYONE_WITH_LINK`, menyembunyikan URL mentah di `lookupOrder()`/`getOrders()`, dan melayani pratinjau admin terautentikasi (`Super Admin` & `Customer Service` saja) melalui `getOrderPaymentProof`.
  - `QA-015` (`code.gs`, `index.html`, `storefront.html`): menambahkan validasi panjang & format nomor WhatsApp (`isValidWhatsAppPhone` / `isValidWhatsAppPhone_`, 9–15 digit) di client dan `createOrder()`.
- **Perbaikan P2 Minor:**
  - `QA-003`, `QA-004`, `QA-005` (`index.html`): menambahkan konfirmasi *unsaved changes* / unggahan berjalan saat menutup modal produk (`closeAdminProductModal()`), menambahkan `#prod-form-hover-status`, serta mereset `#prod-form-image`, `#prod-form-image-file`, dan `#prod-form-clear-variant-images` di `openAddProductModal()`.
  - `QA-006` (`code.gs`, `index.html`): menaikkan batas default `getProducts()` saat `limit` tidak dikirim (500 item, paginasi eksplisit tetap didukung) dan memanggil `getProducts({ limit: 500 })` di storefront & admin.
  - `QA-007`, `QA-009 [SECURITY]`, `QA-016` (`index.html`): menolak `image/svg+xml`, `image/heic`/`heif`, dan format non-JPG/PNG/WebP di `compressImageToBase64()`, menambahkan pratinjau langsung (`previewPaymentProofSelection`), kompresi client-side + batas 5 MB, pesan error eksplisit, serta sinkronisasi status `Bukti Diupload` di Lacak Pesanan.
  - `QA-008` (`index.html`): memperbarui cache lokal `COLLAB_EVENTS_JSON` saat simpan/hapus acara kolaborasi dan menambahkan pratinjau gambar pada U7 (`#collab-cover-preview`) dan U8 (`#cfg-lt-avatar-preview`).
  - `QA-010` (`index.html`): meningkatkan tinggi minimum tombol upload/modal ke `min-h-[44px]`, menambahkan `min-w-0`, dan mengubah grid Kontrol Fitur menjadi `lg:grid-cols-2` untuk menghilangkan overflow tablet `768px`.
  - `QA-017` (`index.html`): memperbaiki `TypeError` pada `openAdminShippingModal()` saat `#ship-form-courier` berupa `<input>` dan menghapus tanggal bawaan statis `"24:11:2026"`.
  - `QA-019` (`index.html`): membatasi aksi baris tabel produk admin dengan `canManageCatalog = isAdminSuperAdmin()` dan menambahkan `clearAdminConsoleDom()` saat logout/lock sesi.
  - `QA-020` (`index.html`): memperbarui opsi negara & catatan Jastip saat bahasa diubah ke `EN`, serta melengkapi `<label for>` aksesibel pada input checkout, U5, dan U10.
- **Perbaikan P3 Polish:**
  - `QA-011`, `QA-012`, `QA-018`, `QA-021` (`index.html`): mengganti ikon Linktree menjadi `text-current`, mengganti teks statis `19 Produk Terkurasi` menjadi `Memuat katalog...`, membersihkan/menyembunyikan badge hemat saat keranjang kosong, menyeragamkan label `Dikirim dari:`, serta mengaktifkan `preconnect` `crossorigin` + inisialisasi bridge lebih awal dan status koneksi login admin.
- **Verifikasi Lokal:** `node --test tests/store-integrity.test.cjs` lulus **15/15** (`pass 15, fail 0`), SHA-256 `index.html` dan `storefront.html` identik, dan `git diff --check` bersih.
- **Tindakan Pembersihan Produksi Tersisa (`test_data_log.md`):** Pemilik masih perlu menghapus manual 21 file uji `TEST-QA-20261216` di Google Drive (`CROOSFAITHDEVOTION_PRODUCTS` & `CROOSFAITHDEVOTION_PAYMENTS`) serta (opsional) membersihkan baris uji `INV-202612-002`, `INV-202612-003`, dan `RTR-202612-001` di Google Sheets sebelum/sesudah deploy produksi.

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
