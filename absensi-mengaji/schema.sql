CREATE TABLE IF NOT EXISTS users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(40) UNIQUE,
    name VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255),
    role ENUM('admin', 'santri') NOT NULL,
    public_name VARCHAR(100) GENERATED ALWAYS AS (
        CASE WHEN role = 'santri' AND username IS NULL THEN name ELSE NULL END
    ) STORED,
    UNIQUE KEY unique_public_name (public_name),
    KEY participant_name (role, name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS attendance (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    day DATE NOT NULL,
    status ENUM('Hadir', 'Izin', 'Sakit', 'Tidak Hadir') NOT NULL,
    note VARCHAR(1000) NOT NULL DEFAULT '',
    time_in DATETIME,
    time_out DATETIME,
    lat_in DECIMAL(9, 6),
    lng_in DECIMAL(9, 6),
    lat_out DECIMAL(9, 6),
    lng_out DECIMAL(9, 6),
    location_in VARCHAR(240),
    location_out VARCHAR(240),
    location_source_in TINYINT UNSIGNED NOT NULL DEFAULT 0,
    location_source_out TINYINT UNSIGNED NOT NULL DEFAULT 0,
    photo_in MEDIUMBLOB,
    photo_out MEDIUMBLOB,
    browser_token CHAR(64) CHARACTER SET ascii,
    UNIQUE KEY attendance_user_day (user_id, day),
    KEY attendance_day_user (day, user_id),
    KEY attendance_browser_day (browser_token, day),
    FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS login_limits (
    origin VARCHAR(45) PRIMARY KEY,
    attempts INT UNSIGNED NOT NULL,
    expires INT UNSIGNED NOT NULL,
    KEY login_limits_expires (expires)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS doctor_letters (
    attendance_id INT UNSIGNED PRIMARY KEY,
    mime_type VARCHAR(32) CHARACTER SET ascii NOT NULL,
    contents MEDIUMBLOB NOT NULL,
    FOREIGN KEY (attendance_id) REFERENCES attendance(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
