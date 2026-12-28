<?php

declare(strict_types=1);

function evidencePath(int $id, string $event): string
{
    return '/foto/' . $id . '/' . $event;
}

function rememberedParticipant(): ?array
{
    $browser = browserToken();
    if ($browser === null) {
        return null;
    }
    $participant = query(
        'SELECT u.id, u.name
         FROM attendance a JOIN users u ON u.id = a.user_id
         WHERE a.browser_token = ?
         ORDER BY (a.user_id = ?) DESC, a.day DESC, COALESCE(a.time_out, a.time_in) DESC, a.id DESC LIMIT 1',
        [$browser, $_SESSION['presence_user_id'] ?? 0]
    )->fetch();
    return $participant ?: null;
}

function photoWithStamp(array $upload, DateTimeImmutable $now, string $location, int $source, string $event): string
{
    if (($upload['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK
        || ($upload['size'] ?? 0) > 3_145_728 || !is_uploaded_file($upload['tmp_name'] ?? '')) {
        throw new InputError('Ambil foto bukti melalui kamera. Ukuran maksimal 3 MB.');
    }
    $file = $upload['tmp_name'];
    $size = @getimagesize($file);
    if (!$size || $size[2] !== IMAGETYPE_JPEG || min($size[0], $size[1]) < 240
        || max($size[0], $size[1]) > 1600) {
        throw new InputError('Foto dari kamera tidak dapat diproses. Ambil ulang foto.');
    }
    $picture = @imagecreatefromjpeg($file);
    if (!$picture) {
        throw new InputError('Foto dari kamera tidak dapat dibaca. Ambil ulang foto.');
    }

    stampEvidence($picture, $now, $location, $source, $event);

    ob_start();
    $saved = imagejpeg($picture, null, 86);
    $jpeg = ob_get_clean();
    if (!$saved || !$jpeg) {
        throw new RuntimeException('Foto bukti tidak dapat disimpan.');
    }
    return $jpeg;
}

function stampWidth(string $text, int $size, string $font): int
{
    $box = imagettfbbox($size, 0, $font, $text);
    return max($box[0], $box[2], $box[4], $box[6]) - min($box[0], $box[2], $box[4], $box[6]);
}

function stampAddress(string $address, int $size, string $font, int $width): array
{
    $lines = [];
    $line = '';
    foreach (preg_split('/\s+/u', $address) as $word) {
        $next = trim($line . ' ' . $word);
        if (stampWidth($next, $size, $font) <= $width) {
            $line = $next;
            continue;
        }
        if ($line !== '') {
            $lines[] = $line;
            $line = '';
        }
        if (stampWidth($word, $size, $font) <= $width) {
            $line = $word;
            continue;
        }
        foreach (preg_split('//u', $word, -1, PREG_SPLIT_NO_EMPTY) as $character) {
            if (stampWidth($line . $character, $size, $font) > $width) {
                $lines[] = $line;
                $line = '';
            }
            $line .= $character;
        }
    }
    $lines[] = $line;
    return $lines;
}

function stampEvidence(GdImage $picture, DateTimeImmutable $now, string $location, int $source, string $event): void
{
    $font = __DIR__ . '/fonts/AtkinsonHyperlegible-Regular.ttf';
    $shortSide = min(imagesx($picture), imagesy($picture));
    $padding = max(8, (int) round($shortSide * 0.019));
    $textSize = max(10, min(25, intdiv($shortSide, 41)));
    $badge = 'ABSENSI ' . strtoupper($event) . '  ' . $now->format('H:i') . ' ' . zoneLabel($now);
    $date = dateLabel($now);
    $credit = $source === LOCATION_PHOTON ? 'Photon · © OpenStreetMap' : 'Geoapify · © OpenStreetMap';
    $maxWidth = min(imagesx($picture) - $padding * 4, (int) round(imagesx($picture) * 0.85));
    $address = stampAddress($location, $textSize, $font, $maxWidth);
    while ($textSize > 7 && $textSize * 2 * (count($address) + 3) + $padding * 2 > imagesy($picture) * 0.58) {
        --$textSize;
        $address = stampAddress($location, $textSize, $font, $maxWidth);
    }
    $lineHeight = (int) ceil($textSize * 1.95);
    $creditSize = max(7, (int) round($textSize * 0.72));
    $creditHeight = (int) ceil($creditSize * 1.95);
    $badgeSize = $textSize;
    while (stampWidth($badge, $badgeSize, $font) > $maxWidth - $padding) {
        --$badgeSize;
    }
    $widths = [stampWidth($badge, $badgeSize, $font) + $padding, stampWidth($date, $textSize, $font)];
    foreach ($address as $line) {
        $widths[] = stampWidth($line, $textSize, $font);
    }
    $widths[] = stampWidth($credit, $creditSize, $font);

    $bottom = imagesy($picture) - $padding;
    $top = $bottom - $padding * 2 - $lineHeight * (2 + count($address)) - $creditHeight;
    $x = $padding * 2;
    $y = $top + $padding;
    $ink = imagecolorallocate($picture, 15, 38, 31);
    $gold = imagecolorallocate($picture, 245, 193, 83);
    $white = imagecolorallocate($picture, 255, 255, 255);
    $shade = imagecolorallocatealpha($picture, 13, 29, 24, 19);
    imagefilledrectangle($picture, $padding, $top, $x + max($widths) + $padding, $bottom, $shade);
    imagefilledrectangle($picture, $x, $y, $x + $widths[0], $y + $lineHeight, $gold);
    imagettftext($picture, $badgeSize, 0, $x + intdiv($padding, 2), $y + $textSize + 2, $ink, $font, $badge);
    foreach ([$date, ...$address] as $line) {
        $y += $lineHeight;
        imagettftext($picture, $textSize, 0, $x, $y + $textSize + 3, $white, $font, $line);
    }
    imagettftext($picture, $creditSize, 0, $x, $y + $lineHeight + $creditSize, $white, $font, $credit);
}

function recordPresence(DateTimeImmutable $now): void
{
    $event = field($_POST, 'event');
    if (!in_array($event, ['masuk', 'pulang'], true)) {
        throw new InputError('Jenis presensi tidak valid.');
    }
    $name = nameFrom(field($_POST, 'name'));
    $day = $now->format('Y-m-d');
    $note = noteFrom(field($_POST, 'note'));
    $lat = coordinate(field($_POST, 'latitude'), 90);
    $lng = coordinate(field($_POST, 'longitude'), 180);
    $location = recentLocation($lat, $lng);
    if ($location === null) {
        throw new InputError('Ambil ulang GPS agar alamat jalan tampil pada foto.');
    }
    $source = $location['source'] ?? LOCATION_GEOAPIFY;
    $photo = photoWithStamp($_FILES['photo'] ?? [], $now, $location['name'], $source, $event);

    if ($event === 'masuk') {
        $userId = participantId($name);
        $browser = browserToken(true);
        $sql = "INSERT INTO attendance (time_in, lat_in, lng_in, photo_in, location_in, location_source_in, note, user_id, day, browser_token, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Hadir') ON DUPLICATE KEY UPDATE id = id";
    } else {
        $userId = matchingParticipant($name);
        $browser = browserToken();
        if ($userId === null || $browser === null) {
            throw new InputError('Absen pulang dilakukan dari browser yang dipakai untuk absen masuk.');
        }
        $sql = "UPDATE attendance SET time_out = ?, lat_out = ?, lng_out = ?, photo_out = ?,
                location_out = ?, location_source_out = ?,
                note = COALESCE(NULLIF(?, ''), note)
                WHERE user_id = ? AND day = ? AND browser_token = ?
                  AND status = 'Hadir' AND time_in IS NOT NULL AND time_out IS NULL";
    }
    $statement = db()->prepare($sql);
    $statement->bindValue(1, $now->format('Y-m-d H:i:s'));
    $statement->bindValue(2, $lat);
    $statement->bindValue(3, $lng);
    $statement->bindValue(4, $photo, PDO::PARAM_LOB);
    $statement->bindValue(5, $location['name']);
    $statement->bindValue(6, $source, PDO::PARAM_INT);
    $statement->bindValue(7, $note);
    $statement->bindValue(8, $userId, PDO::PARAM_INT);
    $statement->bindValue(9, $day);
    $statement->bindValue(10, $browser);
    $statement->execute();
    if ($statement->rowCount() !== 1) {
        throw new InputError($event === 'masuk'
            ? 'Presensi atau keterangan hari ini sudah tercatat.'
            : 'Absen pulang hanya bisa dilakukan sekali dan dari browser yang dipakai saat masuk.');
    }
    if ($event === 'pulang') {
        browserToken(true);
    }
    $_SESSION['presence_user_id'] = $userId;
    $_SESSION['presence_saved'] = true;
    flash($event === 'masuk' ? 'Absen masuk tersimpan.' : 'Absen pulang tersimpan.');
}

function setAbsence(int $userId, string $day, string $status, string $note, ?string $browser = null): void
{
    if ($browser === null) {
        $allowed = ABSENCE_STATUSES;
        $condition = "status <> 'Hadir'";
        $updates = [$note, $status];
    } else {
        $allowed = ['Izin', 'Sakit'];
        $condition = "status IN ('Izin', 'Sakit') AND browser_token = ?";
        $updates = [$browser, $note, $browser, $status];
    }
    if (!in_array($status, $allowed, true)) {
        throw new InputError('Pilih status kehadiran yang tersedia.');
    }
    $result = query(
        "INSERT INTO attendance (user_id, day, status, note, browser_token) VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE note = IF($condition, ?, note), status = IF($condition, ?, status)",
        [$userId, $day, $status, $note, $browser, ...$updates]
    );
    if ($result->rowCount() === 0) {
        $existing = query('SELECT status, browser_token FROM attendance WHERE user_id = ? AND day = ?', [$userId, $day])->fetch();
        if (!$existing || $existing['status'] !== $status || ($browser !== null && $existing['browser_token'] !== $browser)) {
            throw new InputError('Status kehadiran ini sudah tercatat dan tidak dapat diubah lewat formulir ini.');
        }
    }
    flash('Status kehadiran tersimpan.');
}

function showPhoto(?array $user, int $id, string $event): never
{
    $column = $event === 'masuk' ? 'photo_in' : 'photo_out';
    $record = query("SELECT browser_token, $column AS image FROM attendance WHERE id = ?", [$id])->fetch();
    $browser = browserToken();
    if (!$record || $record['image'] === null
        || ($user === null && ($browser === null || $browser !== $record['browser_token']))) {
        http_response_code(404);
        screen('error', ['user' => $user, 'title' => 'Foto tidak ditemukan']);
    }
    header('Content-Type: image/jpeg');
    header('Content-Disposition: inline; filename="presensi-' . $event . '.jpg"');
    header('Content-Length: ' . strlen($record['image']));
    echo $record['image'];
    exit;
}
