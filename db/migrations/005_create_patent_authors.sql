-- Migration 005: Create patent_authors join table
CREATE TABLE IF NOT EXISTS patent_authors (
    id                 INT UNSIGNED NOT NULL AUTO_INCREMENT,
    patent_id          INT UNSIGNED NOT NULL,
    author_id          INT UNSIGNED NOT NULL,
    contribution_order TINYINT UNSIGNED NOT NULL DEFAULT 1 COMMENT 'Thứ tự tác giả (1 = chủ trì)',
    created_at         DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    UNIQUE KEY uq_patent_author (patent_id, author_id),
    KEY idx_pa_author_id (author_id),

    CONSTRAINT fk_pa_patent FOREIGN KEY (patent_id) REFERENCES patents (id) ON DELETE CASCADE,
    CONSTRAINT fk_pa_author FOREIGN KEY (author_id) REFERENCES authors (id)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;
