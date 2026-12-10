# Revisi Produksi Domain Utama

Tanggal: 10 Desember 2026. Disetujui langsung melalui instruksi go live production.

- Storefront lengkap kembali pada domain utama, tanpa redirect navigasi.
- Ditambahkan koneksi `bridge.html` dan dispatcher server dengan daftar operasi eksplisit, validasi origin dan channel, serta session/RBAC untuk admin.
- Pembuatan order dibuka dengan validasi server yang sudah ada. Order sukses ditulis ke Sheets dan mengurangi stok riil.
- Setup tidak dijalankan dan tidak ada penghapusan data Sheet.
- UI dan dokumen diselaraskan dengan status production; audit data bisnis masih dapat berlanjut.
