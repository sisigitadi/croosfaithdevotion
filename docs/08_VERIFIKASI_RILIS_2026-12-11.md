# Verifikasi Rilis Croosfaith Devotion

Tanggal rilis 11 Desember 2026

## Rilis

- Apps Script diperbarui ke deployment versi 27.
- GitHub Pages diperbarui pada commit `6687da0`.
- Build dan deployment GitHub Pages untuk commit tersebut berstatus berhasil.
- Halaman utama dan `/staff/` merespons dengan HTTP 200.

## Pemeriksaan produksi tanpa menulis data

- Beranda bio menampilkan katalog sebagai tindakan utama.
- Tautan katalog membuka produk, detail produk dimuat, dan tombol kembali mengembalikan pembeli ke katalog.
- Endpoint publik berhasil memuat konfigurasi dan katalog. Respons publik tidak menyertakan kunci PIN, akun staf, atau nama folder Drive.
- Antarmuka halaman utama dan staf tidak menampilkan tautan yang membuka Google Apps Script.
- Manifest staf, ikon 192 dan 512 piksel, serta mode aplikasi mandiri dapat dimuat.
- Tidak ada pesanan, perubahan stok, atau pengaturan ongkir produksi yang ditulis saat verifikasi.

## Uji browser dan backend terisolasi

- Ponsel 390 × 844, tampilan setara pembesaran 200% pada lebar CSS 683 piksel, tablet 768 × 1024, dan desktop 1366 × 768.
- Browser Chromium dengan pengaturan kurangi gerakan aktif.
- Alur bio, katalog, detail, refresh, kembali, pemilihan varian, stok habis, keranjang, dan estimasi ongkir.
- Halaman staf sebelum pemasangan, pemasangan dibatalkan, peluncuran mandiri dari ikon, dan panduan iPhone.
- Menu peran Customer Service serta izin server untuk Super Admin, Store Manager, dan Customer Service.
- Backend memakai data fiktif terisolasi untuk tarif lama sebelum aktivasi, tarif baru dalam negeri dan luar negeri, berat 1 kg dan di atas 1 kg, beberapa barang, tarif nol, perubahan tarif saat checkout, dan riwayat pesanan.
- Sesi diuji untuk logout, kedaluwarsa, pencabutan atau perubahan akun, rotasi PIN, serta pembatasan percobaan masuk.
- Kegagalan koneksi katalog menampilkan status kesalahan tanpa kesalahan JavaScript halaman.

Uji browser menggunakan viewport dan user agent simulasi. Perangkat iPhone, Android, dan komputer fisik belum diuji. Uji backend memakai penyimpanan tiruan. Pengujian transaksi langsung melalui pembayaran produksi belum dilakukan.

## Tindakan pemilik

Rotasi PIN Super Admin menunggu pembatasan izin spreadsheet oleh pemilik. Setelah perubahan akses diterapkan, PIN perlu diganti agar sesi lama dicabut.
