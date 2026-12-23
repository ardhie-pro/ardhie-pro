# Koleksi Undangan Dane & Nadia

Lima undangan diambil dari ZIP undangan-nikah-5-tema-lengkap dan memakai foto, lokasi contoh, serta animasi pembuka dari masing-masing tema. Nama pasangan diseragamkan menjadi Dane & Nadia. Original krem-sepia dapat dibuka melalui /1/ atau /original/.

| Jalur | Tema |
| --- | --- |
| / | Katalog tujuh tema |
| /lookbook/ | Panduan klien dengan tujuh pilihan undangan |
| /1/ | Original krem-sepia |
| /2/ | The Editorial |
| /3/ | Garden Romance |
| /4/ | Balinese Sunset |
| /5/ | Timeless Javanese dengan sampul foto geser |
| /6/ | Modern Love |
| /7/ | Floral Velvet dari desain Canva |

Halaman dan foto berada di public/collection. Logika animasi sumber berada di invitation.js. Kontrol musik dan penyesuaian susunan ditambahkan di src/collection-enhancements.ts dan dikompilasi saat build. Musik disimpan di public/music dan diputar ketika pengunjung menekan Buka undangan. Tanggal dan lokasi masih contoh, dan RSVP serta ucapan disimpan di browser. Parameter ?kepada=Nama%20Tamu mengisi nama penerima.

Isi lookbook ada di src/lookbook.ts. Klien bisa membuka contoh foto, memilih tema, dan menyalin ringkasan elemen. Tombol Lookbook di setiap undangan menuju halaman tema terkait.

Floral Velvet menyusun sembilan halaman dari layer transparan yang diekspor terpisah dari Canva. Amplop, segel, kertas surat, dekorasi, judul, dan potret dapat dianimasikan sendiri. Aset berada di `public/canva/layers`, posisi aslinya tercatat di `public/collection/index-canva-floral.html`, dan animasi ada di `src/canva-invitation.ts`. Untuk mengekspor ulang layer dari PDF versi ini, jalankan `python scripts/extract-canva-layers.py "Undangan Pernikahan.pdf"` dengan Pillow, pypdf, dan pypdfium2. Desain sumber mencantumkan 23 Januari 2027 pada Save the Date dan 8 Agustus 2026 pada detail acara.

Sampul Timeless Javanese memakai lima foto yang dapat digeser dengan sentuhan atau tombol panah. Foto contoh Jawa diambil oleh afiful huda dan tersedia dengan [lisensi Pexels](https://www.pexels.com/license/). Foto yang dipakai mencakup [potret dekat jendela](https://www.pexels.com/photo/29194858/), [potret berdua](https://www.pexels.com/photo/29194873/), [mempelai perempuan](https://www.pexels.com/photo/29194864/), [mempelai laki-laki](https://www.pexels.com/photo/29194868/), dan [potret akad](https://www.pexels.com/photo/29194870/).

Jalankan npm install dan npm run dev untuk mengedit. Jalankan npm run build dan npm run preview untuk memeriksa hasil produksi. Untuk salinan offline, salin dist/collection, dist/music, dan dist/timeless bersama-sama lalu buka collection/index.html di Edge.
