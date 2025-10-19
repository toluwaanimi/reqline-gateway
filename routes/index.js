const express = require('express');
const reqlineController = require('../controllers/reqlineController');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// Middleware for input validation
const validateReqlineInput = [
  body('field1').isString().withMessage('field1 must be a string'),
  body('field2').isInt().withMessage('field2 must be an integer'),
  // Add more validation rules as per the expected schema
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  }
];

router.post('/', validateReqlineInput, reqlineController.processReqline);

module.exports = router;