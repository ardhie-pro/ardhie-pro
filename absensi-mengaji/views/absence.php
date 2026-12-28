<section class="card absence-card">
    <h1>Izin atau sakit</h1>
    <form method="post" action="/keterangan" class="fields">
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
        <label>Catatan
            <textarea name="note" rows="2" maxlength="1000"><?= h($absence['note'] ?? '') ?></textarea>
        </label>
        <button class="button button--primary" type="submit">Simpan keterangan</button>
    </form>
</section>
