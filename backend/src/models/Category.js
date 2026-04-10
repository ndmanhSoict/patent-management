const pool = require('../config/db');

class Category {
  static async findAll() {
    const [rows] = await pool.execute(
      'SELECT * FROM categories ORDER BY name ASC'
    );
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.execute(
      'SELECT * FROM categories WHERE id = ? LIMIT 1', [id]
    );
    return rows[0] || null;
  }

  static async findByName(name) {
    const [rows] = await pool.execute(
      'SELECT * FROM categories WHERE name = ? LIMIT 1', [name]
    );
    return rows[0] || null;
  }

  static async create({ name, description }) {
    const [result] = await pool.execute(
      'INSERT INTO categories (name, description) VALUES (?, ?)',
      [name, description || null]
    );
    return result.insertId;
  }

  static async update(id, { name, description }) {
    await pool.execute(
      'UPDATE categories SET name = ?, description = ? WHERE id = ?',
      [name, description || null, id]
    );
  }

  static async delete(id) {
    await pool.execute('DELETE FROM categories WHERE id = ?', [id]);
  }

  static async isUsedByPatents(id) {
    const [[{ cnt }]] = await pool.execute(
      'SELECT COUNT(*) AS cnt FROM patents WHERE category_id = ? AND deleted_at IS NULL',
      [id]
    );
    return cnt > 0;
  }
}

module.exports = Category;
