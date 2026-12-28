# Absensi Mengaji

Aplikasi presensi santri dengan PHP murni dan MySQL. Santri mengetik nama lengkap di halaman presensi tanpa akun, lalu mengambil foto dan lokasi atau mencatat izin dan sakit. Admin masuk dengan username dan kata sandi untuk mengelola nama santri, membuka foto serta peta, mencatat status tidak hadir, dan melihat rekap harian serta bulanan.

## Persiapan

- PHP 8.2 atau lebih baru dengan ekstensi `pdo_mysql`, `curl`, `zlib`, `fileinfo`, dan `gd` yang mendukung JPEG dan FreeType.
- MySQL 8 dan akses phpMyAdmin untuk mengimpor tabel.
- Apache 2.4 dengan `mod_rewrite` atau Nginx dengan PHP-FPM. Gunakan HTTPS untuk memberi browser akses ke kamera dan GPS. Pengujian di `localhost` atau `127.0.0.1` dapat memakai HTTP.
- Pastikan `upload_max_filesize` minimal `5M`, `post_max_size` minimal `6M`, dan batas unggahan server web juga minimal 6 MB.

## Pasang database dan akun admin

```sh
git clone https://github.com/ardhie-pro/ardhie-pro.git
cd ardhie-pro/absensi-mengaji
```

1. Di phpMyAdmin, buat database `absensi_mengaji` dengan kolasi `utf8mb4_unicode_ci`. Pilih database tersebut, lalu buka **Import** dan unggah [schema.sql](schema.sql).
2. Salin [config.example.php](config.example.php) ke `config.local.php` dan isi host, port, nama database, username, dan kata sandi MySQL. Akun aplikasi memerlukan akses `SELECT`, `INSERT`, `UPDATE`, dan `DELETE` pada database. Di hosting yang menambahkan awalan pada nama database atau username, masukkan nama lengkapnya.
3. Jalankan perintah berikut dari folder `absensi-mengaji`. Simpan kata sandi acak yang dicetak untuk masuk di `/admin`. Untuk mereset kata sandi admin, gunakan `php bin/admin.php reset admin`.

```sh
php bin/admin.php buat admin
```

`config.local.php` diabaikan oleh Git. Zona waktu awal `Asia/Jakarta` (WIB). Tentukan `tz` sesuai lokasi mengaji sebelum mulai mencatat presensi.

## Jalankan

Untuk uji lokal dari folder aplikasi, jalankan perintah berikut dan buka [127.0.0.1:8080](http://127.0.0.1:8080).

```sh
php -d upload_max_filesize=5M -d post_max_size=6M -S 127.0.0.1:8080 -t public router.php
```

Untuk server produksi, arahkan document root domain atau subdomain ke **`ardhie-pro/absensi-mengaji/public`**. URL aplikasi menjadi `/masuk`, `/riwayat`, atau `/admin`. Simpan konfigurasi MySQL dan skrip CLI di folder aplikasi di luar document root.

**Apache 2.4.** Aktifkan `mod_rewrite`. Jika PHP sudah aktif untuk virtual host, pengaturan berikut mengizinkan aturan rute di `public/.htaccess`. Sesuaikan path dengan lokasi hasil clone.

```apache
DocumentRoot "/var/www/ardhie-pro/absensi-mengaji/public"
<Directory "/var/www/ardhie-pro/absensi-mengaji/public">
    Options FollowSymLinks
    AllowOverride FileInfo Indexes
    Require all granted
</Directory>
```

**Nginx.** Tambahkan pengaturan berikut di blok `server` HTTPS. Sesuaikan alamat socket dengan layanan PHP-FPM di server.

```nginx
root /var/www/ardhie-pro/absensi-mengaji/public;
index index.php;
client_max_body_size 6m;

location ~ /\. {
    deny all;
}

location / {
    try_files $uri /index.php?$query_string;
}

location = /index.php {
    include fastcgi_params;
    fastcgi_param SCRIPT_FILENAME $document_root/index.php;
    fastcgi_pass unix:/run/php/php8.2-fpm.sock;
}
```

Jika HTTPS diterminasi di reverse proxy, set `secure_cookie` ke `true` pada `config.local.php` agar cookie sesi selalu memakai atribut Secure.

## Cara presensi bekerja

- Halaman `/` langsung meminta akses kamera. Jika browser belum membukanya otomatis, ketuk **Buka kamera**. Ambil foto, pilih **Masuk** atau **Pulang**, lalu isi nama lengkap saat presensi pertama. Pencarian alamat berjalan setelah foto diambil.
- Setelah presensi tersimpan, nama diingat di browser yang sama dan muncul saat presensi berikutnya. Ketuk **Ganti** jika HP dipakai santri lain. Gunakan nama lengkap yang berbeda untuk masing-masing santri.
- Setiap santri punya satu catatan per tanggal. Gunakan browser yang sama untuk absen masuk, pulang, dan melihat **Riwayat** dari menu atas. Ingatan nama dan akses riwayat berlaku selama cookie perangkat aktif, hingga 90 hari sejak aktivitas presensi terakhir. Admin membuka rekap lengkap lewat `/admin`.
- Foto masuk dan pulang diberi cap jam, hari, tanggal, serta nama tempat atau alamat. Foto disimpan di MySQL dan dapat dibuka oleh admin atau browser yang mencatatnya. Nama lokasi di riwayat dan rekap harian bisa diklik untuk melihat titik GPS di peta.
- Saat mengirim keterangan **Sakit**, santri bisa melampirkan surat dokter PDF, JPG, atau PNG hingga 5 MB. Surat dapat diunduh dari riwayat di browser yang mencatatnya atau dari rekap harian admin.
- Rekap harian menampilkan seluruh nama santri. Admin mengatur **Tidak Hadir** di kolom catatan. Entri **Belum tercatat** tidak dihitung sebagai **Tidak Hadir** dalam rekap bulanan.

## Perbarui versi sebelumnya

Untuk database yang sudah terpasang, impor migrasi yang belum dijalankan lewat phpMyAdmin pada database yang sama. Urutannya [001 presensi tanpa login](migrations/001-presensi-tanpa-login.sql), [002 lokasi otomatis](migrations/002-lokasi-otomatis.sql), lalu [003 surat dokter](migrations/003-surat-dokter.sql). Untuk instalasi baru, impor `schema.sql` saja.

## Nama lokasi otomatis

Tombol **Ambil lokasi GPS** mencari alamat jalan otomatis. Foto menampilkan nama jalan beserta nomor, kelurahan atau kecamatan, kota, provinsi, dan kode pos sesuai kelengkapan data peta. Jika penyedia belum memetakan nama jalan di titik GPS, tombol simpan menunggu hasil pencarian ulang. [Data wilayah Indonesia](app/data/README.md) digunakan untuk melengkapi kota atau kabupaten saat hasil alamat jalan belum menyertakannya.

Di `config.local.php`, isi `geoapify_key` dengan API key [Geoapify](https://www.geoapify.com/get-started-with-maps-api/) atau isi `photon_url` dengan URL [server Photon](https://github.com/komoot/photon) yang Anda kelola. Jika keduanya diisi, aplikasi mencoba Geoapify lebih dulu. Server aplikasi mengirim titik GPS ke penyedia yang dikonfigurasi untuk mencari alamat jalan.

Untuk pratinjau dengan pemakaian sesekali, `photon_url` bisa diisi dengan `https://photon.komoot.io`. Gunakan Geoapify atau server Photon sendiri untuk presensi rutin. [Ketentuan server demo Photon](https://github.com/komoot/photon#demo-server).

Watermark memakai font Atkinson Hyperlegible dengan [SIL Open Font License](app/fonts/OFL.txt).
