const serverless = require('serverless-http');
const app = require('../backend/src/app');

/** Vercel serverless entry — same Express app as the backend service. */
const handler = serverless(app);

module.exports = handler;
module.exports.config = { maxDuration: 30 };