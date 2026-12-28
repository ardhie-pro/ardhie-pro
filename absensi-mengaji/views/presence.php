<section class="camera-page" aria-labelledby="presence-title">
    <header class="camera-heading">
        <h1 id="presence-title">Presensi mengaji</h1>
        <p class="muted"><?= h(dateLabel($now)) ?></p>
    </header>

    <form id="presence-form" method="post" action="/presensi" enctype="multipart/form-data"
          data-auto-camera="<?= $saved ? '0' : '1' ?>">
        <?php csrfField() ?>
        <input type="hidden" name="day" value="<?= h($now->format('Y-m-d')) ?>">
        <input type="hidden" name="latitude">
        <input type="hidden" name="longitude">
        <div class="camera-stage">
            <video id="camera-preview" autoplay playsinline muted hidden aria-label="Pratinjau kamera"></video>
            <img id="photo-preview" hidden alt="Foto bukti yang baru diambil">
            <div class="camera-placeholder" id="media-placeholder">
                <span class="camera-icon" aria-hidden="true"></span>
            </div>
            <div class="camera-controls">
                <button type="button" id="open-camera" class="button camera-control"><?= $saved ? 'Ambil foto lagi' : 'Buka kamera' ?></button>
                <button type="button" id="take-photo" class="button camera-shutter" hidden>Ambil foto</button>
                <label class="button camera-control" id="native-camera" hidden>
                    <input class="visually-hidden" id="camera-file" type="file" accept="image/*" capture="user">
                    Kamera HP
                </label>
            </div>
        </div>
        <p id="photo-status" class="camera-status" role="status"></p>
        <noscript><p class="muted">Aktifkan JavaScript untuk mengambil foto dan lokasi.</p></noscript>

        <section id="after-photo" class="card capture-details" hidden aria-labelledby="event-title">
            <fieldset class="presence-options">
                <legend id="event-title">Pilih jenis presensi</legend>
                <div class="presence-choices">
                    <label>
                        <input type="radio" class="visually-hidden" name="event" value="masuk" required>
                        <span>Masuk</span>
                    </label>
                    <label>
                        <input type="radio" class="visually-hidden" name="event" value="pulang" required>
                        <span>Pulang</span>
                    </label>
                </div>
            </fieldset>

            <div id="participant-step" hidden>
                <?php if ($name !== ''): ?>
                    <div id="saved-name" class="saved-name">
                        <div><span>Nama santri</span><strong><?= h($name) ?></strong></div>
                        <button type="button" id="change-name" class="button button--secondary button--small" aria-label="Ganti nama santri">Ganti</button>
                    </div>
                <?php endif ?>
                <label id="participant-entry" class="participant-entry" <?= $name !== '' ? 'hidden' : '' ?>>
                    Nama lengkap santri
                    <input name="name" required minlength="2" maxlength="100" value="<?= h($name) ?>" autocomplete="name">
                </label>
            </div>

            <div class="capture-location">
                <p id="location-status" role="status">Mencari alamat…</p>
                <button type="button" id="get-location" class="button button--secondary button--small" hidden>Ambil ulang GPS</button>
                <?php if (setting('geoapify_key', '') !== '' || photonUrl() !== null): ?>
                    <small class="geo-credit">
                        Alamat dari
                        <?php if (setting('geoapify_key', '') !== ''): ?>
                            <a href="https://www.geoapify.com/" target="_blank" rel="noopener">Geoapify</a> dan
                        <?php endif ?>
                        <?php if (photonUrl() !== null): ?>
                            <a href="https://github.com/komoot/photon" target="_blank" rel="noopener">Photon</a> dan
                        <?php endif ?>
                        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>.
                    </small>
                <?php endif ?>
            </div>

            <details class="capture-note">
                <summary>Tambah catatan</summary>
                <textarea name="note" aria-label="Catatan presensi" rows="2" maxlength="1000"></textarea>
            </details>
            <button type="submit" id="send-presence" class="button button--primary" disabled>Simpan presensi</button>
        </section>
    </form>
    <div class="camera-links"><a href="/keterangan">Izin atau sakit</a></div>
</section>
