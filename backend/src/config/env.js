const path = require('path');

// Neon CLI writes DATABASE_URL to the repo root (.env.local). Local overrides stay in backend/.env.
require('dotenv').config({ path: path.resolve(__dirname, '../../../.env.local') });
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const DEV_SECRET = 'dev-only-secret-change-me';

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 4000,
  databaseUrl:
    process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/nice',
  /** Non-pooled URL for psql migrations (Neon best practice). Falls back to DATABASE_URL. */
  databaseUrlUnpooled:
    process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/nice',
  jwtSecret: process.env.JWT_SECRET || DEV_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  corsOrigin:
    process.env.CORS_ORIGIN ||
    (process.env.VERCEL_URL
      ? `http://localhost:3000,https://${process.env.VERCEL_URL}${process.env.VERCEL_BRANCH_URL ? `,https://${process.env.VERCEL_BRANCH_URL}` : ''}`
      : 'http://localhost:3000'),
  googleClientId: process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '',
};

if (env.nodeEnv === 'production' && env.jwtSecret === DEV_SECRET) {
  throw new Error('JWT_SECRET must be set in production');
}

if (
  env.nodeEnv === 'production' &&
  (!process.env.DATABASE_URL ||
    env.databaseUrl.includes('localhost') ||
    env.databaseUrl.includes('127.0.0.1'))
) {
  throw new Error('DATABASE_URL must be set to your Neon (or production) Postgres URL on Vercel');
}

module.exports = env;
