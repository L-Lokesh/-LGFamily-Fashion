const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

function validate(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  const details = result.array().map((err) => ({ field: err.path, message: err.msg }));
  next(new ApiError(422, details[0]?.message || 'Validation failed', details));
}

module.exports = validate;
