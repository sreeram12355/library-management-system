const router = require('express').Router();
const BookController = require('../controllers/book.controller');
const { authenticate, authorizeLibrarian, authorizeMember } = require('../middleware/auth.middleware');
const { createBookValidator, updateBookValidator, uuidParamValidator } = require('../validators/book.validators');
const { handleValidationErrors } = require('../middleware/validation.middleware');

// Both roles can view books
router.get('/', authenticate, BookController.getAllBooks);
router.get('/:id', authenticate, uuidParamValidator, handleValidationErrors, BookController.getBookById);

// Librarian-only book management
router.post('/', authenticate, authorizeLibrarian, createBookValidator, handleValidationErrors, BookController.createBook);
router.put('/:id', authenticate, authorizeLibrarian, uuidParamValidator, updateBookValidator, handleValidationErrors, BookController.updateBook);
router.delete('/:id', authenticate, authorizeLibrarian, uuidParamValidator, handleValidationErrors, BookController.deleteBook);

// Member-only borrow/return
router.post('/:id/borrow', authenticate, authorizeMember, uuidParamValidator, handleValidationErrors, BookController.borrowBook);
router.post('/:id/return', authenticate, authorizeMember, uuidParamValidator, handleValidationErrors, BookController.returnBook);

module.exports = router;
