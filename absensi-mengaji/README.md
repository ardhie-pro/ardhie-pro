# Absensi Mengaji

Aplikasi presensi santri dengan PHP murni dan MySQL. Santri mengetik nama lengkap di halaman presensi tanpa akun, lalu mengambil foto dan lokasi atau mencatat izin dan sakit. Admin masuk dengan username dan kata sandi untuk mengelola nama santri, membuka foto serta peta, mencatat status tidak hadir, dan melihat rekap harian serta bulanan.

## Persiapan

- PHP 8.2 atau lebih baru dengan ekstensi `pdo_mysql`, `zlib`, dan `gd` yang mendukung JPEG dan FreeType. Ekstensi `curl` diperlukan jika memakai Geoapify untuk alamat jalan.
- MySQL 8 dan akses phpMyAdmin untuk mengimpor tabel.
- Apache 2.4 dengan `mod_rewrite` atau Nginx dengan PHP-FPM. Gunakan HTTPS untuk memberi browser akses ke kamera dan GPS. Pengujian di `localhost` atau `127.0.0.1` dapat memakai HTTP.
- Pastikan `upload_max_filesize` minimal `3M`, `post_max_size` minimal `4M`, dan batas unggahan server web juga minimal 4 MB.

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
php -S 127.0.0.1:8080 -t public router.php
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
client_max_body_size 4m;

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

- Halaman `/` adalah form santri. Nama yang baru digunakan otomatis masuk ke daftar santri. Jika nama sama, gunakan nama lengkap yang berbeda agar presensi tiap orang terpisah.
- Setiap santri punya satu catatan per tanggal. Jam dan hari berasal dari server. Gunakan browser yang sama untuk absen masuk, pulang, dan melihat riwayat. Riwayat dihubungkan ke browser lewat cookie yang berlaku 90 hari. Admin bisa membuka seluruh riwayat lewat rekap.
- Foto masuk dan pulang diberi cap jam, hari, tanggal, serta nama tempat atau alamat. Foto disimpan di MySQL dan dapat dibuka oleh admin atau browser yang mencatatnya. Nama lokasi di riwayat dan rekap harian bisa diklik untuk melihat titik GPS di peta.
- Rekap harian menampilkan seluruh nama santri. Admin mengatur **Tidak Hadir** di kolom catatan. Entri **Belum tercatat** tidak dihitung sebagai **Tidak Hadir** dalam rekap bulanan.

## Perbarui versi sebelumnya

Jika database sudah dibuat dari versi yang memakai akun santri, impor migrasi [001 presensi tanpa login](migrations/001-presensi-tanpa-login.sql) lalu [002 lokasi otomatis](migrations/002-lokasi-otomatis.sql) lewat phpMyAdmin pada database yang sama. Jalankan setiap migrasi satu kali. Untuk instalasi baru, impor `schema.sql` saja. Nama, akun admin, dan catatan sebelumnya tetap tersedia di dashboard admin.

## Nama lokasi otomatis

Tombol **Ambil lokasi GPS** mencari nama kota atau kabupaten otomatis memakai [data wilayah Indonesia](app/data/README.md) yang disertakan di proyek. Pencarian ini berlangsung di server aplikasi tanpa API key.

Jika diperlukan alamat jalan, isi `geoapify_key` di `config.local.php` dengan API key [Geoapify](https://www.geoapify.com/get-started-with-maps-api/). Saat fitur tersebut diaktifkan, server mengirim titik GPS ke Geoapify untuk mencari alamat jalan. Jika Geoapify tidak mengembalikan alamat, aplikasi mencari kota atau kabupaten dari data lokal.

Watermark memakai font Atkinson Hyperlegible dengan [SIL Open Font License](app/fonts/OFL.txt).
