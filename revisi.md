# Rencana Revisi Kesiapan Deploy

**Status:** Audit selesai. Atas permintaan deploy ke repository GitHub, hardening RPC lokal diterapkan dan source sedang disiapkan untuk publikasi. Apps Script live, GitHub Pages, dan DNS belum diubah. Temuan awal dibatasi ke source lokal, metadata/read-only Sheets, dan GET read-only ke URL Web App.

**Target dikonfirmasi pemilik:** Google Sheets dan Apps Script yang diberikan merupakan salinan AryaStore untuk croosfaithdevotion. Gunakan kedua salinan itu sebagai target croosfaithdevotion; tidak perlu membuat database atau project produksi baru. Source Apps Script aktif dan versi deploy tetap perlu diperiksa karena belum dapat dipastikan sama dengan source lokal.

## Ringkasan Keputusan

**Gunakan salinan Sheets dan Apps Script yang sudah diberikan. Source repository dapat dipublikasikan, tetapi jangan pakai halaman statis sebagai storefront transaksi.** Hardening RPC P0 sudah diterapkan lokal; perbaikan belum disinkronkan ke Apps Script live. Jika index SPA di-host langsung pada GitHub Pages, browser masuk MockDB sehingga order tidak masuk database.

Rekomendasi rilis pertama: gunakan salinan Apps Script yang diberikan sebagai runtime aplikasi karena halaman tersebut menggunakan `google.script.run`; gunakan salinan Sheets yang diberikan sebagai database produksi croosfaithdevotion. Perlakukan domain GitHub Pages sebagai landing/redirect sampai ada desain jembatan yang membuat domain utama menjalankan backend nyata. Jangan memublikasikan `index.html` SPA langsung sebagai storefront produksi.

Jika domain harus tetap terlihat di address bar selama aplikasi berjalan, perlu spike arsitektur terpisah untuk API lintas-origin atau iframe. Iframe memerlukan mitigasi clickjacking karena `doGet()` memakai `XFrameOptionsMode.ALLOWALL`; opsi ini belum aman untuk diterapkan tanpa perlindungan yang ditinjau.

## Temuan Audit

| Prioritas | Temuan | Bukti lokal / live | Dampak |
|---|---|---|---|
| P0 | RPC helper data/settings dan setup/seed tidak privat pada source saat audit. | `code.gs` dan `setup.gs`; kini helper pembaca data, migrasi, seed, serta callback menu diberi suffix `_` di source lokal. | Risiko tertutup di workspace; tetap terbuka pada deployment GAS sampai source tersebut disinkronkan dan versi live diperbarui. |
| P0 | Publikasi halaman statis memakai MockDB. | `index.html` mendeteksi `google.script.run`; cabang selain GAS menjalankan `executeMockApi()` dan data `MockDB`. | Di GitHub Pages, checkout, stok, login, dan perubahan admin hanya simulasi lokal, bukan transaksi Sheets. **Blocker rilis.** |
| P1 | Domain dan hosting belum aktif. | `CNAME` menunjuk domain; DNS lookup tidak menemukan A/AAAA; domain tidak merespons. GitHub API mengonfirmasi repository target kosong. | Belum ada sumber publik yang dapat disajikan di domain. |
| P1 | Frame GAS mengizinkan semua origin. | `code.gs:doGet()` menyetel `HtmlService.XFrameOptionsMode.ALLOWALL`. | Situs mana pun dapat mencoba membingkai halaman untuk clickjacking; risiko bertambah jika domain membungkus GAS dalam iframe. |
| P1 | Source tidak mengunci spreadsheet target dengan ID. | `getSpreadsheet()` memanggil `SpreadsheetApp.getActiveSpreadsheet()`; tidak ditemukan `openById()` atau konstanta ID target. | Belum dapat dibuktikan web app menulis ke spreadsheet yang diberikan. Verifikasi binding atau konfigurasi ID server-side diperlukan. |
| P1 | Aset statis tidak termasuk dalam sinkronisasi Apps Script. | `.claspignore` hanya memasukkan `appsscript.json`, `code.gs`, `setup.gs`, dan `index.html`; HTML merujuk favicon, manifest, ikon, dan OG memakai path aset relatif. | Aset dapat 404 ketika HTML berjalan di origin GAS kecuali semua referensi diarahkan ke host statis aktif atau disajikan inline. |
| P2 | Konfigurasi operasional belum lengkap. | RajaOngkir/Biteship dan email CS kosong; enam ID analytics/ads placeholder; belum ada akun staff tambahan. Super Admin PIN terkonfigurasi; nilainya tidak dibaca/disimpan. | Ongkir live dan email tidak tersedia; CS/staff, kanal bayar, dan metode ongkir fallback perlu disahkan sebelum order publik.
| P2 | Ada tab `Sheet1` kosong selain 10 tab skema. | Metadata spreadsheet dan pembacaan `Sheet1!A1:Z10` (hanya status terisi/tidak). | Tidak menghalangi deploy; dibiarkan utuh dan tidak dihapus otomatis.
| P2 | Source Apps Script aktif dan binding database belum dapat dibaca oleh konektor. | URL Web App merespons HTTP 200 dengan judul brand; Drive metadata untuk Script ID tidak tersedia. | Respons 200 membuktikan endpoint hidup, bukan bahwa source sama dengan lokal atau backend terhubung ke Sheet yang benar.

## Rencana Implementasi Setelah “OKE TERAPKAN”

### 1. Tutup permukaan RPC publik GAS

- Audit semua deklarasi fungsi top-level di `code.gs` dan `setup.gs`; bedakan endpoint publik yang diperlukan dari helper internal.
- Jadikan helper yang membaca seluruh tab, konfigurasi rahasia, utilitas spreadsheet, dan fungsi seed/migrasi sebagai fungsi private GAS (suffix `_`) atau pindahkan ke modul yang tidak callable dari HTML Service.
- Pastikan `setupDatabase()`, `seedDatabase()`, `menuSetupDatabase()`, dan `menuSeedDatabase()` hanya dapat dijalankan melalui alur pemilik yang disahkan di Google Sheets, bukan RPC anonim.
- Tambahkan pembatasan percobaan PIN dan pastikan respons login tidak mengungkap keberadaan PIN/akun.
- Verifikasi endpoint publik hanya mengembalikan whitelist yang dibutuhkan; endpoint admin wajib memakai session token server-side dan role binding.

### 2. Kunci target data dan aset

- Pastikan project GAS memang bound ke spreadsheet target; jika tidak, baca ID dari Script Properties dan buka spreadsheet secara eksplisit di backend.
- Tetapkan satu strategi host untuk favicon, ikon PWA, manifest, logo, dan OG image. Jangan mengandalkan path relatif GAS untuk file yang tidak ada di project Apps Script.
- Pertahankan `Sheet1` kosong sampai pemilik meminta pembersihan.

### 3. Tetapkan topologi hosting

- **Rilis aman/minimal:** Web App GAS menjadi URL aplikasi fungsional; domain dipakai sebagai landing/redirect dan asset host setelah GitHub Pages hidup. Jelaskan bahwa navigasi aplikasi berakhir di URL GAS.
- **Domain tetap di address bar:** desain API frontend-domain ke GAS atau wrapper iframe terlebih dahulu. Implementasi harus menghilangkan MockDB dari produksi, menguji perilaku browser/cookie/navigation, mengunci framing yang dipercaya, serta menguji SEO/OG dan PWA dari origin domain.
- GitHub Pages membutuhkan repository berisi source dan konfigurasi Pages; CNAME saja tidak menerbitkan situs. Untuk apex domain, tambah record DNS sesuai petunjuk GitHub Pages dan verifikasi sebelum mengaktifkan HTTPS.

### 4. Sinkronisasi dan rilis bertahap

- Tinjau seluruh 49 perubahan lokal sebelum staging; repository remote saat ini kosong dan branch lokal berisi source awal.
- Sebelum `clasp push`, tarik/arsipkan source project GAS dan bandingkan manifest/file remote. Dokumentasi `clasp` menyatakan `push` mengganti konten project online dengan file lokal yang lolos ignore.
- Setelah review, push source hanya dengan izin eksplisit terpisah; buat versi Apps Script baru dan perbarui deployment yang sama agar URL Web App tetap stabil. Jangan gunakan head/dev deployment untuk pengguna publik.
- Aktifkan Pages dan DNS hanya setelah P0 tutup dan mode hosting dipilih. Jangan mengubah DNS produksi selama audit ini.

### 5. Verifikasi dan rollback sebelum pelanggan diarahkan

- Minta izin sebelum uji tampilan browser localhost. Setelah disetujui, smoke test dilakukan pada URL staging/deployment: konfigurasi publik tanpa rahasia, katalog nyata dari Sheet, order dan pengurangan stok terkunci, validasi kupon/ongkir, bukti bayar dan pelacakan, otorisasi per role, upload Drive, manifest/PWA, favicon, serta OG root dan produk.
- Luluskan UAT dengan order uji yang ditandai dan dibersihkan hanya sesuai persetujuan pemilik data.
- Simpan versi GAS sebelumnya; rollback dengan mengarahkan deployment ke versi terdahulu. GitHub Pages rollback dengan revert ke commit publikasi sebelumnya.

## Berkas yang Akan Terdampak

| Berkas | Perubahan yang direncanakan |
|---|---|
| `code.gs` | Menutup helper RPC publik, mengamankan setup/seed, mengunci spreadsheet target, hardening login dan framing. |
| `setup.gs` | Menyelaraskan utilitas/private visibility dengan backend dan mempertahankan migrasi non-destruktif. |
| `index.html` | Mencegah MockDB menjadi mode produksi; menyelaraskan URL aset dan integrasi dengan topologi yang disetujui. |
| `appsscript.json` | Meninjau scope dan konfigurasi web app terhadap hak akses runtime yang benar-benar dibutuhkan. |
| `.claspignore`, `CNAME`, metadata Pages/DNS | Menyelaraskan file deploy dengan origin hosting yang dipilih. |
| `PRD.md`, `README.md`, `AGENTS.md` | Memperbarui arsitektur yang benar, langkah deploy, dan operasi rollback setelah implementasi. |

**Batas deploy saat ini:** source repository dapat dipublikasikan; jangan mengaktifkan GitHub Pages sebagai storefront atau menganggap Apps Script live sudah aman sampai source hardened disinkronkan dan URL staging diverifikasi. Push source tidak mengubah DNS maupun menerbitkan Apps Script.
