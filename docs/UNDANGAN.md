# Koleksi Undangan Dane & Nadia

Lima undangan diambil dari ZIP undangan-nikah-5-tema-lengkap dan memakai foto, lokasi contoh, serta animasi pembuka dari masing-masing tema. Nama pasangan diseragamkan menjadi Dane & Nadia. Timeless Original tetap berada di /original/.

| Jalur | Tema |
| --- | --- |
| / | Katalog lima tema |
| /lookbook/ | Panduan klien, contoh foto dan pilihan elemen |
| /1/ | The Editorial |
| /2/ | Garden Romance |
| /3/ | Balinese Sunset |
| /4/ | Timeless Javanese dengan pendopo joglo 3D |
| /5/ | Modern Love |

Halaman dan foto berada di public/collection. Logika animasi sumber berada di invitation.js. Kontrol musik dan penyesuaian susunan ditambahkan di src/collection-enhancements.ts dan dikompilasi saat build. Musik disimpan di public/music dan diputar ketika pengunjung menekan Buka undangan. Tanggal dan lokasi masih contoh, dan RSVP serta ucapan disimpan di browser. Parameter ?kepada=Nama%20Tamu mengisi nama penerima.

Isi lookbook ada di src/lookbook.ts. Klien bisa membuka contoh foto, memilih tema, dan menyalin ringkasan elemen. Tombol Lookbook di setiap undangan menuju halaman tema terkait.

Adegan joglo dimodelkan di `src/joglo.ts` dengan Three.js. Ilustrasi `joglo-senja.jpg` tampil saat WebGL tidak tersedia atau pengunjung memilih untuk mengurangi gerakan. Foto contoh Jawa diambil oleh afiful huda dan tersedia dengan [lisensi Pexels](https://www.pexels.com/license/). Foto yang dipakai mencakup [potret dekat jendela](https://www.pexels.com/photo/29194858/), [potret berdua](https://www.pexels.com/photo/29194873/), [mempelai perempuan](https://www.pexels.com/photo/29194864/), [mempelai laki-laki](https://www.pexels.com/photo/29194868/), dan [potret akad](https://www.pexels.com/photo/29194870/).

Jalankan npm install dan npm run dev untuk mengedit. Jalankan npm run build dan npm run preview untuk memeriksa hasil produksi. Untuk salinan offline, salin dist/collection dan dist/music bersama-sama lalu buka collection/index.html di Edge.
