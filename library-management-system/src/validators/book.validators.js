const { body, param } = require('express-validator');

const createBookValidator = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ max: 255 }).withMessage('Title must not exceed 255 characters'),

  body('author')
    .trim()
    .notEmpty().withMessage('Author is required')
    .isLength({ max: 255 }).withMessage('Author must not exceed 255 characters'),

  body('isbn')
    .trim()
    .notEmpty().withMessage('ISBN is required')
    .matches(/^[\d\-X]+$/).withMessage('ISBN must contain only digits, hyphens, or X')
    .isLength({ min: 10, max: 20 }).withMessage('ISBN must be between 10 and 20 characters'),

  body('category')
    .trim()
    .notEmpty().withMessage('Category is required')
    .isLength({ max: 100 }).withMessage('Category must not exceed 100 characters'),

  body('quantity')
    .notEmpty().withMessage('Quantity is required')
    .isInt({ min: 1 }).withMessage('Quantity must be a positive integer'),
];

const updateBookValidator = [
  body('title')
    .optional()
    .trim()
    .notEmpty().withMessage('Title cannot be empty')
    .isLength({ max: 255 }).withMessage('Title must not exceed 255 characters'),

  body('author')
    .optional()
    .trim()
    .notEmpty().withMessage('Author cannot be empty')
    .isLength({ max: 255 }).withMessage('Author must not exceed 255 characters'),

  body('isbn')
    .optional()
    .trim()
    .matches(/^[\d\-X]+$/).withMessage('ISBN must contain only digits, hyphens, or X')
    .isLength({ min: 10, max: 20 }).withMessage('ISBN must be between 10 and 20 characters'),

  body('category')
    .optional()
    .trim()
    .notEmpty().withMessage('Category cannot be empty')
    .isLength({ max: 100 }).withMessage('Category must not exceed 100 characters'),

  body('quantity')
    .optional()
    .isInt({ min: 0 }).withMessage('Quantity must be a non-negative integer'),
];

const uuidParamValidator = [
  param('id')
    .isUUID().withMessage('Invalid ID format'),
];

module.exports = { createBookValidator, updateBookValidator, uuidParamValidator };
