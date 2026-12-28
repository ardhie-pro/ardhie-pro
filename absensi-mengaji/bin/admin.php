<?php

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
require dirname(__DIR__) . '/app/bootstrap.php';

try {
    $action = $argv[1] ?? '';
    if (!in_array($action, ['buat', 'reset'], true) || !isset($argv[2])) {
        throw new InputError('Pemakaian: php bin/admin.php buat|reset username');
    }
    $username = usernameFrom($argv[2]);
    $password = 'A!' . bin2hex(random_bytes(12));
    $hash = passwordHash($password);
    if ($action === 'buat') {
        $saved = query(
            "INSERT INTO users (username, name, password_hash, role) VALUES (?, ?, ?, 'admin')
             ON DUPLICATE KEY UPDATE id = id",
            [$username, 'Administrator', $hash]
        );
    } else {
        $saved = query("UPDATE users SET password_hash = ? WHERE username = ? AND role = 'admin'", [$hash, $username]);
    }
    if ($saved->rowCount() !== 1) {
        throw new InputError($action === 'buat' ? 'Username sudah digunakan.' : 'Akun admin tidak ditemukan.');
    }
    echo "Username: $username\nKata sandi: $password\n";
} catch (Throwable $error) {
    fwrite(STDERR, $error->getMessage() . PHP_EOL);
    exit(1);
}
