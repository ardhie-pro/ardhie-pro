<?php
function statusClass(?string $status): string
{
    return match ($status) {
        'Hadir' => 'present',
        'Izin' => 'permission',
        'Sakit' => 'sick',
        'Tidak Hadir' => 'absent',
        default => 'pending',
    };
}

function statusBadge(?string $status): void
{
    echo '<span class="status status--' . statusClass($status) . '">' . h($status ?? 'Belum tercatat') . '</span>';
}
?>
<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#12392e">
    <title><?= h($title) ?> · Absensi Mengaji</title>
    <link rel="stylesheet" href="/assets/app.css">
    <?php if ($view === 'presence'): ?>
        <script src="/assets/presensi.js" defer></script>
    <?php elseif ($view === 'absence'): ?>
        <script src="/assets/keterangan.js" defer></script>
    <?php endif ?>
</head>
<body class="<?= in_array($view, ['presence', 'history', 'absence'], true) ? 'participant-page' : '' ?>">
    <header class="topbar">
        <div class="shell topbar-inner">
            <a class="brand" href="<?= isset($user) ? '/admin' : '/' ?>" aria-label="Beranda Absensi Mengaji">
                <span class="brand-mark" aria-hidden="true"></span>
                <span>Absensi Mengaji</span>
            </a>
            <nav class="nav" aria-label="Navigasi utama">
                <?php if (isset($user)): ?>
                    <a href="/admin" <?= $view === 'dashboard' ? 'aria-current="page"' : '' ?>>Rekap</a>
                    <a href="/admin/santri" <?= $view === 'students' ? 'aria-current="page"' : '' ?>>Santri</a>
                    <a href="/">Form santri</a>
                    <form method="post" action="/keluar">
                        <?php csrfField() ?>
                        <button class="logout" type="submit">Keluar</button>
                    </form>
                <?php else: ?>
                    <?php if ($view !== 'presence'): ?><a href="/">Presensi</a><?php endif ?>
                    <a href="/riwayat" <?= $view === 'history' ? 'aria-current="page"' : '' ?>>Riwayat</a>
                <?php endif ?>
            </nav>
        </div>
    </header>
    <main class="shell main <?= $view === 'login' ? 'main--login' : '' ?>">
        <?php if ($notification): ?>
            <div class="notice notice--<?= h($notification[1]) ?>" role="<?= $notification[1] === 'error' ? 'alert' : 'status' ?>">
                <?= h($notification[0]) ?>
            </div>
        <?php endif ?>
        <?php require __DIR__ . '/' . $view . '.php' ?>
    </main>
</body>
</html>
