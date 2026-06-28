const { pool } = require('../config/db');

const BookModel = {
  async findAll() {
    const { rows } = await pool.query(
      `SELECT * FROM books ORDER BY created_at DESC`
    );
    return rows;
  },

  async findById(id) {
    const { rows } = await pool.query(
      'SELECT * FROM books WHERE id = $1',
      [id]
    );
    return rows[0] || null;
  },

  async findByIsbn(isbn) {
    const { rows } = await pool.query(
      'SELECT * FROM books WHERE isbn = $1',
      [isbn]
    );
    return rows[0] || null;
  },

  async create({ title, author, isbn, category, quantity }) {
    const { rows } = await pool.query(
      `INSERT INTO books (title, author, isbn, category, quantity, available_quantity)
       VALUES ($1, $2, $3, $4, $5, $5)
       RETURNING *`,
      [title, author, isbn, category, quantity]
    );
    return rows[0];
  },

  async update(id, fields) {
    const allowedFields = ['title', 'author', 'isbn', 'category', 'quantity', 'available_quantity'];
    const updates = [];
    const values = [];
    let idx = 1;

    for (const [key, value] of Object.entries(fields)) {
      if (allowedFields.includes(key) && value !== undefined) {
        // Convert camelCase to snake_case
        const col = key.replace(/([A-Z])/g, '_$1').toLowerCase();
        updates.push(`${col} = $${idx++}`);
        values.push(value);
      }
    }

    if (updates.length === 0) return null;

    values.push(id);
    const { rows } = await pool.query(
      `UPDATE books SET ${updates.join(', ')} WHERE id = $${idx} RETURNING *`,
      values
    );
    return rows[0] || null;
  },

  async deleteById(id) {
    const { rowCount } = await pool.query(
      'DELETE FROM books WHERE id = $1',
      [id]
    );
    return rowCount > 0;
  },

  async decrementAvailable(id, client = pool) {
    const { rows } = await client.query(
      `UPDATE books
       SET available_quantity = available_quantity - 1
       WHERE id = $1 AND available_quantity > 0
       RETURNING *`,
      [id]
    );
    return rows[0] || null;
  },

  async incrementAvailable(id, client = pool) {
    const { rows } = await client.query(
      `UPDATE books
       SET available_quantity = available_quantity + 1
       WHERE id = $1
       RETURNING *`,
      [id]
    );
    return rows[0] || null;
  },
};

module.exports = BookModel;
