# Catatan Revisi Pre-production

**Tanggal:** 10 Desember 2026
**Status:** Revisi disetujui dan diterapkan pada workspace lokal.

## Perubahan

- `index.html` menjadi halaman status GitHub Pages, memakai `logo.webp` sebagai logo, favicon, dan gambar Open Graph.
- `storefront.html` dipisahkan sebagai runtime HTML Service Apps Script. Tanpa `google.script.run`, ia berhenti dengan pesan backend diperlukan dan tidak menjalankan mock API.
- `code.gs` menampilkan gerbang status pre-production untuk akses publik. Runtime storefront hanya terbuka lewat `?admin=1` selama `PREPRODUCTION_MODE` aktif. `createOrder` ditolak secara server-side sampai mode diubah secara eksplisit setelah UAT.
- Backend tidak lagi mengembalikan sukses tiruan untuk unggah Drive atau uji provider. Tarif Jastip harus dikonfigurasi; tarif tiruan tidak ditampilkan sebagai hasil quote.
- `setup.gs` dan initializer tertanam di `code.gs` hanya menambah konfigurasi netral. Tidak ada seed produk, varian, kampanye, kupon, pelanggan, order, retur, atau event.
- `sw.js` membersihkan cache dan service worker PWA lama. Halaman status juga menjalankan pembersihan agar browser tidak terus menampilkan storefront cache.
- `README.md`, `PRD.md`, dan `AGENTS.md` diperbarui agar status pre-production menjadi sumber kebenaran dan tidak meminta mock atau seed transaksi.
- `robots.txt`, `sitemap.xml`, dan `llms.txt` hanya menyatakan halaman status pre-production.

## Verifikasi

- Pemeriksaan statis memastikan tidak ada `MockDB` atau `executeMockApi` di `storefront.html`.
- Pemeriksaan teks sumber untuk seed sample dan keberhasilan simulasi backend dilakukan; pemeriksaan lanjutan tercatat pada respons penyelesaian.
- Perubahan hanya ada di workspace lokal. Tidak ada commit, push GitHub, deploy Apps Script, atau penulisan/penghapusan Google Sheets pada revisi ini.

## Batas sebelum publikasi

- Perubahan GitHub Pages dan Apps Script belum live sampai dipublikasikan dan deployment Web App diperbarui.
- Row lama pada spreadsheet yang disalin tetap dipertahankan dan belum disahkan sebagai data resmi. Pemilik perlu meninjau catalog, Settings, promo, pesanan, pelanggan, retur, dan event lama sebelum UAT.
- `PREPRODUCTION_MODE` harus tetap `TRUE` selama UAT. Setelah data resmi dan alur nyata diverifikasi, pemilik dapat mematikannya melalui Settings untuk membuka storefront runtime.
