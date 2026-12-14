// Creates (or promotes) the first admin account.
//   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='a-long-password' npm run db:create-admin
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env.local') });
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const bcrypt = require('bcryptjs');
const db = require('../src/config/db');

async function main() {
  const email = (process.env.ADMIN_EMAIL || '').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  const fullName = process.env.ADMIN_NAME || 'OGUN NICE Admin';

  if (!email || password.length < 8) {
    console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 8 characters).');
    process.exit(1);
  }

  const hash = await bcrypt.hash(password, 12);
  const { rows } = await db.query(
    `INSERT INTO users (email, password_hash, full_name, status)
     VALUES ($1, $2, $3, 'approved')
     ON CONFLICT (email) DO UPDATE SET status = 'approved'
     RETURNING id`,
    [email, hash, fullName]
  );
  await db.query(
    `INSERT INTO user_roles (user_id, role_id)
     SELECT $1, id FROM roles WHERE name = 'admin'
     ON CONFLICT DO NOTHING`,
    [rows[0].id]
  );
  console.log(`Admin ready: ${email}`);
  await db.pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
