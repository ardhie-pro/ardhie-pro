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

function nameFrom(string $name): string
{
    $name = preg_replace('/\h+/u', ' ', $name) ?? '';
    $name = trim($name);
    if (!preg_match('/\A[^\p{C}]{2,100}\z/u', $name) || !preg_match('/\p{L}/u', $name)) {
        throw new InputError('Isi nama lengkap santri dengan 2–100 karakter.');
    }
    return $name;
}

function matchingParticipant(string $name): ?int
{
    $matches = query(
        "SELECT id FROM users WHERE role = 'santri' AND name = ? ORDER BY id LIMIT 2",
        [$name]
    )->fetchAll(PDO::FETCH_COLUMN);
    if (count($matches) > 1) {
        throw new InputError('Nama ini dipakai lebih dari satu santri. Minta admin membedakan nama di daftar santri.');
    }
    return isset($matches[0]) ? (int) $matches[0] : null;
}

function participantId(string $name): int
{
    $existing = matchingParticipant($name);
    if ($existing !== null) {
        return $existing;
    }
    query(
        "INSERT INTO users (name, role) VALUES (?, 'santri') ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)",
        [$name]
    );
    return (int) db()->lastInsertId();
}

function secureCookie(): bool
{
    return filter_var(setting('secure_cookie', false), FILTER_VALIDATE_BOOL)
        || (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');
}

function browserToken(bool $create = false): ?string
{
    $token = field($_COOKIE, 'absensi_browser');
    if (!preg_match('/\A[a-f0-9]{64}\z/', $token)) {
        if (!$create) {
            return null;
        }
        $token = $_SESSION['presence_browser'] ??= bin2hex(random_bytes(32));
    }
    if ($create) {
        setcookie('absensi_browser', $token, [
            'expires' => time() + 90 * 86400,
            'path' => '/',
            'secure' => secureCookie(),
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
        $_COOKIE['absensi_browser'] = $token;
    }
    return hash('sha256', $token);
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
        'secure' => secureCookie(),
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
    $user = query("SELECT * FROM users WHERE id = ? AND role = 'admin'", [$_SESSION['user_id']])->fetch();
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
    $user = query("SELECT id, password_hash FROM users WHERE username = ? AND role = 'admin'", [strtolower($username)])->fetch();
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
