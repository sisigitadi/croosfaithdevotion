# Revisi Produksi Domain Utama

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
