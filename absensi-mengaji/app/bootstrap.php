<?php

declare(strict_types=1);

const STATUSES = ['Hadir', 'Izin', 'Sakit', 'Tidak Hadir'];
const ABSENCE_STATUSES = ['Izin', 'Sakit', 'Tidak Hadir'];
const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTHS = [
    1 => 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

date_default_timezone_set((string) setting('tz', 'Asia/Jakarta'));

final class InputError extends RuntimeException
{
}

function setting(string $key, string|bool $default): string|bool
{
    static $local;
    if ($local === null) {
        $file = dirname(__DIR__) . '/config.local.php';
        $local = is_file($file) ? require $file : [];
    }
    $environment = getenv('ABSENSI_' . strtoupper($key));
    return $environment === false ? ($local[$key] ?? $default) : $environment;
}

function db(): PDO
{
    static $db;
    if ($db instanceof PDO) {
        return $db;
    }

    $dsn = sprintf(
        'mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4',
        setting('db_host', '127.0.0.1'),
        (int) setting('db_port', '3306'),
        setting('db_name', 'absensi_mengaji')
    );
    return $db = new PDO(
        $dsn,
        (string) setting('db_user', 'absensi_mengaji'),
        (string) setting('db_password', ''),
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
            PDO::ATTR_TIMEOUT => 5,
        ]
    );
}

function query(string $sql, array $params = []): PDOStatement
{
    $statement = db()->prepare($sql);
    $statement->execute($params);
    return $statement;
}

function h(string|int|float|null $value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function field(array $source, string $key): string
{
    return is_string($source[$key] ?? null) ? trim($source[$key]) : '';
}

function requiredDay(string $day): string
{
    if (!preg_match('/\A[0-9]{4}-[0-9]{2}-[0-9]{2}\z/', $day)) {
        throw new InputError('Tanggal tidak valid.');
    }
    $parsed = DateTimeImmutable::createFromFormat('!Y-m-d', $day);
    if (!$parsed || $parsed->format('Y-m-d') !== $day || $day < '1000-01-01') {
        throw new InputError('Tanggal tidak valid.');
    }
    return $day;
}

function dateLabel(DateTimeInterface|string $value): string
{
    $date = is_string($value) ? new DateTimeImmutable($value) : $value;
    return DAYS[(int) $date->format('w')] . ', ' . $date->format('j') . ' '
        . MONTHS[(int) $date->format('n')] . ' ' . $date->format('Y');
}

function hourLabel(?string $value): string
{
    return $value === null ? '—' : substr($value, 11, 5);
}

function zoneLabel(DateTimeInterface $value): string
{
    return match ($value->getTimezone()->getName()) {
        'Asia/Jakarta', 'Asia/Pontianak' => 'WIB',
        'Asia/Makassar' => 'WITA',
        'Asia/Jayapura' => 'WIT',
        default => 'UTC' . $value->format('P'),
    };
}

function usernameFrom(string $username): string
{
    $username = strtolower($username);
    if (!preg_match('/\A[a-z0-9._-]{3,40}\z/', $username)) {
        throw new InputError('Username harus 3–40 karakter dan boleh memuat huruf, angka, titik, garis bawah, atau tanda hubung.');
    }
    return $username;
}

function passwordHash(string $password): string
{
    if (strlen($password) < 12 || strlen($password) > 72 || str_contains($password, "\0")) {
        throw new InputError('Kata sandi harus 12–72 byte.');
    }
    return password_hash($password, PASSWORD_DEFAULT);
}

function noteFrom(string $note): string
{
    if (strlen($note) > 4000 || !preg_match('/\A.{0,1000}\z/us', $note)) {
        throw new InputError('Catatan maksimal 1.000 karakter.');
    }
    return $note;
}

function startWebSession(): void
{
    header('Content-Security-Policy: default-src \'none\'; script-src \'self\'; style-src \'self\'; img-src \'self\' blob:; media-src \'self\' blob:; connect-src \'self\'; form-action \'self\'; frame-ancestors \'none\'; base-uri \'none\'');
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: no-referrer');
    header('Permissions-Policy: camera=(self), geolocation=(self), microphone=()');
    header('Cache-Control: no-store');
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    session_name('absensi_mengaji');
    session_set_cookie_params([
        'path' => '/',
        'secure' => filter_var(setting('secure_cookie', false), FILTER_VALIDATE_BOOL)
            || (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off'),
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

function csrf(): string
{
    return $_SESSION['csrf'] ??= bin2hex(random_bytes(32));
}

function csrfField(): void
{
    echo '<input type="hidden" name="csrf" value="' . h(csrf()) . '">';
}

function flash(string $message, string $kind = 'success'): void
{
    $_SESSION['flash'] = [$message, $kind];
}

function redirect(string $path): never
{
    header('Location: ' . $path, true, 303);
    exit;
}

function currentUser(): ?array
{
    if (!isset($_SESSION['user_id'])) {
        return null;
    }
    $user = query('SELECT * FROM users WHERE id = ?', [$_SESSION['user_id']])->fetch();
    if (!$user || !hash_equals($user['password_hash'], (string) ($_SESSION['password_hash'] ?? ''))) {
        unset($_SESSION['user_id'], $_SESSION['password_hash']);
        return null;
    }
    return $user;
}

function signIn(string $username, string $password): bool
{
    $now = time();
    $origin = $_SERVER['REMOTE_ADDR'] ?? 'local';
    $limit = query('SELECT attempts, expires FROM login_limits WHERE origin = ?', [$origin])->fetch();
    if ($limit && $limit['expires'] > $now && $limit['attempts'] >= 10) {
        throw new InputError('Terlalu banyak percobaan masuk. Coba lagi dalam beberapa menit.');
    }
    $user = query('SELECT id, password_hash FROM users WHERE username = ?', [strtolower($username)])->fetch();
    $hash = $user['password_hash'] ?? '$2y$10$H9L0I8qHj6KhTpfR8pkG1OMu/wiKYoZQ/eJhz1.f.4v2OV1Xuo2fK';
    if (strlen($password) <= 72 && password_verify($password, $hash) && $user) {
        query('DELETE FROM login_limits WHERE origin = ?', [$origin]);
        session_regenerate_id(true);
        $_SESSION = ['user_id' => $user['id'], 'password_hash' => $hash];
        return true;
    }

    query('DELETE FROM login_limits WHERE expires <= ?', [$now]);
    query(
        'INSERT INTO login_limits (origin, attempts, expires) VALUES (?, 1, ?)
         ON DUPLICATE KEY UPDATE attempts = attempts + 1',
        [$origin, $now + 300]
    );
    return false;
}

function screen(string $view, array $values = []): never
{
    extract($values, EXTR_SKIP);
    $notification = $_SESSION['flash'] ?? null;
    unset($_SESSION['flash']);
    require dirname(__DIR__) . '/views/layout.php';
    exit;
}
