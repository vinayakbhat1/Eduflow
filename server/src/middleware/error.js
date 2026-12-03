const HttpError = require('../utils/HttpError');

const notFound = (req, res, next) => next(new HttpError(404, `Route not found: ${req.method} ${req.originalUrl}`));

// Single place where errors become HTTP responses.
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  if (err instanceof HttpError) return res.status(err.status).json({ message: err.message });
  if (err.code === 11000) return res.status(409).json({ message: 'Duplicate entry' });
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid id' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Malformed JSON' });

  console.error(err); // log details server-side, never leak them to the client
  res.status(500).json({ message: 'Internal server error' });
};

module.exports = { notFound, errorHandler };
