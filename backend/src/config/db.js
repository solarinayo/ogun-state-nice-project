const { Pool, types } = require('pg');
const env = require('./env');

// NUMERIC (money) comes back from Postgres as a string by default; return numbers instead.
types.setTypeParser(1700, (val) => (val === null ? null : parseFloat(val)));
// DATE comes back as a JS Date at local midnight, which shifts days across time zones
// and would break booking overlap logic. Keep it as the plain 'YYYY-MM-DD' string.
types.setTypeParser(1082, (val) => val);

const onServerless = Boolean(process.env.VERCEL);

// The pool connects lazily, so importing this file never needs a running database.
const pool = new Pool({
  connectionString: env.databaseUrl,
  connectionTimeoutMillis: 8_000,
  idleTimeoutMillis: onServerless ? 1_000 : 10_000,
  max: onServerless ? 1 : 10,
  // Neon requires TLS; sslmode=require on the URL is sufficient for node-postgres.
  ssl: env.databaseUrl.includes('neon.tech') ? { rejectUnauthorized: true } : undefined,
});

const query = (text, params) => pool.query(text, params);

module.exports = { pool, query };
