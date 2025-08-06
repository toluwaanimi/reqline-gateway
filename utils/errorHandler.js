const logger = require('../config/logger');

const customErrorHandler = (err, req, res, _next) => {
  logger.error('API Error caught by global handler.', {
    errorMessage: err.message,
    errorStack: err.stack,
    requestUrl: req.originalUrl,
    requestMethod: req.method,
    requestBody: req.body,
  });

  const statusCode = 400;

  res.status(statusCode).json({
    error: true,
    message: err.message || 'An unexpected server error occurred.',
  });
};

const notFoundHandler = (req, res, _next) => {
  logger.warn(`404 Not Found: ${req.method} ${req.originalUrl}`, {
    method: req.method,
    url: req.originalUrl,
  });
  res.status(404).json({
    error: true,
    message: `Endpoint not found: ${req.method} ${req.originalUrl}`,
  });
};

module.exports = {
  customErrorHandler,
  notFoundHandler,
};
