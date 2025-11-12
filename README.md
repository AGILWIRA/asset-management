# Asset Management (HTML + Tailwind + JS)

Mini prototype sistem manajemen asset (front-end only). Fitur:

- Input asset manual (form) dengan total investasi
- Input liquiditas saat ini (untuk tracking nilai bersih)
- Import asset dari Excel (.xlsx) menggunakan SheetJS
- Lihat detail asset dalam modal
- Download laporan Excel lengkap (semua asset + ringkasan)
- Menyimpan data di localStorage (browser)
- Menampilkan total investasi, liquiditas, dan nilai bersih

Cara pakai

1. Buka `index.html` di browser (double-click atau buka lewat Live Server).
2. Isi form di kiri lalu klik "Tambah" untuk menyimpan asset.
3. Untuk import, gunakan tombol "Import dari Excel" setelah memilih file.
4. Untuk mendapatkan template upload, klik "Download Template Excel".
5. Klik "Lihat" pada baris asset untuk melihat detail dan download satu asset sebagai Excel.

Catatan teknis

- Menggunakan Tailwind CDN untuk styling (cepat demo).
- Menggunakan SheetJS (xlsx.full) dari CDN untuk parsing & export Excel.
- Data disimpan di localStorage key `am_assets_v1`.
- Untuk produksi, pindahkan fungsi penyimpanan/validasi ke server.

Kolom Excel yang dikenali

- name, category, quantity, unitPrice, date, notes

Kolom Excel yang dikenali (revisi):

- name, category, totalInvestment, date, notes

Jika Anda ingin fitur tambahan (filter, export PDF, sinkronisasi server, auth), beri tahu saya dan saya tambahkan.
