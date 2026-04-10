-- Migration 003: Create authors table
CREATE TABLE IF NOT EXISTS authors (
    id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
    full_name    VARCHAR(255) NOT NULL,
    email        VARCHAR(255) NULL DEFAULT NULL,
    organization VARCHAR(500) NULL DEFAULT NULL,
    created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at   DATETIME     NULL DEFAULT NULL,

    PRIMARY KEY (id),
    KEY idx_authors_full_name (full_name),
    KEY idx_authors_deleted_at (deleted_at)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;
