-- Migration 007: Create audit_logs table
CREATE TABLE IF NOT EXISTS audit_logs (
    id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id       INT UNSIGNED    NULL     COMMENT 'NULL nếu system action',
    action        VARCHAR(50)     NOT NULL COMMENT 'CREATE | UPDATE | DELETE | LOGIN | LOGOUT | LOGIN_FAILED | LOCK',
    resource_type VARCHAR(50)     NOT NULL COMMENT 'patent | user | category | author',
    resource_id   INT UNSIGNED    NULL,
    old_data      JSON            NULL     COMMENT 'Snapshot trước khi thay đổi',
    new_data      JSON            NULL     COMMENT 'Snapshot sau khi thay đổi',
    ip_address    VARCHAR(45)     NULL     COMMENT 'IPv4 hoặc IPv6',
    user_agent    TEXT            NULL,
    created_at    DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    KEY idx_al_user_id       (user_id),
    KEY idx_al_action        (action),
    KEY idx_al_resource      (resource_type, resource_id),
    KEY idx_al_created_at    (created_at),

    CONSTRAINT fk_al_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;
