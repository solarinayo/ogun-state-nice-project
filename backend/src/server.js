const app = require('./app');
const env = require('./config/env');

app.listen(env.port, () => {
  console.log(`NICE API listening on http://localhost:${env.port}/api (${env.nodeEnv})`);
});
