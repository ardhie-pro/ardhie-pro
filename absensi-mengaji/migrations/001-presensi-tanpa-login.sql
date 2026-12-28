ALTER TABLE users
    MODIFY username VARCHAR(40) NULL,
    MODIFY password_hash VARCHAR(255) NULL,
    ADD COLUMN public_name VARCHAR(100) GENERATED ALWAYS AS (
        CASE WHEN role = 'santri' AND username IS NULL THEN name ELSE NULL END
    ) STORED,
    ADD UNIQUE KEY unique_public_name (public_name),
    ADD KEY participant_name (role, name);

ALTER TABLE attendance
    ADD COLUMN browser_token CHAR(64) CHARACTER SET ascii,
    ADD KEY attendance_browser_day (browser_token, day);
