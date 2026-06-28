const BookModel = require('../models/book.model');
const BorrowingModel = require('../models/borrowing.model');
const { pool } = require('../config/db');

const BookController = {
  async getAllBooks(req, res) {
    try {
      const books = await BookModel.findAll();
      return res.status(200).json({
        success: true,
        data: { books, total: books.length },
      });
    } catch (err) {
      console.error('Get all books error:', err);
      return res.status(500).json({ success: false, message: 'Internal server error.' });
    }
  },

  async getBookById(req, res) {
    try {
      const book = await BookModel.findById(req.params.id);
      if (!book) {
        return res.status(404).json({ success: false, message: 'Book not found.' });
      }
      return res.status(200).json({ success: true, data: { book } });
    } catch (err) {
      console.error('Get book error:', err);
      return res.status(500).json({ success: false, message: 'Internal server error.' });
    }
  },

  async createBook(req, res) {
    try {
      const { title, author, isbn, category, quantity } = req.body;

      const existing = await BookModel.findByIsbn(isbn);
      if (existing) {
        return res.status(409).json({
          success: false,
          message: 'A book with this ISBN already exists.',
        });
      }

      const book = await BookModel.create({ title, author, isbn, category, quantity });
      return res.status(201).json({
        success: true,
        message: 'Book added successfully.',
        data: { book },
      });
    } catch (err) {
      console.error('Create book error:', err);
      return res.status(500).json({ success: false, message: 'Internal server error.' });
    }
  },

  async updateBook(req, res) {
    try {
      const book = await BookModel.findById(req.params.id);
      if (!book) {
        return res.status(404).json({ success: false, message: 'Book not found.' });
      }

      const { title, author, isbn, category, quantity } = req.body;

      // If ISBN is being changed, check for conflicts
      if (isbn && isbn !== book.isbn) {
        const existing = await BookModel.findByIsbn(isbn);
        if (existing) {
          return res.status(409).json({
            success: false,
            message: 'A book with this ISBN already exists.',
          });
        }
      }

      // If quantity is being reduced, ensure it doesn't go below borrowed count
      let availableQuantity;
      if (quantity !== undefined) {
        const borrowed = book.quantity - book.available_quantity;
        if (quantity < borrowed) {
          return res.status(400).json({
            success: false,
            message: `Cannot set quantity below the number of currently borrowed copies (${borrowed}).`,
          });
        }
        availableQuantity = quantity - borrowed;
      }

      const updates = {};
      if (title) updates.title = title;
      if (author) updates.author = author;
      if (isbn) updates.isbn = isbn;
      if (category) updates.category = category;
      if (quantity !== undefined) {
        updates.quantity = quantity;
        updates.available_quantity = availableQuantity;
      }

      const updated = await BookModel.update(req.params.id, updates);
      return res.status(200).json({
        success: true,
        message: 'Book updated successfully.',
        data: { book: updated },
      });
    } catch (err) {
      console.error('Update book error:', err);
      return res.status(500).json({ success: false, message: 'Internal server error.' });
    }
  },

  async deleteBook(req, res) {
    try {
      const book = await BookModel.findById(req.params.id);
      if (!book) {
        return res.status(404).json({ success: false, message: 'Book not found.' });
      }

      const borrowed = book.quantity - book.available_quantity;
      if (borrowed > 0) {
        return res.status(400).json({
          success: false,
          message: `Cannot delete book with ${borrowed} copy/copies currently borrowed.`,
        });
      }

      await BookModel.deleteById(req.params.id);
      return res.status(200).json({
        success: true,
        message: 'Book deleted successfully.',
      });
    } catch (err) {
      console.error('Delete book error:', err);
      return res.status(500).json({ success: false, message: 'Internal server error.' });
    }
  },

  async borrowBook(req, res) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const book = await BookModel.findById(req.params.id);
      if (!book) {
        await client.query('ROLLBACK');
        return res.status(404).json({ success: false, message: 'Book not found.' });
      }

      if (book.available_quantity === 0) {
        await client.query('ROLLBACK');
        return res.status(400).json({ success: false, message: 'Book is currently unavailable.' });
      }

      const alreadyBorrowed = await BorrowingModel.findActiveBorrowing(req.user.id, book.id);
      if (alreadyBorrowed) {
        await client.query('ROLLBACK');
        return res.status(400).json({
          success: false,
          message: 'You have already borrowed this book. Please return it first.',
        });
      }

      await BookModel.decrementAvailable(book.id, client);
      const borrowing = await BorrowingModel.create(req.user.id, book.id, client);

      await client.query('COMMIT');

      return res.status(200).json({
        success: true,
        message: 'Book borrowed successfully.',
        data: { borrowing },
      });
    } catch (err) {
      await client.query('ROLLBACK');
      console.error('Borrow book error:', err);
      return res.status(500).json({ success: false, message: 'Internal server error.' });
    } finally {
      client.release();
    }
  },

  async returnBook(req, res) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const book = await BookModel.findById(req.params.id);
      if (!book) {
        await client.query('ROLLBACK');
        return res.status(404).json({ success: false, message: 'Book not found.' });
      }

      const borrowing = await BorrowingModel.findActiveBorrowing(req.user.id, book.id);
      if (!borrowing) {
        await client.query('ROLLBACK');
        return res.status(400).json({
          success: false,
          message: 'You have not borrowed this book.',
        });
      }

      const returned = await BorrowingModel.returnBook(req.user.id, book.id, client);
      await BookModel.incrementAvailable(book.id, client);

      await client.query('COMMIT');

      return res.status(200).json({
        success: true,
        message: 'Book returned successfully.',
        data: { borrowing: returned },
      });
    } catch (err) {
      await client.query('ROLLBACK');
      console.error('Return book error:', err);
      return res.status(500).json({ success: false, message: 'Internal server error.' });
    } finally {
      client.release();
    }
  },
};

module.exports = BookController;
