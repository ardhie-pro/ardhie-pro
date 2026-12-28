<?php

declare(strict_types=1);

function evidencePath(int $id, string $event): string
{
    return '/foto/' . $id . '/' . $event;
}

function photoWithStamp(array $upload, DateTimeImmutable $now, string $location, bool $geocoded, string $event): string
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

    stampEvidence($picture, $now, $location, $geocoded, $event);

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
        if ($line !== '' && stampWidth($next, $size, $font) > $width) {
            $lines[] = $line;
            $line = $word;
        } else {
            $line = $next;
        }
    }
    $lines[] = $line;
    $printed = array_slice($lines, 0, 3);
    foreach ($printed as $index => $text) {
        $overflow = stampWidth($text, $size, $font) > $width;
        if ($overflow || ($index === 2 && count($lines) > 3)) {
            while (stampWidth($text . '…', $size, $font) > $width) {
                $text = preg_replace('/.\z/us', '', $text);
            }
            $printed[$index] = rtrim($text) . '…';
        }
    }
    return $printed;
}

function stampEvidence(GdImage $picture, DateTimeImmutable $now, string $location, bool $geocoded, string $event): void
{
    $font = __DIR__ . '/fonts/AtkinsonHyperlegible-Regular.ttf';
    $shortSide = min(imagesx($picture), imagesy($picture));
    $padding = max(8, (int) round($shortSide * 0.019));
    $textSize = max(10, min(25, intdiv($shortSide, 41)));
    $lineHeight = (int) ceil($textSize * 1.95);
    $creditSize = max(8, (int) round($textSize * 0.72));
    $creditHeight = $geocoded ? (int) ceil($creditSize * 1.95) : 0;
    $badge = 'ABSENSI ' . strtoupper($event) . '  ' . $now->format('H:i') . ' ' . zoneLabel($now);
    $date = dateLabel($now);
    $credit = 'Geoapify · © OpenStreetMap';
    $maxWidth = min(imagesx($picture) - $padding * 4, (int) round(imagesx($picture) * 0.85));
    $badgeSize = $textSize;
    while (stampWidth($badge, $badgeSize, $font) > $maxWidth - $padding) {
        --$badgeSize;
    }
    $address = stampAddress($location, $textSize, $font, $maxWidth);
    $widths = [stampWidth($badge, $badgeSize, $font) + $padding, stampWidth($date, $textSize, $font)];
    foreach ($address as $line) {
        $widths[] = stampWidth($line, $textSize, $font);
    }
    if ($geocoded) {
        $widths[] = stampWidth($credit, $creditSize, $font);
    }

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
    if ($geocoded) {
        imagettftext($picture, $creditSize, 0, $x, $y + $lineHeight + $creditSize, $white, $font, $credit);
    }
}

function recordPresence(int $userId, DateTimeImmutable $now): void
{
    $event = field($_POST, 'event');
    if (!in_array($event, ['masuk', 'pulang'], true)) {
        throw new InputError('Jenis presensi tidak valid.');
    }
    $day = $now->format('Y-m-d');
    $note = noteFrom(field($_POST, 'note'));
    $lat = coordinate(field($_POST, 'latitude'), 90);
    $lng = coordinate(field($_POST, 'longitude'), 180);
    $location = field($_POST, 'location');
    if (!preg_match('/\A[^\p{C}]{2,240}\z/u', $location)) {
        throw new InputError('Isi nama tempat atau alamat dengan 2–240 karakter.');
    }
    $geocoded = recentLocation($lat, $lng) === $location;
    $photo = photoWithStamp($_FILES['photo'] ?? [], $now, $location, $geocoded, $event);

    if ($event === 'masuk') {
        $sql = "INSERT INTO attendance (time_in, lat_in, lng_in, photo_in, location_in, geocoded_in, note, user_id, day, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Hadir') ON DUPLICATE KEY UPDATE id = id";
    } else {
        $sql = "UPDATE attendance SET time_out = ?, lat_out = ?, lng_out = ?, photo_out = ?,
                location_out = ?, geocoded_out = ?,
                note = COALESCE(NULLIF(?, ''), note)
                WHERE user_id = ? AND day = ? AND status = 'Hadir' AND time_in IS NOT NULL AND time_out IS NULL";
    }
    $statement = db()->prepare($sql);
    $statement->bindValue(1, $now->format('Y-m-d H:i:s'));
    $statement->bindValue(2, $lat);
    $statement->bindValue(3, $lng);
    $statement->bindValue(4, $photo, PDO::PARAM_LOB);
    $statement->bindValue(5, $location);
    $statement->bindValue(6, (int) $geocoded, PDO::PARAM_INT);
    $statement->bindValue(7, $note);
    $statement->bindValue(8, $userId, PDO::PARAM_INT);
    $statement->bindValue(9, $day);
    $statement->execute();
    if ($statement->rowCount() !== 1) {
        throw new InputError($event === 'masuk'
            ? 'Presensi atau keterangan hari ini sudah tercatat.'
            : 'Absen pulang memerlukan absen masuk hari ini dan hanya bisa dilakukan sekali.');
    }
    flash($event === 'masuk' ? 'Absen masuk tersimpan.' : 'Absen pulang tersimpan.');
}

function setAbsence(int $userId, string $day, string $status, string $note, bool $admin): void
{
    $allowed = $admin ? ABSENCE_STATUSES : ['Izin', 'Sakit'];
    if (!in_array($status, $allowed, true)) {
        throw new InputError('Pilih status kehadiran yang tersedia.');
    }
    $condition = $admin ? "status <> 'Hadir'" : "status IN ('Izin', 'Sakit')";
    $result = query(
        "INSERT INTO attendance (user_id, day, status, note) VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE note = IF($condition, ?, note), status = IF($condition, ?, status)",
        [$userId, $day, $status, $note, $note, $status]
    );
    if ($result->rowCount() === 0) {
        $existing = query('SELECT status FROM attendance WHERE user_id = ? AND day = ?', [$userId, $day])->fetchColumn();
        if ($existing !== $status) {
            throw new InputError('Status kehadiran ini sudah tercatat dan tidak dapat diubah lewat formulir ini.');
        }
    }
    flash('Status kehadiran tersimpan.');
}

function showPhoto(array $user, int $id, string $event): never
{
    $column = $event === 'masuk' ? 'photo_in' : 'photo_out';
    $record = query("SELECT user_id, $column AS image FROM attendance WHERE id = ?", [$id])->fetch();
    if (!$record || $record['image'] === null
        || ($user['role'] !== 'admin' && $record['user_id'] !== $user['id'])) {
        http_response_code(404);
        screen('error', ['user' => $user, 'title' => 'Foto tidak ditemukan']);
    }
    header('Content-Type: image/jpeg');
    header('Content-Disposition: inline; filename="presensi-' . $event . '.jpg"');
    header('Content-Length: ' . strlen($record['image']));
    echo $record['image'];
    exit;
}
