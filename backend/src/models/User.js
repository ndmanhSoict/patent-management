const pool   = require('../config/db');
const bcrypt = require('bcryptjs');

const BCRYPT_ROUNDS = 12;
const MAX_FAILED    = 5;
const LOCK_MINUTES  = 30;

class User {
  // ── Queries ──────────────────────────────────────────────────────────────

  static async findById(id) {
    const [rows] = await pool.execute(
      'SELECT * FROM users WHERE id = ? AND deleted_at IS NULL LIMIT 1',
      [id]
    );
    return rows[0] || null;
  }

  static async findByEmail(email) {
    const [rows] = await pool.execute(
      'SELECT * FROM users WHERE email = ? AND deleted_at IS NULL LIMIT 1',
      [email]
    );
    return rows[0] || null;
  }

  static async findAll({ page = 1, limit = 20, role, search } = {}) {
    const offset = (page - 1) * limit;
    const params = [];
    let where = 'WHERE deleted_at IS NULL';

    if (role) { where += ' AND role = ?'; params.push(role); }
    if (search) {
      where += ' AND (full_name LIKE ? OR email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    const [rows] = await pool.query(
      `SELECT id, email, full_name, role, is_active, failed_login_attempts, locked_until, created_at, updated_at
       FROM users ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );
    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total FROM users ${where}`, params
    );
    return { users: rows, total };
  }

  // ── Mutations ─────────────────────────────────────────────────────────────

  static async create({ email, password, full_name, role = 'user' }) {
    const password_hash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const [result] = await pool.execute(
      'INSERT INTO users (email, password_hash, full_name, role) VALUES (?, ?, ?, ?)',
      [email, password_hash, full_name, role]
    );
    return result.insertId;
  }

  static async updateById(id, fields) {
    const allowed = ['full_name', 'role', 'is_active'];
    const entries = Object.entries(fields).filter(([k]) => allowed.includes(k));
    if (!entries.length) return;
    const set    = entries.map(([k]) => `${k} = ?`).join(', ');
    const values = entries.map(([, v]) => v);
    await pool.execute(`UPDATE users SET ${set} WHERE id = ?`, [...values, id]);
  }

  static async updatePassword(id, newPassword) {
    const hash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    await pool.execute(
      'UPDATE users SET password_hash = ? WHERE id = ?',
      [hash, id]
    );
  }

  static async softDelete(id) {
    await pool.execute(
      'UPDATE users SET deleted_at = NOW() WHERE id = ?', [id]
    );
  }

  // ── Login helpers ─────────────────────────────────────────────────────────

  static async incrementFailedLogins(id) {
    await pool.execute(
      'UPDATE users SET failed_login_attempts = failed_login_attempts + 1 WHERE id = ?',
      [id]
    );
    const [[{ attempts }]] = await pool.execute(
      'SELECT failed_login_attempts AS attempts FROM users WHERE id = ?', [id]
    );
    if (attempts >= MAX_FAILED) {
      const lockedUntil = new Date(Date.now() + LOCK_MINUTES * 60 * 1000);
      await pool.execute(
        'UPDATE users SET locked_until = ? WHERE id = ?', [lockedUntil, id]
      );
    }
  }

  static async resetLoginAttempts(id) {
    await pool.execute(
      'UPDATE users SET failed_login_attempts = 0, locked_until = NULL WHERE id = ?',
      [id]
    );
  }

  static async setLock(id, lock) {
    if (lock) {
      const until = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000); // 1 year
      await pool.execute(
        'UPDATE users SET is_active = 0, locked_until = ? WHERE id = ?', [until, id]
      );
    } else {
      await pool.execute(
        'UPDATE users SET is_active = 1, locked_until = NULL, failed_login_attempts = 0 WHERE id = ?',
        [id]
      );
    }
  }

  // ── Password helpers ──────────────────────────────────────────────────────

  static async verifyPassword(plaintext, hash) {
    return bcrypt.compare(plaintext, hash);
  }

  static async hashPassword(plaintext) {
    return bcrypt.hash(plaintext, BCRYPT_ROUNDS);
  }

  // ── Safe serialisation (strip sensitive fields) ────────────────────────────

  static sanitize(user) {
    if (!user) return null;
    // eslint-disable-next-line no-unused-vars
    const { password_hash, failed_login_attempts, locked_until, deleted_at, ...safe } = user;
    return safe;
  }
}

module.exports = User;
