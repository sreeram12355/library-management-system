const { pool } = require('../config/db');

const UserModel = {
  async findByEmail(email) {
    const { rows } = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    return rows[0] || null;
  },

  async findById(id) {
    const { rows } = await pool.query(
      'SELECT id, name, email, role, created_at FROM users WHERE id = $1',
      [id]
    );
    return rows[0] || null;
  },

  async create({ name, email, password, role = 'member' }) {
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, created_at`,
      [name, email, password, role]
    );
    return rows[0];
  },

  async findAllMembers() {
    const { rows } = await pool.query(
      `SELECT id, name, email, role, created_at
       FROM users
       WHERE role = 'member'
       ORDER BY created_at DESC`
    );
    return rows;
  },

  async deleteById(id) {
    const { rowCount } = await pool.query(
      'DELETE FROM users WHERE id = $1 AND role = $2',
      [id, 'member']
    );
    return rowCount > 0;
  },
};

module.exports = UserModel;
