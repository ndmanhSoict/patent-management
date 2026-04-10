const pool = require('../config/db');

class Patent {
  // ── Single record ──────────────────────────────────────────────────────────

  static async findById(id, { includeDeleted = false } = {}) {
    const deletedClause = includeDeleted ? '' : 'AND p.deleted_at IS NULL';
    const [rows] = await pool.execute(
      `SELECT p.*,
              c.name AS category_name
       FROM patents p
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.id = ? ${deletedClause} LIMIT 1`,
      [id]
    );
    return rows[0] || null;
  }

  static async findByIdWithDetails(id) {
    const patent = await Patent.findById(id);
    if (!patent) return null;

    const [authors] = await pool.execute(
      `SELECT a.id, a.full_name, a.email, a.organization, pa.contribution_order
       FROM patent_authors pa
       JOIN authors a ON a.id = pa.author_id AND a.deleted_at IS NULL
       WHERE pa.patent_id = ?
       ORDER BY pa.contribution_order`,
      [id]
    );

    const [images] = await pool.execute(
      `SELECT id, filename, original_filename, file_path, file_size, mime_type, is_primary, created_at
       FROM patent_images
       WHERE patent_id = ? AND deleted_at IS NULL
       ORDER BY is_primary DESC, created_at ASC`,
      [id]
    );

    return { ...patent, authors, images };
  }

  static async findByCode(code) {
    const [rows] = await pool.execute(
      'SELECT id FROM patents WHERE patent_code = ? LIMIT 1', [code]
    );
    return rows[0] || null;
  }

  // ── List & search ──────────────────────────────────────────────────────────

  static async search({
    q, author, category_id, year_from, year_to,
    status, sort = 'created_desc', page = 1, limit = 20,
  } = {}) {
    const params = [];
    let where = 'WHERE p.deleted_at IS NULL';

    if (q) {
      where += ' AND (p.title LIKE ? OR p.patent_code LIKE ? OR p.description LIKE ?)';
      params.push(`%${q}%`, `%${q}%`, `%${q}%`);
    }
    if (author) {
      where += ' AND a.full_name LIKE ?';
      params.push(`%${author}%`);
    }
    if (category_id) {
      where += ' AND p.category_id = ?';
      params.push(parseInt(category_id, 10));
    }
    if (year_from) {
      where += ' AND p.year >= ?';
      params.push(parseInt(year_from, 10));
    }
    if (year_to) {
      where += ' AND p.year <= ?';
      params.push(parseInt(year_to, 10));
    }
    if (status) {
      where += ' AND p.status = ?';
      params.push(status);
    }

    const sortMap = {
      year_desc:    'p.year DESC',
      year_asc:     'p.year ASC',
      title_asc:    'p.title ASC',
      title_desc:   'p.title DESC',
      created_desc: 'p.created_at DESC',
      created_asc:  'p.created_at ASC',
    };
    const orderBy = sortMap[sort] || 'p.created_at DESC';
    const offset  = (page - 1) * limit;

    const baseQuery = `
      FROM patents p
      LEFT JOIN categories c ON c.id = p.category_id
      LEFT JOIN patent_authors pa ON pa.patent_id = p.id
      LEFT JOIN authors a ON a.id = pa.author_id AND a.deleted_at IS NULL
      ${where}
    `;

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(DISTINCT p.id) AS total ${baseQuery}`, params
    );

    const [rows] = await pool.query(
      `SELECT DISTINCT
         p.id, p.patent_code, p.title, p.year, p.status,
         p.filing_date, p.grant_date, p.created_at, p.updated_at,
         c.id AS category_id, c.name AS category_name
       ${baseQuery}
       ORDER BY ${orderBy}
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    // Attach primary author names
    if (rows.length) {
      const ids = rows.map(r => r.id);
      const [authorRows] = await pool.query(
        `SELECT pa.patent_id, a.full_name
         FROM patent_authors pa
         JOIN authors a ON a.id = pa.author_id AND a.deleted_at IS NULL
         WHERE pa.patent_id IN (?) AND pa.contribution_order = 1`,
        [ids]
      );
      const authorMap = {};
      authorRows.forEach(r => { authorMap[r.patent_id] = r.full_name; });
      rows.forEach(r => { r.primary_author = authorMap[r.id] || null; });
    }

    return { patents: rows, total };
  }

  // ── Mutations ──────────────────────────────────────────────────────────────

  static async create({ patent_code, title, year, category_id, description, filing_date, grant_date, status, created_by }) {
    const [result] = await pool.execute(
      `INSERT INTO patents (patent_code, title, year, category_id, description, filing_date, grant_date, status, created_by, updated_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [patent_code, title, year, category_id, description || null,
       filing_date || null, grant_date || null, status || 'pending',
       created_by, created_by]
    );
    return result.insertId;
  }

  static async update(id, fields, updatedBy) {
    const allowed = ['title', 'patent_code', 'year', 'category_id', 'description',
                     'filing_date', 'grant_date', 'status'];
    const entries = Object.entries(fields).filter(([k]) => allowed.includes(k));
    if (!entries.length) return;
    const set    = [...entries.map(([k]) => `${k} = ?`), 'updated_by = ?'].join(', ');
    const values = [...entries.map(([, v]) => v), updatedBy];
    await pool.execute(`UPDATE patents SET ${set} WHERE id = ?`, [...values, id]);
  }

  static async softDelete(id, deletedBy) {
    await pool.execute(
      'UPDATE patents SET deleted_at = NOW(), updated_by = ? WHERE id = ?',
      [deletedBy, id]
    );
  }

  // ── Patent–Author links ────────────────────────────────────────────────────

  static async syncAuthors(patentId, authorList) {
    // authorList: [{ author_id, contribution_order }]
    await pool.execute('DELETE FROM patent_authors WHERE patent_id = ?', [patentId]);
    if (!authorList || !authorList.length) return;
    const rows = authorList.map(a => [patentId, a.author_id, a.contribution_order || 1]);
    await pool.query(
      'INSERT INTO patent_authors (patent_id, author_id, contribution_order) VALUES ?', [rows]
    );
  }
}

module.exports = Patent;
