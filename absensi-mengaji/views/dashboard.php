<header class="hero">
    <div class="hero-content">
        <p class="eyebrow">Dashboard admin</p>
        <h1>Rekap kehadiran</h1>
        <p><?= $mode === 'harian' ? h(dateLabel($day)) : h(MONTHS[(int) $month->format('n')] . ' ' . $month->format('Y')) ?></p>
    </div>
    <a class="button button--light" href="/admin/santri">Kelola santri <span aria-hidden="true">→</span></a>
</header>
<div class="report-toolbar">
    <nav class="tabs" aria-label="Periode rekap">
        <a href="/admin?tanggal=<?= h($day) ?>" <?= $mode === 'harian' ? 'aria-current="page"' : '' ?>>Harian</a>
        <a href="/admin?rekap=bulanan&amp;bulan=<?= h($mode === 'harian' ? substr($day, 0, 7) : $month->format('Y-m')) ?>" <?= $mode === 'bulanan' ? 'aria-current="page"' : '' ?>>Bulanan</a>
    </nav>
    <form class="period-form" action="/admin" method="get">
        <?php if ($mode === 'harian'): ?>
            <label for="report-period">Tanggal</label>
            <input id="report-period" type="date" name="tanggal" value="<?= h($day) ?>" required>
        <?php else: ?>
            <input type="hidden" name="rekap" value="bulanan">
            <label for="report-period">Bulan</label>
            <input id="report-period" type="month" name="bulan" value="<?= h($month->format('Y-m')) ?>" required>
        <?php endif ?>
        <button class="button button--secondary button--small" type="submit">Tampilkan</button>
    </form>
</div>

<dl class="metrics">
    <?php foreach ($counts as $status => $total): ?>
        <div class="card metric">
            <dt><?php statusBadge($status) ?></dt>
            <dd><?= h($total) ?></dd>
        </div>
    <?php endforeach ?>
</dl>

<section class="card table-card" aria-labelledby="report-title">
    <div class="table-title">
        <h2 id="report-title"><?= $mode === 'harian' ? 'Daftar kehadiran santri' : 'Rekap per santri' ?></h2>
        <span class="muted"><?= count($records) ?> santri</span>
    </div>
    <?php if (!$records): ?>
        <div class="empty"><p>Belum ada santri.</p><a href="/admin/santri">Tambah santri →</a></div>
    <?php else: ?>
        <div class="table-scroll" tabindex="0" role="region" aria-label="Tabel rekap kehadiran">
        <?php if ($mode === 'harian'): ?>
            <table>
                <thead><tr><th scope="col">Nama santri</th><th scope="col">Status</th><th scope="col">Masuk</th><th scope="col">Pulang</th><th scope="col">Catatan</th></tr></thead>
                <tbody>
                <?php foreach ($records as $record): ?>
                    <tr>
                        <th scope="row"><?= h($record['name']) ?></th>
                        <td><?php statusBadge($record['status']) ?></td>
                        <td><?php $suffix = 'in'; $event = 'masuk'; require __DIR__ . '/evidence.php' ?></td>
                        <td><?php $suffix = 'out'; $event = 'pulang'; require __DIR__ . '/evidence.php' ?></td>
                        <td class="note-cell">
                            <?php if ($record['note'] !== null && $record['note'] !== ''): ?>
                                <p class="note-text"><?= h($record['note']) ?></p>
                            <?php endif ?>
                            <?php if ($record['doctor_letter_id'] !== null): ?>
                                <a class="doctor-letter-link" href="/surat-dokter/<?= h($record['doctor_letter_id']) ?>">Unduh surat dokter</a>
                            <?php endif ?>
                            <?php if ($record['status'] !== 'Hadir' && $day <= $today): ?>
                                <details class="row-editor">
                                    <summary>Atur status <span class="visually-hidden"><?= h($record['name']) ?></span></summary>
                                    <form method="post" action="/admin/status" class="fields">
                                        <?php csrfField() ?>
                                        <input type="hidden" name="santri" value="<?= h($record['santri_id']) ?>">
                                        <input type="hidden" name="day" value="<?= h($day) ?>">
                                        <label>Status
                                            <select name="status">
                                            <?php foreach (['Belum tercatat', ...ABSENCE_STATUSES] as $option): ?>
                                                <option <?= ($record['status'] ?? 'Belum tercatat') === $option ? 'selected' : '' ?>><?= h($option) ?></option>
                                            <?php endforeach ?>
                                            </select>
                                        </label>
                                        <label>Catatan
                                            <textarea name="note" maxlength="1000" rows="2"><?= h($record['note']) ?></textarea>
                                        </label>
                                        <button class="button button--secondary button--small" type="submit">Simpan</button>
                                    </form>
                                </details>
                            <?php elseif (empty($record['note'])): ?>
                                <span class="muted">—</span>
                            <?php endif ?>
                        </td>
                    </tr>
                <?php endforeach ?>
                </tbody>
            </table>
        <?php else: ?>
            <table>
                <thead><tr><th scope="col">Nama santri</th><th scope="col">Hadir</th><th scope="col">Izin</th><th scope="col">Sakit</th><th scope="col">Tidak hadir</th></tr></thead>
                <tbody>
                <?php foreach ($records as $record): ?>
                    <tr>
                        <th scope="row"><?= h($record['name']) ?></th>
                        <td><?= h($record['hadir']) ?></td>
                        <td><?= h($record['izin']) ?></td>
                        <td><?= h($record['sakit']) ?></td>
                        <td><?= h($record['absen']) ?></td>
                    </tr>
                <?php endforeach ?>
                </tbody>
            </table>
        <?php endif ?>
        </div>
    <?php endif ?>
</section>
