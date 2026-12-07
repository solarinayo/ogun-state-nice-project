const env = require('../config/env');

function notFound(req, res) {
  res.status(404).json({ error: { message: `Route not found: ${req.method} ${req.originalUrl}` } });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Known API errors
  if (err.status && err.message) {
    return res.status(err.status).json({
      error: { message: err.message, details: err.details },
    });
  }

  // Malformed JSON body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { message: 'Malformed JSON body' } });
  }

  // PostgreSQL: unique violation
  if (err.code === '23505') {
    return res.status(409).json({ error: { message: 'That record already exists' } });
  }
  // PostgreSQL: exclusion constraint violation (booking date overlap)
  if (err.code === '23P01') {
    return res.status(409).json({
      error: { message: 'These dates overlap an existing booking for this equipment' },
    });
  }
  // PostgreSQL: foreign key / check violation
  if (err.code === '23503' || err.code === '23514') {
    return res.status(400).json({ error: { message: 'Invalid data for this request' } });
  }

  console.error(err);
  res.status(500).json({
    error: {
      message: env.nodeEnv === 'production' ? 'Something went wrong' : err.message,
    },
  });
}

module.exports = { notFound, errorHandler };
