# Kapten Oyen Live

Web app interaktif untuk live TikTok. Komentar penonton ("aku mau jadi petani") dijawab Kapten Oyen,
gift memicu hujan emoji, follow muncul sebagai notifikasi.

## Jalankan di komputer
    npm install
    npm start
Buka http://localhost:3000, isi username TikTok yang sedang LIVE, tekan "Mulai terhubung".
Tekan "Coba mode demo" untuk mencoba tanpa live.

## Pasang di HP (jadi seperti aplikasi)
Install PWA butuh alamat HTTPS, jadi deploy dulu ke hosting Node.js (Render, Railway, Fly.io, dll):
- Build command: npm install
- Start command: npm start
Buka alamat hosting di Chrome HP > menu titik tiga > "Tambahkan ke layar utama" / "Instal aplikasi".

## Siaran
Buka app di PC dan tangkap jendelanya dengan OBS atau TikTok LIVE Studio.
Di HP, pakai opsi berbagi layar TikTok kalau akunmu punya (cek di menu LIVE).

## Catatan
- Pakai library tidak resmi tiktok-live-connector; bisa terkena batas atau berubah sewaktu-waktu.
- Ganti daftar jabatan di array JOBS (public/index.html) dan daftar kata kasar di BAD.
