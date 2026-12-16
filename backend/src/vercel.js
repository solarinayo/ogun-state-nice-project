const serverless = require('serverless-http');
const app = require('./app');

/**
 * Vercel serverless entry — same Express app as `server.js`, without `listen`.
 * pg keeps the event loop alive; without this, login/API calls hang until the lambda times out.
 */
module.exports = serverless(app, {
  request(_request, _event, context) {
    if (context) context.callbackWaitsForEmptyEventLoop = false;
  },
});