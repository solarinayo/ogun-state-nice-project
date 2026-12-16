/**
 * Vercel re-exports the backend serverless handler so dependencies resolve from `backend/`.
 * (Requiring `serverless-http` here would fail — it is only installed under `backend/`.)
 */
const handler = require('../backend/src/vercel');

module.exports = handler;
module.exports.config = { maxDuration: 30 };