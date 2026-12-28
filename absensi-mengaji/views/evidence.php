<?php $evidenceTime = $record['time_' . $suffix] ?>
<?php if ($evidenceTime === null): ?>
    <span class="muted">—</span>
<?php else: ?>
    <?php $evidence = evidencePath($record['id'], $event) ?>
    <div class="evidence">
        <a href="<?= h($evidence) ?>" target="_blank" rel="noopener" aria-label="Buka foto absen <?= h($event) ?>">
            <img class="evidence-thumb" src="<?= h($evidence) ?>" loading="lazy" width="48" height="48" alt="Foto absen <?= h($event) ?>">
        </a>
        <div>
            <time datetime="<?= h(str_replace(' ', 'T', $evidenceTime)) ?>"><?= h(hourLabel($evidenceTime)) ?></time>
            <a class="map-link" href="<?= h(mapLink($record['lat_' . $suffix], $record['lng_' . $suffix])) ?>" target="_blank" rel="noopener"
               title="Buka titik GPS di peta"><?= h($record['location_' . $suffix] ?: 'Buka peta') ?> <span aria-hidden="true">↗</span></a>
            <?php if ($record['geocoded_' . $suffix]): ?>
                <small class="geo-credit"><a href="https://www.geoapify.com/" target="_blank" rel="noopener">Geoapify</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></small>
            <?php endif ?>
        </div>
    </div>
<?php endif ?>
