<header class="page-heading">
    <h1>Kelola santri</h1>
    <p class="muted">Buat akun dan atur kata sandi peserta mengaji.</p>
</header>
<div class="students-grid">
    <section class="card">
        <h2>Tambah santri</h2>
        <form method="post" action="/admin/santri" class="fields">
            <?php csrfField() ?>
            <label>Nama santri <input name="name" required maxlength="100" autocomplete="off"></label>
            <label>Username <input name="username" required minlength="3" maxlength="40" pattern="[A-Za-z0-9._\-]{3,40}" autocomplete="off" autocapitalize="none" spellcheck="false"></label>
            <label>Kata sandi <input name="password" required minlength="12" maxlength="72" type="password" autocomplete="new-password"></label>
            <button type="submit" class="button button--primary">Buat akun <span aria-hidden="true">→</span></button>
        </form>
    </section>
    <section class="card table-card" aria-labelledby="students-title">
        <div class="table-title"><h2 id="students-title">Daftar santri</h2><span class="muted"><?= count($santri) ?> santri</span></div>
        <?php if (!$santri): ?>
            <div class="empty"><p>Akun yang dibuat akan muncul di sini.</p></div>
        <?php else: ?>
            <ul class="student-list">
                <?php foreach ($santri as $student): ?>
                    <li>
                        <details>
                            <summary>
                                <span><strong><?= h($student['name']) ?></strong><small class="muted">@<?= h($student['username']) ?></small></span>
                                <span class="edit-label">Ubah</span>
                            </summary>
                            <form method="post" action="/admin/santri" class="fields">
                                <?php csrfField() ?>
                                <input type="hidden" name="santri" value="<?= h($student['id']) ?>">
                                <label>Nama santri <input name="name" required maxlength="100" value="<?= h($student['name']) ?>"></label>
                                <label>Kata sandi baru <span class="muted">(opsional)</span>
                                    <input name="password" minlength="12" maxlength="72" type="password" autocomplete="new-password">
                                </label>
                                <button class="button button--secondary" type="submit">Simpan perubahan</button>
                            </form>
                        </details>
                    </li>
                <?php endforeach ?>
            </ul>
        <?php endif ?>
    </section>
</div>
