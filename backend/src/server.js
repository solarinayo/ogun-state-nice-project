const app = require('./app');
const env = require('./config/env');

const server = app.listen(env.port, () => {
  console.log(`OGUN NICE API listening on http://localhost:${env.port}/api (${env.nodeEnv})`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(
      `Port ${env.port} is already in use. Another API is probably running.\n` +
        `  Check: curl http://localhost:${env.port}/api/health\n` +
        `  Stop it: lsof -ti:${env.port} | xargs kill`
    );
    process.exit(1);
  }
  throw err;
});
