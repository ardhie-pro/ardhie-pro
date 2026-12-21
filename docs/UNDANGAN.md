# Dane & Nadia — Lima Tema

Lima undangan dengan susunan terinspirasi dari Timeless Snapshot: panel foto tetap di kiri, isi bergulir di kanan, dan satu kolom untuk ponsel. Implementasi TypeScript + Canvas tanpa CSS.

| Jalur | Tema | Musik original |
| --- | --- | --- |
| `/1` | Emerald Garden — hijau dan daun emas | Evergreen Waltz |
| `/2` | Rose Romance — pink dan kelopak | Petals for You |
| `/3` | Royal Navy — biru malam dan bintang | Under the Same Stars |
| `/4` | Sunset Terracotta — jingga dan matahari | A Golden Promise |
| `/5` | Lavender Dream — ungu dan bulan | Moonlit Reverie |

Klik **Buka Undangan** untuk memulai musik. Tersedia tombol jeda/putar musik. Saat tema lain diputar di tab berbeda, musik tab sebelumnya berhenti agar tidak bertumpuk. Musik tidak berbunyi sebelum undangan dibuka. Lima loop instrumental berdurasi 51,2 detik dibuat dengan `npm run music`; tidak memerlukan layanan audio eksternal.

## Menjalankan

```sh
npm install
npm run dev
```

Buka `http://127.0.0.1:5188/1` sampai `/5`. Tombol pilihan tema juga tersedia pada setiap undangan.

```sh
npm run build
npm run preview
```

Build menghasilkan `dist/1/index.html` sampai `dist/5/index.html`, sehingga tautan langsung bekerja pada hosting statis. Root membuka tema 1. Untuk hosting pada subdirektori, atur environment `BASE_PATH`, misalnya `/ardhie-pro/`. Semua URL aset mengikuti base tersebut. Workflow `.github/workflows/wedding-pages.yml` menerbitkan build pada GitHub Pages menggunakan base `/ardhie-pro/`.

## Mengubah data

Edit `src/config.ts` untuk nama, tanggal, jam, orang tua, lokasi dan tema. Waktu serta lokasi awal masih contoh. Kalender mengambil tanggal dari konfigurasi yang sama. Nama tamu dapat disertakan: `/1?kepada=Rina%20dan%20Keluarga`.

RSVP dan ucapan merupakan demo lokal yang disimpan di browser dengan kunci `timeless-responses`, belum dikirim ke server. Informasi rekening kado belum diisi. Gerakan mengikuti preferensi reduced motion; video dapat diaktifkan melalui kontrol Latar video pada desktop.

Foto demo dan referensi desain berasal dari https://www.wevitation.com/demo/timeless-snapshot. URL sumber tercatat di `public/timeless/SOURCES.txt`. Ganti foto dengan foto pasangan klien sebelum diterbitkan sebagai undangan sebenarnya. Video bunga oleh David Roberts / Pexels: https://www.pexels.com/video/white-flowers-swaying-on-the-wind-5071860/ dan video ombak oleh ArtHouse Studio / Pexels: https://www.pexels.com/video/aerial-view-of-ocean-waves-4631568/. Musik original tercatat di `public/music/CREDITS.txt`.

Lima desain awal sudah digantikan oleh koleksi ini. README profil GitHub yang sudah ada tetap dipertahankan.
