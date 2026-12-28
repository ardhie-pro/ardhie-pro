<?php

declare(strict_types=1);

const DOCTOR_LETTER_TYPES = ['application/pdf' => 'pdf', 'image/jpeg' => 'jpg', 'image/png' => 'png'];
const DOCTOR_LETTER_LIMIT = 5 * 1024 * 1024;

function doctorLetterUpload(string $status, array $upload): ?array
{
    $error = $upload['error'] ?? UPLOAD_ERR_NO_FILE;
    if ($error === UPLOAD_ERR_NO_FILE) {
        return null;
    }
    if ($status !== 'Sakit') {
        throw new InputError('Surat dokter hanya bisa ditambahkan untuk status Sakit.');
    }
    if (in_array($error, [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true)) {
        throw new InputError('Pilih surat dokter yang lebih kecil. Batas unggahan aplikasi 5 MB.');
    }
    $file = $upload['tmp_name'] ?? null;
    if ($error !== UPLOAD_ERR_OK || !is_string($file) || !is_uploaded_file($file)) {
        throw new InputError('Surat dokter gagal diunggah. Coba pilih filenya lagi.');
    }
    $size = filesize($file);
    if ($size === false || $size === 0 || $size > DOCTOR_LETTER_LIMIT) {
        throw new InputError('Pilih surat dokter berukuran maksimal 5 MB.');
    }
    $type = (new finfo(FILEINFO_MIME_TYPE))->file($file);
    if (!isset(DOCTOR_LETTER_TYPES[$type])) {
        throw new InputError('Gunakan file PDF, JPG, atau PNG untuk surat dokter.');
    }
    $contents = file_get_contents($file);
    if ($contents === false) {
        throw new InputError('Surat dokter tidak bisa dibaca. Coba pilih filenya lagi.');
    }
    return ['type' => $type, 'contents' => $contents];
}

function saveDoctorLetter(int $userId, string $day, array $letter): void
{
    $attendanceId = query("SELECT id FROM attendance WHERE user_id = ? AND day = ? AND status = 'Sakit'", [$userId, $day])->fetchColumn();
    if ($attendanceId === false) {
        throw new RuntimeException('Catatan sakit untuk surat dokter tidak ditemukan.');
    }
    $statement = db()->prepare('REPLACE INTO doctor_letters (attendance_id, mime_type, contents) VALUES (?, ?, ?)');
    $statement->bindValue(1, (int) $attendanceId, PDO::PARAM_INT);
    $statement->bindValue(2, $letter['type']);
    $statement->bindValue(3, $letter['contents'], PDO::PARAM_LOB);
    $statement->execute();
}

function downloadDoctorLetter(?array $user, int $attendanceId): never
{
    $letter = query(
        "SELECT d.mime_type, d.contents
         FROM doctor_letters d JOIN attendance a ON a.id = d.attendance_id
         WHERE a.id = ? AND a.status = 'Sakit' AND (? = 1 OR a.browser_token = ?)",
        [$attendanceId, (int) ($user !== null), browserToken()]
    )->fetch();
    if (!$letter || !isset(DOCTOR_LETTER_TYPES[$letter['mime_type']])) {
        http_response_code(404);
        screen('error', ['user' => $user, 'title' => 'Surat dokter tidak ditemukan']);
    }
    header('Content-Type: ' . $letter['mime_type']);
    header('Content-Disposition: attachment; filename="surat-dokter.' . DOCTOR_LETTER_TYPES[$letter['mime_type']] . '"');
    header('Content-Length: ' . strlen($letter['contents']));
    echo $letter['contents'];
    exit;
}
