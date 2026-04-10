#!/usr/bin/env node
/**
 * Database migration runner.
 * Reads all *.sql files from ./migrations/ in alphabetical order,
 * skips any already recorded in the `migrations` tracking table,
 * and executes the rest one by one.
 *
 * Usage:
 *   node db/migrate.js            – run pending migrations
 *   node db/migrate.js --status   – list applied / pending migrations
 */

require('dotenv').config({ path: __dirname + '/.env' });

const mysql = require('mysql2/promise');
const fs    = require('fs');
const path  = require('path');

const MIGRATIONS_DIR = path.join(__dirname, 'migrations');

async function getConnection() {
  return mysql.createConnection({
    host:     process.env.DB_HOST     || 'localhost',
    port:     parseInt(process.env.DB_PORT || '3306', 10),
    database: process.env.DB_NAME,
    user:     process.env.DB_USER,
    password: process.env.DB_PASS,
    multipleStatements: true,
    charset: 'utf8mb4',
  });
}

async function ensureMigrationsTable(conn) {
  await conn.execute(`
    CREATE TABLE IF NOT EXISTS migrations (
      id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
      filename   VARCHAR(255) NOT NULL,
      applied_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uq_migration_filename (filename)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}

async function getApplied(conn) {
  const [rows] = await conn.execute('SELECT filename FROM migrations ORDER BY id');
  return new Set(rows.map(r => r.filename));
}

async function runMigrations(statusOnly = false) {
  const conn = await getConnection();

  try {
    await ensureMigrationsTable(conn);
    const applied = await getApplied(conn);

    const files = fs
      .readdirSync(MIGRATIONS_DIR)
      .filter(f => f.endsWith('.sql'))
      .sort();

    if (files.length === 0) {
      console.log('No migration files found in', MIGRATIONS_DIR);
      return;
    }

    let pending = 0;
    for (const file of files) {
      const isDone = applied.has(file);
      if (statusOnly) {
        console.log(`[${isDone ? 'APPLIED ' : 'PENDING '}] ${file}`);
      } else if (!isDone) {
        pending++;
        const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8');
        console.log(`Applying: ${file} ...`);
        await conn.query(sql);
        await conn.execute('INSERT INTO migrations (filename) VALUES (?)', [file]);
        console.log(`  ✓ done`);
      }
    }

    if (!statusOnly && pending === 0) {
      console.log('All migrations are already applied.');
    }
  } finally {
    await conn.end();
  }
}

const statusOnly = process.argv.includes('--status');
runMigrations(statusOnly).catch(err => {
  console.error('Migration failed:', err.message);
  process.exit(1);
});
