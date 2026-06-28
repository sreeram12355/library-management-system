const router = require('express').Router();
const MemberController = require('../controllers/member.controller');
const { authenticate, authorizeLibrarian, authorizeMember } = require('../middleware/auth.middleware');
const { uuidParamValidator } = require('../validators/book.validators');
const { handleValidationErrors } = require('../middleware/validation.middleware');

// Member: view own borrowed books
router.get('/me/books', authenticate, authorizeMember, MemberController.getMyBooks);

// Librarian: manage members
router.get('/', authenticate, authorizeLibrarian, MemberController.getAllMembers);
router.delete('/:id', authenticate, authorizeLibrarian, uuidParamValidator, handleValidationErrors, MemberController.deleteMember);

module.exports = router;
