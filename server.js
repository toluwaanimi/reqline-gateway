require('dotenv').config();

const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

const apiRoutes = require('./routes');
const { customErrorHandler, notFoundHandler } = require('./utils/errorHandler');
const logger = require('./config/logger');

app.use(express.json());

app.use((req, res, next) => {
  logger.http(`Incoming Request: ${req.method} ${req.originalUrl}`, {
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
  });
  next();
});

app.use('/', apiRoutes);

app.use(notFoundHandler);
app.use(customErrorHandler);

// Only start the server if this file is run directly
if (require.main === module) {
  app.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`);
    logger.info(`Access the endpoint locally at: http://localhost:${PORT}/`);
    logger.info(
      'Send a POST request to this URL with a JSON body: {"reqline": "[YOUR STATEMENT]"}',
    );
  });
}

module.exports = app;
