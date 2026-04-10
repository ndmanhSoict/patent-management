const pool = require('../config/db');

class AuditLog {
  static async log({ userId, action, resourceType, resourceId, oldData, newData, ipAddress, userAgent }) {
    await pool.execute(
      `INSERT INTO audit_logs
         (user_id, action, resource_type, resource_id, old_data, new_data, ip_address, user_agent)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId     || null,
        action,
        resourceType,
        resourceId || null,
        oldData    ? JSON.stringify(oldData)  : null,
        newData    ? JSON.stringify(newData)  : null,
        ipAddress  || null,
        userAgent  || null,
      ]
    );
  }

  static async findAll({ page = 1, limit = 50, userId, action, resourceType } = {}) {
    const offset = (page - 1) * limit;
    const params = [];
    let where = 'WHERE 1=1';

    if (userId)       { where += ' AND al.user_id = ?';       params.push(userId); }
    if (action)       { where += ' AND al.action = ?';        params.push(action); }
    if (resourceType) { where += ' AND al.resource_type = ?'; params.push(resourceType); }

    const [rows] = await pool.query(
      `SELECT al.*, u.full_name AS user_name, u.email AS user_email
       FROM audit_logs al
       LEFT JOIN users u ON u.id = al.user_id
       ${where}
       ORDER BY al.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );
    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total FROM audit_logs al ${where}`, params
    );
    return { logs: rows, total };
  }
}

module.exports = AuditLog;
