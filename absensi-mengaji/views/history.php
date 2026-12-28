<header class="page-heading">
    <h1>Riwayat presensi</h1>
    <p class="muted">Presensi yang dicatat lewat browser ini.</p>
</header>
<section class="card table-card" aria-label="Riwayat absensi">
    <?php if (!$records): ?>
        <div class="empty"><p>Belum ada presensi yang tercatat.</p><a href="/">Buka presensi hari ini →</a></div>
    <?php else: ?>
        <div class="table-scroll" tabindex="0" role="region" aria-label="Tabel riwayat presensi">
            <table>
                <thead><tr><th scope="col">Nama santri</th><th scope="col">Tanggal</th><th scope="col">Status</th><th scope="col">Masuk</th><th scope="col">Pulang</th><th scope="col">Catatan</th></tr></thead>
                <tbody>
                    <?php foreach ($records as $record): ?>
                        <tr>
                            <th scope="row"><?= h($record['name']) ?></th>
                            <td><?= h(dateLabel($record['day'])) ?></td>
                            <td><?php statusBadge($record['status']) ?></td>
                            <td><?php $suffix = 'in'; $event = 'masuk'; require __DIR__ . '/evidence.php' ?></td>
                            <td><?php $suffix = 'out'; $event = 'pulang'; require __DIR__ . '/evidence.php' ?></td>
                            <td class="note-cell"><p class="note-text"><?= h($record['note'] !== '' ? $record['note'] : '—') ?></p></td>
                        </tr>
                    <?php endforeach ?>
                </tbody>
            </table>
        </div>
    <?php endif ?>
</section>
<?php if ($lastPage > 1): ?>
    <nav class="pagination" aria-label="Halaman riwayat">
        <?php if ($page > 1): ?><a href="/riwayat?halaman=<?= $page - 1 ?>">← Sebelumnya</a><?php endif ?>
        <span>Halaman <?= $page ?> dari <?= $lastPage ?></span>
        <?php if ($page < $lastPage): ?><a href="/riwayat?halaman=<?= $page + 1 ?>">Berikutnya →</a><?php endif ?>
    </nav>
<?php endif ?>
