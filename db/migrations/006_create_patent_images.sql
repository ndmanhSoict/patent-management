-- Migration 006: Create patent_images table
CREATE TABLE IF NOT EXISTS patent_images (
    id                INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    patent_id         INT UNSIGNED  NOT NULL,
    filename          VARCHAR(500)  NOT NULL COMMENT 'Tên file đã lưu trên disk',
    original_filename VARCHAR(500)  NULL     COMMENT 'Tên file gốc khi upload',
    file_path         VARCHAR(1000) NOT NULL COMMENT 'Đường dẫn tương đối từ upload root',
    file_size         INT UNSIGNED  NULL     COMMENT 'Bytes',
    mime_type         VARCHAR(100)  NULL,
    is_primary        TINYINT(1)    NOT NULL DEFAULT 0 COMMENT 'Ảnh đại diện',
    created_at        DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at        DATETIME      NULL DEFAULT NULL,

    PRIMARY KEY (id),
    KEY idx_pi_patent_id (patent_id),
    KEY idx_pi_is_primary (is_primary),
    KEY idx_pi_deleted_at (deleted_at),

    CONSTRAINT fk_pi_patent FOREIGN KEY (patent_id) REFERENCES patents (id) ON DELETE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;
