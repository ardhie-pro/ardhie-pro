ALTER TABLE attendance
    CHANGE geocoded_in location_source_in TINYINT UNSIGNED NOT NULL DEFAULT 0,
    CHANGE geocoded_out location_source_out TINYINT UNSIGNED NOT NULL DEFAULT 0;
