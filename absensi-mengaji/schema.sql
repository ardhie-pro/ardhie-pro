CREATE TABLE IF NOT EXISTS users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(40) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'santri') NOT NULL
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
    geocoded_in BOOLEAN NOT NULL DEFAULT FALSE,
    geocoded_out BOOLEAN NOT NULL DEFAULT FALSE,
    photo_in MEDIUMBLOB,
    photo_out MEDIUMBLOB,
    UNIQUE KEY attendance_user_day (user_id, day),
    KEY attendance_day_user (day, user_id),
    FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS login_limits (
    origin VARCHAR(45) PRIMARY KEY,
    attempts INT UNSIGNED NOT NULL,
    expires INT UNSIGNED NOT NULL,
    KEY login_limits_expires (expires)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
