<?php $evidenceTime = $record['time_' . $suffix] ?>
<?php if ($evidenceTime === null): ?>
    <span class="muted">—</span>
<?php else: ?>
    <?php $evidence = evidencePath($record['id'], $event) ?>
    <?php $place = namedLocation((string) $record['location_' . $suffix]) ?>
    <div class="evidence">
        <a href="<?= h($evidence) ?>" target="_blank" rel="noopener" aria-label="Buka foto absen <?= h($event) ?>">
            <img class="evidence-thumb" src="<?= h($evidence) ?>" loading="lazy" width="48" height="48" alt="Foto absen <?= h($event) ?>">
        </a>
        <div>
            <time datetime="<?= h(str_replace(' ', 'T', $evidenceTime)) ?>"><?= h(hourLabel($evidenceTime)) ?></time>
            <a class="map-link" href="<?= h(mapLink($record['lat_' . $suffix], $record['lng_' . $suffix])) ?>" target="_blank" rel="noopener"
               title="Buka lokasi di peta"><?= h($place ?? 'Buka peta') ?> <span aria-hidden="true">↗</span></a>
            <?php if ((int) $record['location_source_' . $suffix] === LOCATION_GEOAPIFY): ?>
                <small class="geo-credit"><a href="https://www.geoapify.com/" target="_blank" rel="noopener">Geoapify</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></small>
            <?php elseif ((int) $record['location_source_' . $suffix] === LOCATION_PHOTON): ?>
                <small class="geo-credit"><a href="https://github.com/komoot/photon" target="_blank" rel="noopener">Photon</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></small>
            <?php elseif ((int) $record['location_source_' . $suffix] === LOCATION_BOUNDARIES): ?>
                <small class="geo-credit"><a href="https://www.geoboundaries.org/" target="_blank" rel="noopener">geoBoundaries</a> · BPS</small>
            <?php endif ?>
        </div>
    </div>
<?php endif ?>
