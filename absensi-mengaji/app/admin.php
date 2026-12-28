<?php

declare(strict_types=1);

if ($method === 'GET' && $path === '/admin') {
    $mode = field($_GET, 'rekap') === 'bulanan' ? 'bulanan' : 'harian';
    $day = requiredDay(field($_GET, 'tanggal') ?: $today);
    $monthInput = field($_GET, 'bulan') ?: $now->format('Y-m');
    $first = requiredDay($monthInput . '-01');
    $month = new DateTimeImmutable($first);
    if ($mode === 'harian') {
        $records = query(
            "SELECT u.id AS santri_id, u.name, a.id, a.status, a.note, a.time_in, a.time_out,
                    a.lat_in, a.lng_in, a.lat_out, a.lng_out, a.location_in, a.location_out,
                    a.location_source_in, a.location_source_out, d.attendance_id AS doctor_letter_id
             FROM users u LEFT JOIN attendance a ON a.user_id = u.id AND a.day = ?
             LEFT JOIN doctor_letters d ON a.status = 'Sakit' AND d.attendance_id = a.id
             WHERE u.role = 'santri'
             ORDER BY CASE WHEN a.status = 'Hadir' THEN 0 ELSE 1 END, u.name, u.id",
            [$day]
        )->fetchAll();
        $counts = array_fill_keys([...STATUSES, 'Belum tercatat'], 0);
        foreach ($records as $record) {
            ++$counts[$record['status'] ?? 'Belum tercatat'];
        }
    } else {
        $records = query(
            "SELECT u.name,
                    COUNT(CASE WHEN a.status = 'Hadir' THEN 1 END) AS hadir,
                    COUNT(CASE WHEN a.status = 'Izin' THEN 1 END) AS izin,
                    COUNT(CASE WHEN a.status = 'Sakit' THEN 1 END) AS sakit,
                    COUNT(CASE WHEN a.status = 'Tidak Hadir' THEN 1 END) AS absen
             FROM users u LEFT JOIN attendance a ON a.user_id = u.id AND a.day BETWEEN ? AND ?
             WHERE u.role = 'santri'
             GROUP BY u.id, u.name ORDER BY u.name, u.id",
            [$first, $month->format('Y-m-t')]
        )->fetchAll();
        $counts = [
            'Hadir' => array_sum(array_column($records, 'hadir')),
            'Izin' => array_sum(array_column($records, 'izin')),
            'Sakit' => array_sum(array_column($records, 'sakit')),
            'Tidak Hadir' => array_sum(array_column($records, 'absen')),
        ];
    }
    screen('dashboard', compact('user', 'records', 'counts', 'mode', 'day', 'month', 'today') + ['title' => 'Dashboard admin']);
}

if ($path === '/admin/status' && $method === 'POST') {
    $day = requiredDay(field($_POST, 'day'));
    $back = '/admin?tanggal=' . $day;
    if ($day > $today) {
        throw new InputError('Status belum dapat dicatat untuk tanggal mendatang.');
    }
    $id = (int) field($_POST, 'santri');
    if (!query("SELECT id FROM users WHERE id = ? AND role = 'santri'", [$id])->fetchColumn()) {
        throw new InputError('Santri tidak ditemukan.');
    }
    $status = field($_POST, 'status');
    $note = noteFrom(field($_POST, 'note'));
    if ($status === 'Belum tercatat') {
        query("DELETE FROM attendance WHERE user_id = ? AND day = ? AND status <> 'Hadir'", [$id, $day]);
        flash('Keterangan dikembalikan menjadi belum tercatat.');
    } else {
        setAbsence($id, $day, $status, $note);
        flash('Status kehadiran tersimpan.');
    }
    redirect($back);
}

if ($path === '/admin/santri' && $method === 'GET') {
    $santri = query("SELECT id, name FROM users WHERE role = 'santri' ORDER BY name, id")->fetchAll();
    screen('students', compact('user', 'santri') + ['title' => 'Kelola santri']);
}

if ($path === '/admin/santri' && $method === 'POST') {
    $back = '/admin/santri';
    $id = (int) field($_POST, 'santri');
    $name = nameFrom(field($_POST, 'name'));
    if (query("SELECT id FROM users WHERE role = 'santri' AND name = ? AND id <> ? LIMIT 1", [$name, $id])->fetchColumn()) {
        throw new InputError('Nama santri sudah ada. Gunakan nama lengkap yang berbeda.');
    }
    if ($id > 0) {
        if (!query("SELECT id FROM users WHERE id = ? AND role = 'santri'", [$id])->fetchColumn()) {
            throw new InputError('Santri tidak ditemukan.');
        }
        try {
            query("UPDATE users SET name = ? WHERE id = ? AND role = 'santri'", [$name, $id]);
        } catch (PDOException $error) {
            if (($error->errorInfo[1] ?? null) !== 1062) {
                throw $error;
            }
            throw new InputError('Nama santri sudah ada. Gunakan nama lengkap yang berbeda.');
        }
        flash('Nama santri diperbarui.');
    } else {
        $created = query(
            "INSERT INTO users (name, role) VALUES (?, 'santri') ON DUPLICATE KEY UPDATE id = id",
            [$name]
        );
        if ($created->rowCount() !== 1) {
            throw new InputError('Nama santri sudah ada. Gunakan nama lengkap yang berbeda.');
        }
        flash('Nama santri ditambahkan.');
    }
    redirect($back);
}
