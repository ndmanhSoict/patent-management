-- Migration 004: Create patents table
CREATE TABLE IF NOT EXISTS patents (
    id          INT UNSIGNED    NOT NULL AUTO_INCREMENT,
    patent_code VARCHAR(100)    NOT NULL COMMENT 'Mã số bằng sáng chế',
    title       VARCHAR(500)    NOT NULL COMMENT 'Tiêu đề',
    year        YEAR            NOT NULL COMMENT 'Năm cấp bằng',
    category_id INT UNSIGNED    NOT NULL,
    description LONGTEXT        NULL,
    filing_date DATE            NULL COMMENT 'Ngày nộp đơn',
    grant_date  DATE            NULL COMMENT 'Ngày cấp bằng',
    status      ENUM('pending','granted','rejected','expired') NOT NULL DEFAULT 'pending',
    created_by  INT UNSIGNED    NOT NULL,
    updated_by  INT UNSIGNED    NOT NULL,
    created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at  DATETIME        NULL DEFAULT NULL COMMENT 'Soft delete',

    PRIMARY KEY (id),
    UNIQUE KEY uq_patents_code (patent_code),
    KEY idx_patents_year (year),
    KEY idx_patents_category_id (category_id),
    KEY idx_patents_status (status),
    KEY idx_patents_deleted_at (deleted_at),
    KEY idx_patents_created_by (created_by),
    FULLTEXT KEY ft_patents_title (title),

    CONSTRAINT fk_patents_category  FOREIGN KEY (category_id) REFERENCES categories (id),
    CONSTRAINT fk_patents_created_by FOREIGN KEY (created_by)  REFERENCES users (id),
    CONSTRAINT fk_patents_updated_by FOREIGN KEY (updated_by)  REFERENCES users (id)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;
