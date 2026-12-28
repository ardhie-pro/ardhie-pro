<?php

declare(strict_types=1);

require dirname(__DIR__) . '/app/bootstrap.php';
require dirname(__DIR__) . '/app/location.php';
require dirname(__DIR__) . '/app/attendance.php';
require dirname(__DIR__) . '/app/doctor-letter.php';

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
            redirect('/admin');
        }
        if ($method === 'POST') {
            $password = is_string($_POST['password'] ?? null) ? $_POST['password'] : '';
            if (!signIn(field($_POST, 'username'), $password)) {
                throw new InputError('Username atau kata sandi salah.');
            }
            redirect('/admin');
        }
        screen('login', ['title' => 'Masuk admin']);
    }
    if ($path === '/keluar' && $method === 'POST') {
        $_SESSION = [];
        session_regenerate_id(true);
        redirect('/masuk');
    }
    if ($method === 'GET' && preg_match('~\A/foto/([1-9][0-9]*)/(masuk|pulang)\z~', (string) $path, $photo)) {
        showPhoto($user, (int) $photo[1], $photo[2]);
    }
    if ($method === 'GET' && preg_match('~\A/surat-dokter/([1-9][0-9]*)\z~', (string) $path, $document)) {
        downloadDoctorLetter($user, (int) $document[1]);
    }
    if ($path === '/admin' || str_starts_with((string) $path, '/admin/')) {
        if (!$user) {
            redirect('/masuk');
        }
        $back = '/admin';
        require dirname(__DIR__) . '/app/admin.php';
    }
    if ($path === '/' && $method === 'GET') {
        $participant = rememberedParticipant();
        $saved = isset($_SESSION['presence_saved']);
        unset($_SESSION['presence_saved']);
        screen('presence', ['title' => 'Presensi', 'now' => $now, 'name' => $participant['name'] ?? '', 'saved' => $saved]);
    }
    if ($method === 'POST' && $path === '/lokasi') {
        reverseLocation();
    }
    if ($path === '/keterangan') {
        $back = '/keterangan';
        if ($method === 'GET') {
            $participant = rememberedParticipant();
            $absence = $participant === null ? false : query(
                "SELECT status, note FROM attendance WHERE user_id = ? AND day = ? AND browser_token = ? AND status IN ('Izin', 'Sakit')",
                [$participant['id'], $today, browserToken()]
            )->fetch();
            screen('absence', ['title' => 'Izin atau sakit', 'today' => $today, 'name' => $participant['name'] ?? '', 'absence' => $absence]);
        }
    }
    if ($method === 'POST' && in_array($path, ['/presensi', '/keterangan'], true) && field($_POST, 'day') !== $today) {
        throw new InputError('Tanggal sudah berganti. Isi kembali presensi hari ini.');
    }
    if ($method === 'POST' && $path === '/presensi') {
        recordPresence($now);
        redirect('/');
    }
    if ($method === 'POST' && $path === '/keterangan') {
        $status = field($_POST, 'status');
        if (!in_array($status, ['Izin', 'Sakit'], true)) {
            throw new InputError('Pilih status Izin atau Sakit.');
        }
        $name = nameFrom(field($_POST, 'name'));
        $note = noteFrom(field($_POST, 'note'));
        $letter = doctorLetterUpload($status, $_FILES['doctor_letter'] ?? []);
        $database = db();
        $database->beginTransaction();
        try {
            $id = participantId($name);
            setAbsence($id, $today, $status, $note, browserToken(true));
            if ($letter !== null) {
                saveDoctorLetter($id, $today, $letter);
            }
            $database->commit();
        } catch (Throwable $error) {
            if ($database->inTransaction()) {
                $database->rollBack();
            }
            throw $error;
        }
        flash($letter === null ? 'Status kehadiran tersimpan.' : 'Status sakit dan surat dokter tersimpan.');
        $_SESSION['presence_user_id'] = $id;
        redirect('/riwayat');
    }
    if ($method === 'GET' && $path === '/riwayat') {
        $records = [];
        $page = $lastPage = 1;
        $browser = browserToken();
        if ($browser !== null) {
            $count = (int) query('SELECT COUNT(*) FROM attendance WHERE browser_token = ?', [$browser])->fetchColumn();
            $lastPage = max(1, (int) ceil($count / 20));
            $page = min($lastPage, max(1, (int) field($_GET, 'halaman')));
            $records = query(
                'SELECT a.id, u.name, a.day, a.status, a.note, a.time_in, a.time_out, a.lat_in, a.lng_in, a.lat_out, a.lng_out,
                        a.location_in, a.location_out, a.location_source_in, a.location_source_out,
                        d.attendance_id AS doctor_letter_id
                 FROM attendance a JOIN users u ON u.id = a.user_id
                 LEFT JOIN doctor_letters d ON a.status = \'Sakit\' AND d.attendance_id = a.id
                 WHERE a.browser_token = ? ORDER BY a.day DESC, a.id DESC LIMIT 20 OFFSET ?',
                [$browser, ($page - 1) * 20]
            )->fetchAll();
        }
        screen('history', compact('records', 'page', 'lastPage') + ['title' => 'Riwayat']);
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
