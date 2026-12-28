# Absensi Mengaji

Aplikasi presensi santri dengan PHP murni dan MySQL. Santri mencatat jam masuk dan pulang, mengambil foto serta lokasi GPS, mengirim izin atau sakit, dan melihat riwayat sendiri. Admin mengelola akun, membuka foto dan peta lokasi, mencatat status tidak hadir, dan melihat rekap harian serta bulanan.

## Persiapan

- PHP 8.2 atau lebih baru dengan ekstensi `pdo_mysql` dan `gd` yang mendukung JPEG dan FreeType. Ekstensi `curl` diperlukan untuk alamat otomatis.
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
3. Jalankan perintah berikut dari folder `absensi-mengaji`. Simpan kata sandi acak yang dicetak, lalu pakai untuk masuk dan menambahkan akun santri. Untuk mereset kata sandi admin, gunakan `php bin/admin.php reset admin`.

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

- Setiap santri punya satu catatan per tanggal. Jam dan hari berasal dari server. Absen pulang tersedia setelah absen masuk pada tanggal yang sama.
- Foto masuk dan pulang diberi cap jam, hari, tanggal, serta nama tempat atau alamat. Foto disimpan di MySQL dan hanya bisa dibuka oleh pemilik presensi atau admin. Nama lokasi di riwayat dan rekap harian bisa diklik untuk melihat titik GPS di peta.
- Rekap harian menampilkan seluruh akun santri. Admin mengatur **Tidak Hadir** di kolom catatan. Entri **Belum tercatat** tidak dihitung sebagai **Tidak Hadir** dalam rekap bulanan.

## Nama lokasi otomatis

Buat API key [Geoapify](https://www.geoapify.com/get-started-with-maps-api/) lalu isi `geoapify_key` di `config.local.php`. Saat santri mengambil GPS, server mengirim titik lokasi ke Geoapify untuk mencari nama tempat atau alamat. Santri dapat menyunting hasilnya. Jika API key kosong atau pencarian gagal, santri bisa mengetik nama tempat setelah mengambil GPS.

Watermark memakai font Atkinson Hyperlegible dengan [SIL Open Font License](app/fonts/OFL.txt).
