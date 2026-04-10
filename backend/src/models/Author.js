const pool = require('../config/db');

class Author {
  static async findById(id) {
    const [rows] = await pool.execute(
      'SELECT * FROM authors WHERE id = ? AND deleted_at IS NULL LIMIT 1', [id]
    );
    return rows[0] || null;
  }

  static async findAll({ page = 1, limit = 50, search } = {}) {
    const offset = (page - 1) * limit;
    const params = [];
    let where = 'WHERE deleted_at IS NULL';
    if (search) {
      where += ' AND (full_name LIKE ? OR organization LIKE ? OR email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    const [rows] = await pool.query(
      `SELECT * FROM authors ${where} ORDER BY full_name ASC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );
    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total FROM authors ${where}`, params
    );
    return { authors: rows, total };
  }

  static async findByPatentId(patentId) {
    const [rows] = await pool.execute(
      `SELECT a.*, pa.contribution_order
       FROM patent_authors pa
       JOIN authors a ON a.id = pa.author_id AND a.deleted_at IS NULL
       WHERE pa.patent_id = ?
       ORDER BY pa.contribution_order`,
      [patentId]
    );
    return rows;
  }

  static async create({ full_name, email, organization }) {
    const [result] = await pool.execute(
      'INSERT INTO authors (full_name, email, organization) VALUES (?, ?, ?)',
      [full_name, email || null, organization || null]
    );
    return result.insertId;
  }

  static async update(id, { full_name, email, organization }) {
    await pool.execute(
      'UPDATE authors SET full_name = ?, email = ?, organization = ? WHERE id = ?',
      [full_name, email || null, organization || null, id]
    );
  }

  static async softDelete(id) {
    await pool.execute('UPDATE authors SET deleted_at = NOW() WHERE id = ?', [id]);
  }

  static async isLinkedToPatents(id) {
    const [[{ cnt }]] = await pool.execute(
      `SELECT COUNT(*) AS cnt FROM patent_authors pa
       JOIN patents p ON p.id = pa.patent_id AND p.deleted_at IS NULL
       WHERE pa.author_id = ?`,
      [id]
    );
    return cnt > 0;
  }
}

module.exports = Author;
