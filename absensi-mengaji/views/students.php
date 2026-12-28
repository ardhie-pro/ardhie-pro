<header class="page-heading">
    <h1>Kelola santri</h1>
    <p class="muted">Kelola nama yang digunakan pada presensi.</p>
</header>
<div class="students-grid">
    <section class="card">
        <h2>Tambah santri</h2>
        <form method="post" action="/admin/santri" class="fields">
            <?php csrfField() ?>
            <label>Nama lengkap santri <input name="name" required minlength="2" maxlength="100" autocomplete="off"></label>
            <button type="submit" class="button button--primary">Simpan nama <span aria-hidden="true">→</span></button>
        </form>
    </section>
    <section class="card table-card" aria-labelledby="students-title">
        <div class="table-title"><h2 id="students-title">Daftar santri</h2><span class="muted"><?= count($santri) ?> santri</span></div>
        <?php if (!$santri): ?>
            <div class="empty"><p>Belum ada nama santri.</p></div>
        <?php else: ?>
            <ul class="student-list">
                <?php foreach ($santri as $student): ?>
                    <li>
                        <details>
                            <summary>
                                <strong><?= h($student['name']) ?></strong>
                                <span class="edit-label">Ubah</span>
                            </summary>
                            <form method="post" action="/admin/santri" class="fields">
                                <?php csrfField() ?>
                                <input type="hidden" name="santri" value="<?= h($student['id']) ?>">
                                <label>Nama lengkap santri <input name="name" required minlength="2" maxlength="100" value="<?= h($student['name']) ?>"></label>
                                <button class="button button--secondary" type="submit">Simpan perubahan</button>
                            </form>
                        </details>
                    </li>
                <?php endforeach ?>
            </ul>
        <?php endif ?>
    </section>
</div>
