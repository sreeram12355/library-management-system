const { pool } = require('../config/db');

const BorrowingModel = {
  async findActiveBorrowing(userId, bookId) {
    const { rows } = await pool.query(
      `SELECT * FROM borrowings
       WHERE user_id = $1 AND book_id = $2 AND status = 'borrowed'`,
      [userId, bookId]
    );
    return rows[0] || null;
  },

  async create(userId, bookId, client = pool) {
    const { rows } = await client.query(
      `INSERT INTO borrowings (user_id, book_id)
       VALUES ($1, $2)
       RETURNING *`,
      [userId, bookId]
    );
    return rows[0];
  },

  async returnBook(userId, bookId, client = pool) {
    const { rows } = await client.query(
      `UPDATE borrowings
       SET status = 'returned', returned_at = NOW()
       WHERE user_id = $1 AND book_id = $2 AND status = 'borrowed'
       RETURNING *`,
      [userId, bookId]
    );
    return rows[0] || null;
  },

  async findByUserId(userId) {
    const { rows } = await pool.query(
      `SELECT
         b.id,
         b.title,
         b.author,
         b.isbn,
         b.category,
         br.borrowed_at,
         br.returned_at,
         br.status
       FROM borrowings br
       JOIN books b ON b.id = br.book_id
       WHERE br.user_id = $1
       ORDER BY br.borrowed_at DESC`,
      [userId]
    );
    return rows;
  },
};

module.exports = BorrowingModel;
