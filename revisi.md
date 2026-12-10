# Catatan Revisi Pre-production

**Tanggal:** 10 Desember 2026
**Status:** Storefront pre-production terbuka untuk uji klien dan sudah diterbitkan.

## Perubahan

- `index.html` mengarahkan pengunjung domain ke storefront publik `?view=home` di Apps Script. Logo, favicon, dan OG preview tetap memakai `logo.webp`.
- `storefront.html` dipisahkan sebagai runtime HTML Service Apps Script. Tanpa `google.script.run`, ia berhenti dengan pesan backend diperlukan dan tidak menjalankan mock API.
- `code.gs` menyajikan storefront kepada pengunjung umum. `?admin=1` tetap membuka login admin yang dijaga RBAC. `CROOSFAITH_CLIENT_TEST_MODE` mengunci `createOrder` secara server-side.
- Banner pre-production dan tombol Uji Checkout memberi tahu klien bahwa katalog/keranjang bisa diuji, tetapi pesanan tidak ditulis ke Google Sheets.
- Backend tidak lagi mengembalikan sukses tiruan untuk unggah Drive atau uji provider. Tarif Jastip harus dikonfigurasi; tarif tiruan tidak ditampilkan sebagai hasil quote.
- `setup.gs` dan initializer tertanam di `code.gs` hanya menambah konfigurasi netral. Tidak ada seed produk, varian, kampanye, kupon, pelanggan, order, retur, atau event.
- `sw.js` membersihkan cache dan service worker PWA lama. Halaman status juga menjalankan pembersihan agar browser tidak terus menampilkan storefront cache.
- `README.md`, `PRD.md`, dan `AGENTS.md` diperbarui agar status pre-production menjadi sumber kebenaran dan tidak meminta mock atau seed transaksi.
- `robots.txt`, `sitemap.xml`, dan `llms.txt` diperbarui untuk menggambarkan storefront test terbuka dan transaksi yang tetap terkunci.

## Verifikasi

- Pemeriksaan statis memastikan tidak ada `MockDB` atau `executeMockApi` di `storefront.html`.
- Pemeriksaan teks sumber untuk seed sample dan keberhasilan simulasi backend dilakukan; pemeriksaan lanjutan tercatat pada respons penyelesaian.
- Empat file runtime (`appsscript.json`, `code.gs`, `setup.gs`, `storefront.html`) tersinkron ke Script ID croosfaithdevotion. Deployment Web App yang sama diperbarui ke versi 4.
- `createOrder` terkunci server-side selama `CROOSFAITH_CLIENT_TEST_MODE`, meskipun baris Settings lama bernilai berbeda.
- Workflow GitHub Pages untuk commit `56e0e61` selesai dengan status sukses.
- Browser membuka domain dan beralih ke Web App route `?view=home`; banner pre-production dan katalog tampil untuk uji klien.
- URL domain, Web App, dan aset `logo.webp` merespons HTTP 200. Google Sheets tidak ditulis atau dibersihkan.
- Google Sheets tidak ditulis atau dibersihkan.

## Batas sebelum transaksi produksi

- Browser menampilkan 19 produk dan konfigurasi lama dari Sheet. Karena Sheet adalah salinan AryaStore yang belum diaudit, pemilik perlu mengesahkan katalog, kontak, tarif, kebijakan, dan klaim storefront sebelum mengirim tautan ke klien eksternal.
- Klien dapat menguji etalase, keranjang, dan validasi checkout. Test order tidak disimpan; buka order creation hanya setelah pemilik menyetujui UAT produksi dan meninjau data, stok, ongkir, pembayaran, serta hak akses.
