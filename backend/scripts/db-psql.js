#!/usr/bin/env node
/**
 * Run SQL files against Neon using the direct (non-pooled) connection when available.
 */
const { spawnSync } = require('child_process');
const path = require('path');

require('dotenv').config({ path: path.resolve(__dirname, '../../.env.local') });
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const fileFlag = process.argv.indexOf('-f');
if (fileFlag === -1 || !process.argv[fileFlag + 1]) {
  console.error('Usage: node scripts/db-psql.js -f <sql-file>');
  process.exit(1);
}

const sqlFile = path.resolve(process.cwd(), process.argv[fileFlag + 1]);
const databaseUrl =
  process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error('DATABASE_URL or DATABASE_URL_UNPOOLED must be set (e.g. via Neon .env.local).');
  process.exit(1);
}

const result = spawnSync('psql', [databaseUrl, '-f', sqlFile], {
  stdio: 'inherit',
  env: process.env,
});

process.exit(result.status ?? 1);