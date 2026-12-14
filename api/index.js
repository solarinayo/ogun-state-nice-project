const serverless = require('serverless-http');
const app = require('../backend/src/app');

/** Vercel serverless entry — same Express app as the backend service. */
module.exports = serverless(app);