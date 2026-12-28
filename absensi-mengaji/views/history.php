<header class="page-heading">
    <h1>Riwayat presensi</h1>
    <p class="muted">Presensi yang dicatat lewat browser ini.</p>
</header>
<section aria-label="Riwayat absensi">
    <?php if (!$records): ?>
        <div class="card empty"><p>Belum ada presensi yang tercatat.</p><a href="/">Buka kamera presensi →</a></div>
    <?php else: ?>
        <ol class="history-list">
            <?php foreach ($records as $record): ?>
                <li class="card history-entry">
                    <header>
                        <div>
                            <h2><?= h($record['name']) ?></h2>
                            <time class="muted" datetime="<?= h($record['day']) ?>"><?= h(dateLabel($record['day'])) ?></time>
                        </div>
                        <?php statusBadge($record['status']) ?>
                    </header>
                    <?php if ($record['status'] === 'Hadir'): ?>
                        <dl class="history-events">
                            <div><dt>Masuk</dt><dd><?php $suffix = 'in'; $event = 'masuk'; require __DIR__ . '/evidence.php' ?></dd></div>
                            <div><dt>Pulang</dt><dd><?php $suffix = 'out'; $event = 'pulang'; require __DIR__ . '/evidence.php' ?></dd></div>
                        </dl>
                    <?php endif ?>
                    <?php if ($record['note'] !== ''): ?>
                        <p class="note-text"><?= h($record['note']) ?></p>
                    <?php endif ?>
                    <?php if ($record['doctor_letter_id'] !== null): ?>
                        <a class="doctor-letter-link" href="/surat-dokter/<?= h($record['doctor_letter_id']) ?>">Unduh surat dokter</a>
                    <?php endif ?>
                </li>
            <?php endforeach ?>
        </ol>
    <?php endif ?>
</section>
<?php if ($lastPage > 1): ?>
    <nav class="pagination" aria-label="Halaman riwayat">
        <?php if ($page > 1): ?><a href="/riwayat?halaman=<?= $page - 1 ?>">← Sebelumnya</a><?php endif ?>
        <span>Halaman <?= $page ?> dari <?= $lastPage ?></span>
        <?php if ($page < $lastPage): ?><a href="/riwayat?halaman=<?= $page + 1 ?>">Berikutnya →</a><?php endif ?>
    </nav>
<?php endif ?>
