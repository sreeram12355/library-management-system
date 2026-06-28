const router = require('express').Router();
const AuthController = require('../controllers/auth.controller');
const { registerValidator, loginValidator } = require('../validators/auth.validators');
const { handleValidationErrors } = require('../middleware/validation.middleware');

router.post('/register', registerValidator, handleValidationErrors, AuthController.register);
router.post('/login', loginValidator, handleValidationErrors, AuthController.login);

module.exports = router;
