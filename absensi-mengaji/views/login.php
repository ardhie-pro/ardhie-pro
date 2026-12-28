<div class="login-grid">
    <section class="login-intro">
        <div class="login-decoration" aria-hidden="true"></div>
        <div class="login-intro-text">
            <span class="eyebrow">Presensi santri</span>
            <h1>Absensi<br>Mengaji</h1>
            <p>Catat waktu datang dan pulang, serta lihat riwayat kehadiran mengaji.</p>
        </div>
    </section>
    <section class="card login-card" aria-labelledby="login-title">
        <h2 id="login-title">Masuk ke akun</h2>
        <p class="muted">Gunakan akun dari pengelola kegiatan mengaji.</p>
        <form method="post" action="/masuk" class="fields">
            <?php csrfField() ?>
            <label>Username
                <input name="username" required maxlength="40" autocomplete="username" autocapitalize="none" spellcheck="false">
            </label>
            <label>Kata sandi
                <input name="password" type="password" required maxlength="72" autocomplete="current-password">
            </label>
            <button class="button button--primary" type="submit">Masuk <span aria-hidden="true">→</span></button>
        </form>
    </section>
</div>
