const serverless = require('serverless-http');
const app = require('./app');

/** Vercel serverless entry — same Express app as `server.js`, without `listen`. */
module.exports = serverless(app);