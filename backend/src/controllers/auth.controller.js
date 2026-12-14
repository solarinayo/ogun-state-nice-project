const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const env = require('../config/env');
const db = require('../config/db');
const ApiError = require('../utils/ApiError');
const { onboardingSchema, validateOnboardingForRoles } = require('../validators/onboarding.schema');

// Roles a person may pick for themselves. "admin" is never self-assigned.
const SELF_ASSIGNABLE_ROLES = ['equipment_owner', 'renter', 'supplier', 'buyer'];

const registerSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  full_name: z.string().trim().min(2).max(150),
  phone: z.string().trim().min(7, 'A reachable phone number is required').max(20),
  roles: z.array(z.enum(SELF_ASSIGNABLE_ROLES)).min(1, 'Choose at least one role'),
  onboarding: onboardingSchema,
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1, 'Password is required'),
});

const signToken = (userId, roles) =>
  jwt.sign({ sub: String(userId), roles }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

const getRoles = async (userId) => {
  const { rows } = await db.query(
    `SELECT r.name FROM user_roles ur JOIN roles r ON r.id = ur.role_id WHERE ur.user_id = $1`,
    [userId]
  );
  return rows.map((r) => r.name);
};

async function register(req, res) {
  const { email, password, full_name, phone, roles, onboarding } = req.body;
  const onboardingError = validateOnboardingForRoles(roles, onboarding);
  if (onboardingError) throw new ApiError(400, onboardingError);

  const passwordHash = await bcrypt.hash(password, 12);
  const onboardingJson = JSON.stringify(onboarding || {});

  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    const created = await client.query(
      `INSERT INTO users (email, password_hash, full_name, phone, onboarding_data)
       VALUES ($1, $2, $3, $4, $5::jsonb)
       RETURNING id, email, full_name, phone, status, created_at`,
      [email.toLowerCase(), passwordHash, full_name, phone, onboardingJson]
    );
    const user = created.rows[0];
    await client.query(
      `INSERT INTO user_roles (user_id, role_id)
       SELECT $1, id FROM roles WHERE name = ANY($2)`,
      [user.id, roles]
    );

    const isVendor = roles.includes('equipment_owner') || roles.includes('supplier');
    if (isVendor) {
      const vendor =
        onboarding?.equipment_owner || onboarding?.supplier || {};
      const applicationDetails = {
        roles: roles.filter((r) => r === 'equipment_owner' || r === 'supplier'),
        equipment_owner: onboarding?.equipment_owner ?? null,
        supplier: onboarding?.supplier ?? null,
      };
      await client.query(
        `INSERT INTO business_profiles (
           user_id, business_name, address, city, state, phone, email, cac_number,
           description, application_details, application_status, verified
         ) VALUES ($1, $2, $3, $4, 'Ogun', $5, $6, $7, $8, $9::jsonb, 'draft', FALSE)`,
        [
          user.id,
          vendor.business_name,
          vendor.address || vendor.warehouse_address,
          vendor.city,
          phone,
          email.toLowerCase(),
          vendor.cac_number || null,
          'Pending admin approval — application submitted via OGUN NICE registration.',
          JSON.stringify(applicationDetails),
        ]
      );
    }

    await client.query('COMMIT');

    res.status(201).json({ user: { ...user, roles }, token: signToken(user.id, roles) });
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23505') throw new ApiError(409, 'That email is already registered');
    throw err;
  } finally {
    client.release();
  }
}

async function login(req, res) {
  const { email, password } = req.body;
  const { rows } = await db.query(
    `SELECT id, email, full_name, phone, status, password_hash FROM users WHERE email = $1`,
    [email.toLowerCase()]
  );
  const user = rows[0];
  const valid = user && (await bcrypt.compare(password, user.password_hash));
  if (!valid) throw new ApiError(401, 'Incorrect email or password');
  if (user.status === 'suspended') throw new ApiError(403, 'This account has been suspended');

  const roles = await getRoles(user.id);
  delete user.password_hash;
  res.json({ user: { ...user, roles }, token: signToken(user.id, roles) });
}

async function me(req, res) {
  const { rows } = await db.query(
    `SELECT id, email, full_name, phone, status, created_at FROM users WHERE id = $1`,
    [req.user.id]
  );
  if (!rows[0]) throw new ApiError(404, 'User not found');
  const roles = await getRoles(req.user.id);
  res.json({ user: { ...rows[0], roles } });
}

module.exports = { register, login, me, registerSchema, loginSchema };
