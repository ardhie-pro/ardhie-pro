<?php

declare(strict_types=1);

require dirname(__DIR__) . '/app/bootstrap.php';
require dirname(__DIR__) . '/app/location.php';
require dirname(__DIR__) . '/app/attendance.php';

$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$method = $_SERVER['REQUEST_METHOD'];
if ($method === 'GET' && in_array($path, ['/index.php', '/index.html'], true)) {
    redirect('/');
}
if (!in_array($method, ['GET', 'POST'], true)) {
    header('Allow: GET, POST');
    http_response_code(405);
    exit;
}

startWebSession();
$user = null;
$now = new DateTimeImmutable();
$today = $now->format('Y-m-d');
$back = '/';

try {
    if ($method === 'POST' && !hash_equals(csrf(), field($_POST, 'csrf'))) {
        http_response_code(403);
        screen('error', ['title' => 'Formulir kedaluwarsa', 'detail' => 'Buka ulang halaman lalu coba lagi.']);
    }
    $user = currentUser();
    if ($path === '/masuk') {
        $back = '/masuk';
        if ($user) {
            redirect($user['role'] === 'admin' ? '/admin' : '/');
        }
        if ($method === 'POST') {
            $password = is_string($_POST['password'] ?? null) ? $_POST['password'] : '';
            if (!signIn(field($_POST, 'username'), $password)) {
                throw new InputError('Username atau kata sandi salah.');
            }
            redirect('/');
        }
        screen('login', ['title' => 'Masuk']);
    }
    if (!$user) {
        redirect('/masuk');
    }
    if ($path === '/keluar' && $method === 'POST') {
        $_SESSION = [];
        session_regenerate_id(true);
        redirect('/masuk');
    }
    if ($method === 'GET' && preg_match('~\A/foto/([1-9][0-9]*)/(masuk|pulang)\z~', (string) $path, $photo)) {
        showPhoto($user, (int) $photo[1], $photo[2]);
    }
    if ($path === '/admin' || str_starts_with((string) $path, '/admin/')) {
        if ($user['role'] !== 'admin') {
            http_response_code(403);
            screen('error', ['user' => $user, 'title' => 'Akses terbatas']);
        }
        $back = '/admin';
        require dirname(__DIR__) . '/app/admin.php';
    }
    if ($path === '/' && $method === 'GET') {
        if ($user['role'] === 'admin') {
            redirect('/admin');
        }
        $record = query(
            'SELECT id, status, note, time_in, time_out FROM attendance WHERE user_id = ? AND day = ?',
            [$user['id'], $today]
        )->fetch();
        screen('presence', ['user' => $user, 'title' => 'Presensi', 'now' => $now, 'record' => $record]);
    }
    if ($user['role'] === 'santri') {
        if ($method === 'POST' && $path === '/lokasi') {
            reverseLocation();
        }
        if ($method === 'POST' && in_array($path, ['/presensi', '/keterangan'], true) && field($_POST, 'day') !== $today) {
            throw new InputError('Tanggal sudah berganti. Isi kembali presensi hari ini.');
        }
        if ($method === 'POST' && $path === '/presensi') {
            recordPresence($user['id'], $now);
            redirect('/');
        }
        if ($method === 'POST' && $path === '/keterangan') {
            setAbsence($user['id'], $today, field($_POST, 'status'), noteFrom(field($_POST, 'note')), false);
            redirect('/');
        }
        if ($method === 'GET' && $path === '/riwayat') {
            $count = (int) query('SELECT COUNT(*) FROM attendance WHERE user_id = ?', [$user['id']])->fetchColumn();
            $lastPage = max(1, (int) ceil($count / 20));
            $page = min($lastPage, max(1, (int) field($_GET, 'halaman')));
            $records = query(
                'SELECT id, day, status, note, time_in, time_out, lat_in, lng_in, lat_out, lng_out,
                        location_in, location_out, geocoded_in, geocoded_out
                 FROM attendance WHERE user_id = ? ORDER BY day DESC LIMIT 20 OFFSET ?',
                [$user['id'], ($page - 1) * 20]
            )->fetchAll();
            screen('history', compact('user', 'records', 'page', 'lastPage') + ['title' => 'Riwayat']);
        }
    }
    http_response_code(404);
    screen('error', ['user' => $user, 'title' => 'Halaman tidak ditemukan']);
} catch (InputError $error) {
    if ($method === 'POST') {
        flash($error->getMessage(), 'error');
        redirect($back);
    }
    http_response_code(400);
    screen('error', ['user' => $user, 'title' => 'Permintaan tidak valid', 'detail' => $error->getMessage()]);
} catch (Throwable $error) {
    error_log((string) $error);
    http_response_code(500);
    screen('error', ['user' => $user, 'title' => 'Aplikasi sedang bermasalah', 'detail' => 'Coba lagi atau hubungi pengelola aplikasi.']);
}
