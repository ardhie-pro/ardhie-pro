<?php
$event = $record ? 'pulang' : 'masuk';
$canRecord = !$record || ($record['status'] === 'Hadir' && $record['time_out'] === null);
?>
<section class="hero">
    <div class="hero-content">
        <p class="eyebrow">Presensi hari ini</p>
        <h1><?= $name !== '' ? 'Assalamu’alaikum, ' . h($name) : 'Presensi mengaji' ?></h1>
        <p><?= h(dateLabel($now)) ?> <span class="dot-divider" aria-hidden="true">·</span> <?= h(zoneLabel($now)) ?></p>
    </div>
    <div class="hero-side">
        <span>Status hari ini</span>
        <?php statusBadge($record['status'] ?? null) ?>
    </div>
</section>

<div class="presence-grid">
    <?php if ($canRecord): ?>
        <section class="card capture-card">
            <h2>Isi presensi</h2>
            <p class="muted">Tulis nama lengkap, lalu ambil foto dan lokasi saat mengaji.</p>
            <form id="presence-form" method="post" action="/presensi" enctype="multipart/form-data" class="fields">
                <?php csrfField() ?>
                <input type="hidden" name="day" value="<?= h($now->format('Y-m-d')) ?>">
                <input type="hidden" name="latitude">
                <input type="hidden" name="longitude">
                <div class="form-row">
                    <label>Nama lengkap santri
                        <input name="name" required minlength="2" maxlength="100" value="<?= h($name) ?>" autocomplete="off">
                    </label>
                    <label>Jenis presensi
                        <select name="event">
                            <option value="masuk" <?= $event === 'masuk' ? 'selected' : '' ?>>Absen masuk</option>
                            <option value="pulang" <?= $event === 'pulang' ? 'selected' : '' ?>>Absen pulang</option>
                        </select>
                    </label>
                </div>
                <div class="media-panel">
                    <video id="camera-preview" autoplay playsinline muted hidden aria-label="Pratinjau kamera"></video>
                    <img id="photo-preview" hidden alt="Foto bukti sebelum dikirim">
                    <div class="media-placeholder" id="media-placeholder">
                        <span class="camera-icon" aria-hidden="true"></span>
                        <span>Foto bukti kehadiran</span>
                    </div>
                </div>
                <div class="capture-actions">
                    <button type="button" id="open-camera" class="button button--secondary">Buka kamera</button>
                    <button type="button" id="take-photo" class="button button--secondary" hidden>Ambil foto</button>
                    <label class="button button--secondary" id="native-camera" hidden>
                        <input class="visually-hidden" id="camera-file" type="file" accept="image/*" capture="user">
                        Foto lewat perangkat
                    </label>
                    <button type="button" id="get-location" class="button button--secondary">Ambil lokasi GPS</button>
                </div>
                <div class="capture-feedback">
                    <span id="photo-status" role="status"></span>
                    <span id="location-status" role="status">Lokasi belum diambil.</span>
                </div>
                <small class="geo-credit">
                    <?php if (!reverseGeocodingEnabled()): ?>
                        Admin perlu mengatur layanan pencarian alamat jalan.
                    <?php endif ?>
                    <?php if (setting('geoapify_key', '') !== ''): ?>
                        Alamat dari <a href="https://www.geoapify.com/" target="_blank" rel="noopener">Geoapify</a>.
                    <?php endif ?>
                    <?php if (photonUrl() !== null): ?>
                        Data alamat dari <a href="https://github.com/komoot/photon" target="_blank" rel="noopener">Photon</a> dan <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>.
                    <?php endif ?>
                </small>
                <label>Catatan <span class="muted">(opsional)</span>
                    <textarea name="note" rows="2" maxlength="1000"></textarea>
                </label>
                <button type="submit" id="send-presence" class="button button--primary" disabled>Simpan presensi <span aria-hidden="true">→</span></button>
                <noscript><p class="muted">Aktifkan JavaScript untuk memakai kamera dan lokasi GPS.</p></noscript>
            </form>
        </section>
    <?php else: ?>
        <section class="card attendance-result">
            <h2><?= $record['status'] === 'Hadir' ? 'Presensi selesai' : 'Keterangan tercatat' ?></h2>
            <p class="muted">Lihat detail presensi ini di riwayat.</p>
            <div class="capture-actions">
                <a href="/riwayat" class="button button--secondary">Buka riwayat <span aria-hidden="true">→</span></a>
                <a href="/?peserta=baru" class="button button--secondary">Isi untuk nama lain</a>
            </div>
        </section>
    <?php endif ?>

    <section class="card clock-card">
        <div class="clock-heading">
            <h2>Jam presensi</h2>
            <a href="/riwayat">Riwayat <span aria-hidden="true">↗</span></a>
        </div>
        <dl class="clock-values">
            <div><dt>Jam datang</dt><dd><?= h(hourLabel($record['time_in'] ?? null)) ?></dd></div>
            <div><dt>Jam pulang</dt><dd><?= h(hourLabel($record['time_out'] ?? null)) ?></dd></div>
        </dl>
        <?php if (!empty($record['note'])): ?>
            <p class="note-text"><?= h($record['note']) ?></p>
        <?php endif ?>
        <?php if (!$record || in_array($record['status'], ['Izin', 'Sakit'], true)): ?>
            <details class="absence">
                <summary><?= $record ? 'Ubah keterangan' : 'Ajukan izin atau sakit' ?></summary>
                <form method="post" action="/keterangan" class="fields">
                    <?php csrfField() ?>
                    <input type="hidden" name="day" value="<?= h($now->format('Y-m-d')) ?>">
                    <label>Nama lengkap santri
                        <input name="name" required minlength="2" maxlength="100" value="<?= h($name) ?>" autocomplete="off">
                    </label>
                    <label>Status
                        <select name="status" required>
                            <option value="">Pilih status</option>
                            <?php foreach (['Izin', 'Sakit'] as $option): ?>
                                <option <?= ($record['status'] ?? null) === $option ? 'selected' : '' ?>><?= h($option) ?></option>
                            <?php endforeach ?>
                        </select>
                    </label>
                    <label>Catatan
                        <textarea name="note" rows="2" maxlength="1000"><?= h($record['note'] ?? '') ?></textarea>
                    </label>
                    <button class="button button--secondary" type="submit">Simpan keterangan</button>
                </form>
            </details>
        <?php endif ?>
    </section>

</div>
