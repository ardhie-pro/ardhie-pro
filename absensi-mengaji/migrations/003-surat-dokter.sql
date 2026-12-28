CREATE TABLE IF NOT EXISTS doctor_letters (
    attendance_id INT UNSIGNED PRIMARY KEY,
    mime_type VARCHAR(32) CHARACTER SET ascii NOT NULL,
    contents MEDIUMBLOB NOT NULL,
    FOREIGN KEY (attendance_id) REFERENCES attendance(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
