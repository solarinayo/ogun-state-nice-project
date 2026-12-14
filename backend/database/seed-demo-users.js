// Creates approved demo accounts for admin, customer (buyer/renter), and vendor (owner/supplier).
//   npm run db:seed-demo
require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env.local') });
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const bcrypt = require('bcryptjs');
const db = require('../src/config/db');

const USERS = [
  {
    email: (process.env.DEMO_ADMIN_EMAIL || 'admin@nice.demo').toLowerCase(),
    password: process.env.DEMO_ADMIN_PASSWORD || 'NiceAdmin1!',
    full_name: process.env.DEMO_ADMIN_NAME || 'OGUN NICE Admin',
    roles: ['admin'],
  },
  {
    email: (process.env.DEMO_CUSTOMER_EMAIL || 'customer@nice.demo').toLowerCase(),
    password: process.env.DEMO_CUSTOMER_PASSWORD || 'NiceCustomer1!',
    full_name: process.env.DEMO_CUSTOMER_NAME || 'Demo Customer',
    roles: ['buyer', 'renter'],
  },
  {
    email: (process.env.DEMO_VENDOR_EMAIL || 'vendor@nice.demo').toLowerCase(),
    password: process.env.DEMO_VENDOR_PASSWORD || 'NiceVendor1!',
    full_name: process.env.DEMO_VENDOR_NAME || 'Demo Vendor',
    roles: ['equipment_owner', 'supplier'],
  },
];

async function upsertUser({ email, password, full_name, roles }) {
  const hash = await bcrypt.hash(password, 12);
  const { rows } = await db.query(
    `INSERT INTO users (email, password_hash, full_name, status)
     VALUES ($1, $2, $3, 'approved')
     ON CONFLICT (email) DO UPDATE
       SET password_hash = EXCLUDED.password_hash,
           full_name = EXCLUDED.full_name,
           status = 'approved'
     RETURNING id`,
    [email, hash, full_name]
  );
  const userId = rows[0].id;
  await db.query(`DELETE FROM user_roles WHERE user_id = $1`, [userId]);
  await db.query(
    `INSERT INTO user_roles (user_id, role_id)
     SELECT $1, id FROM roles WHERE name = ANY($2)`,
    [userId, roles]
  );
  console.log(`  ${email}  [${roles.join(', ')}]`);
  return userId;
}

async function ensureVendorProfile(userId, email) {
  await db.query(
    `INSERT INTO business_profiles (
       user_id, business_name, address, city, state, phone, email,
       application_status, verified, description, compliance
     ) VALUES ($1, 'Demo Plant & Materials Ltd', '12 Cluster Road', 'Abeokuta', 'Ogun', NULL, $2,
       'approved', TRUE, 'Demo vendor — pre-approved for testing.', $3::jsonb)
     ON CONFLICT (user_id) DO UPDATE SET
       application_status = 'approved',
       verified = TRUE`,
    [
      userId,
      email,
      JSON.stringify({
        cac_number: 'RC0000000',
        payout_account_name: 'Demo Plant & Materials Ltd',
        safety_officer_name: 'Demo Safety Lead',
        safety_officer_phone: '+2348000000000',
        no_stolen_equipment_ack: true,
        litigation_declared: false,
        cluster_verification_consent: true,
      }),
    ]
  );
}

async function main() {
  console.log('Demo users:');
  for (const u of USERS) {
    if (u.password.length < 8) {
      console.error(`Password for ${u.email} must be at least 8 characters.`);
      process.exit(1);
    }
    const userId = await upsertUser(u);
    if (u.roles.includes('equipment_owner') || u.roles.includes('supplier')) {
      await ensureVendorProfile(userId, u.email);
    }
    console.log(`  ${u.email}  ${u.password}`);
  }
  await db.pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});