# Dane & Nadia — Original + 5 Konsep

Timeless krem-sepia dipertahankan di `/original`, dengan foto kiri tetap dan kolom undangan kanan.

Atas pilihan pengguna, kelima konsep baru juga memakai panel foto tetap di kiri dan kolom sempit di kanan yang dirancang seperti layar HP. Pada layar ponsel hanya kolom undangan yang ditampilkan. Konsep di dalam kolom kanan tetap berbeda: koran, taman, film, kartu pos, dan galeri seni. Sampul menyesuaikan tinggi layar agar tombol pembuka terlihat.

| Jalur | Konsep | Komposisi |
| --- | --- | --- |
| `/original` | Timeless Original | Krem-sepia, dua panel seperti referensi yang disetujui |
| `/1` | The Wedding Post | Jadwal dua kolom di awal, artikel bergulir, album monokrom |
| `/2` | The Secret Garden | Profil berselang-seling di jalur vertikal, kartu acara lengkung |
| `/3` | A Film Called Forever | Empat bab dengan navigasi tombol, panah keyboard, atau usap pada layar sentuh |
| `/4` | Postcards from Bali | Tab Perjalanan, Acara, dan Foto pada kartu pos |
| `/5` | The Art of Us | Galeri interaktif di awal, dengan pintasan ke jadwal |

Semua memakai TypeScript dan Canvas tanpa CSS. Musik dimulai setelah tombol pembuka diklik. Tersedia jeda/putar; musik di tab sebelumnya berhenti ketika tema lain diputar.

## Menjalankan

`npm install`, lalu `npm run dev`. Buka http://127.0.0.1:5188/original atau /1 sampai /5.

`npm run build` memeriksa tipe dan membuat folder dist dengan halaman langsung untuk keenam jalur. `npm run preview` menjalankan hasil build. Hosting subdirektori memakai environment BASE_PATH. Workflow GitHub Pages memakai /ardhie-pro/ dan menerbitkan situs saat main diperbarui.

Data pasangan: src/config.ts. Konsep baru: src/concepts.ts dan src/concept-config.ts. Original terpisah di src/timeless.ts agar tetap dipertahankan. Parameter kepada mengatur nama tamu, misalnya /1?kepada=Rina.

Tanggal dan lokasi masih contoh. Kalender menggunakan data konfigurasi yang sama. RSVP dan ucapan hanya disimpan di browser, belum dikirim ke server. Kunci penyimpanan: dane-nadia-responses untuk konsep baru; timeless-responses untuk Original.

Lima konsep baru memakai 20 foto Pexels baru, empat foto berbeda untuk setiap konsep. Tidak ada foto demo Wevitation pada lima konsep baru. Kredit: public/concepts/credits.json dan public/concepts/SOURCES.md. Unduh ulang melalui node scripts/new-photos.mjs. Foto stok adalah contoh visual, bukan pernyataan identitas sebagai Dane dan Nadia.

Foto Original mengikuti https://www.wevitation.com/demo/timeless-snapshot; sumber: public/timeless/SOURCES.txt. Ganti foto contoh dengan foto pasangan klien sebelum publikasi sebagai undangan sebenarnya. Lisensi foto baru: https://www.pexels.com/license/.

Lima musik instrumental original dibuat melalui npm run music. Kredit: public/music/CREDITS.txt. README profil GitHub yang sudah ada dipertahankan.
