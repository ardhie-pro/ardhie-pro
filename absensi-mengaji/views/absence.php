<section class="card absence-card">
    <h1>Izin atau sakit</h1>
    <form id="absence-form" method="post" action="/keterangan" enctype="multipart/form-data" class="fields">
        <?php csrfField() ?>
        <input type="hidden" name="day" value="<?= h($today) ?>">
        <label>Nama lengkap santri
            <input name="name" required minlength="2" maxlength="100" value="<?= h($name) ?>" autocomplete="name">
        </label>
        <label>Status
            <select name="status" required>
                <option value="">Pilih status</option>
                <?php foreach (['Izin', 'Sakit'] as $option): ?>
                    <option <?= ($absence['status'] ?? null) === $option ? 'selected' : '' ?>><?= h($option) ?></option>
                <?php endforeach ?>
            </select>
        </label>
        <label id="doctor-letter-field" class="doctor-letter-field">
            Surat dokter <span class="muted">(opsional)</span>
            <input name="doctor_letter" type="file" accept="application/pdf,image/jpeg,image/png"
                   aria-describedby="doctor-letter-help" data-max-size="<?= DOCTOR_LETTER_LIMIT ?>">
            <small id="doctor-letter-help" class="muted">Untuk status Sakit. PDF, JPG, atau PNG, maksimal 5 MB.</small>
        </label>
        <label>Catatan
            <textarea name="note" rows="2" maxlength="1000"><?= h($absence['note'] ?? '') ?></textarea>
        </label>
        <button class="button button--primary" type="submit">Simpan keterangan</button>
    </form>
</section>
