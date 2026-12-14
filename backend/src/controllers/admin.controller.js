const { z } = require('zod');
const db = require('../config/db');
const ApiError = require('../utils/ApiError');
const { buildChecklist } = require('./profiles.controller');

const reviewSchema = z.object({
  action: z.enum(['approve', 'reject', 'needs_info', 'under_review']),
  notes: z.string().trim().max(2000).optional(),
});

async function listApplications(req, res) {
  const status = req.query.status;
  const params = [];
  let where = `WHERE bp.id IS NOT NULL`;
  if (status) {
    params.push(status);
    where += ` AND bp.application_status = $${params.length}`;
  } else {
    where += ` AND (
      bp.application_status IN ('submitted', 'under_review', 'needs_info', 'draft')
      OR u.status = 'pending'
    )`;
  }

  const { rows } = await db.query(
    `SELECT
       u.id AS user_id,
       u.email,
       u.full_name,
       u.phone,
       u.status AS user_status,
       u.created_at AS user_created_at,
       bp.id AS profile_id,
       bp.business_name,
       bp.city,
       bp.application_status,
       bp.verified,
       bp.compliance,
       bp.admin_review_notes,
       bp.updated_at AS profile_updated_at,
       COALESCE(
         (SELECT array_agg(r.name ORDER BY r.name)
          FROM user_roles ur JOIN roles r ON r.id = ur.role_id
          WHERE ur.user_id = u.id),
         ARRAY[]::text[]
       ) AS roles
     FROM users u
     INNER JOIN business_profiles bp ON bp.user_id = u.id
     ${where}
     ORDER BY bp.updated_at DESC
     LIMIT 100`,
    params
  );

  res.json({
    applications: rows.map((r) => ({
      user_id: r.user_id,
      email: r.email,
      full_name: r.full_name,
      phone: r.phone,
      user_status: r.user_status,
      roles: r.roles,
      business_name: r.business_name,
      city: r.city,
      application_status: r.application_status,
      verified: r.verified,
      compliance: r.compliance,
      admin_review_notes: r.admin_review_notes,
      profile_updated_at: r.profile_updated_at,
      user_created_at: r.user_created_at,
    })),
  });
}

async function reviewApplication(req, res) {
  const userId = Number(req.params.userId);
  if (!Number.isFinite(userId)) throw new ApiError(400, 'Invalid user id');
  if (userId === req.user.id) throw new ApiError(400, 'You cannot review your own account');

  const { action, notes } = reviewSchema.parse(req.body);

  const { rows: users } = await db.query(
    `SELECT id, email, full_name, phone, status, onboarding_data FROM users WHERE id = $1`,
    [userId]
  );
  const user = users[0];
  if (!user) throw new ApiError(404, 'User not found');

  const { rows: profiles } = await db.query(`SELECT * FROM business_profiles WHERE user_id = $1`, [userId]);
  const profile = profiles[0];
  if (!profile) throw new ApiError(404, 'No business profile for this user');

  let application_status = profile.application_status;
  let user_status = user.status;
  let verified = profile.verified;
  const admin_review_notes = notes ?? profile.admin_review_notes;

  if (action === 'approve') {
    application_status = 'approved';
    user_status = 'approved';
    verified = true;
  } else if (action === 'reject') {
    application_status = 'rejected';
    user_status = 'pending';
    verified = false;
  } else if (action === 'needs_info') {
    application_status = 'needs_info';
    user_status = 'pending';
    verified = false;
  } else if (action === 'under_review') {
    application_status = 'under_review';
  }

  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(`UPDATE users SET status = $2, updated_at = now() WHERE id = $1`, [userId, user_status]);
    const { rows } = await client.query(
      `UPDATE business_profiles
       SET application_status = $2,
           verified = $3,
           admin_review_notes = $4,
           updated_at = now()
       WHERE user_id = $1
       RETURNING *`,
      [userId, application_status, verified, admin_review_notes || null]
    );
    await client.query('COMMIT');

    const updatedProfile = rows[0];
    const checklist = buildChecklist({ ...user, status: user_status }, updatedProfile);

    res.json({
      application: {
        user_id: userId,
        user_status,
        application_status,
        verified,
        admin_review_notes,
        checklist: checklist.steps,
        progress: checklist.progress,
      },
    });
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

const userReviewSchema = z.object({
  action: z.enum(['approve', 'suspend']),
  notes: z.string().trim().max(2000).optional(),
});

async function listUsers(req, res) {
  const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
  const params = [];
  let where = 'WHERE 1=1';
  if (status && ['pending', 'approved', 'suspended'].includes(status)) {
    params.push(status);
    where += ` AND u.status = $${params.length}`;
  }

  const { rows } = await db.query(
    `SELECT
       u.id AS user_id,
       u.email,
       u.full_name,
       u.phone,
       u.status AS user_status,
       u.created_at,
       bp.business_name,
       bp.application_status,
       bp.verified,
       COALESCE(
         (SELECT array_agg(r.name ORDER BY r.name)
          FROM user_roles ur JOIN roles r ON r.id = ur.role_id
          WHERE ur.user_id = u.id),
         ARRAY[]::text[]
       ) AS roles
     FROM users u
     LEFT JOIN business_profiles bp ON bp.user_id = u.id
     ${where}
     ORDER BY
       CASE u.status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END,
       u.created_at DESC
     LIMIT 200`,
    params
  );

  res.json({
    users: rows.map((r) => ({
      user_id: r.user_id,
      email: r.email,
      full_name: r.full_name,
      phone: r.phone,
      user_status: r.user_status,
      roles: r.roles,
      business_name: r.business_name,
      application_status: r.application_status,
      verified: r.verified === true,
      created_at: r.created_at,
    })),
  });
}

async function reviewUser(req, res) {
  const userId = Number(req.params.userId);
  if (!Number.isFinite(userId)) throw new ApiError(400, 'Invalid user id');
  if (userId === req.user.id) throw new ApiError(400, 'You cannot modify your own account');

  const { action, notes } = userReviewSchema.parse(req.body);

  const { rows: users } = await db.query(
    `SELECT id, email, full_name, status FROM users WHERE id = $1`,
    [userId]
  );
  const user = users[0];
  if (!user) throw new ApiError(404, 'User not found');

  const roles = await db.query(
    `SELECT r.name FROM user_roles ur JOIN roles r ON r.id = ur.role_id WHERE ur.user_id = $1`,
    [userId]
  );
  const roleNames = roles.rows.map((r) => r.name);
  const isVendor = roleNames.includes('equipment_owner') || roleNames.includes('supplier');

  let user_status = action === 'approve' ? 'approved' : 'suspended';

  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(`UPDATE users SET status = $2, updated_at = now() WHERE id = $1`, [userId, user_status]);

    if (isVendor) {
      const { rows: profiles } = await client.query(`SELECT * FROM business_profiles WHERE user_id = $1`, [userId]);
      if (profiles[0]) {
        let application_status = profiles[0].application_status;
        let verified = profiles[0].verified;
        if (action === 'approve') {
          application_status = 'approved';
          verified = true;
        } else {
          verified = false;
        }
        const admin_review_notes = notes ?? profiles[0].admin_review_notes;
        await client.query(
          `UPDATE business_profiles
           SET application_status = $2, verified = $3, admin_review_notes = $4, updated_at = now()
           WHERE user_id = $1`,
          [userId, application_status, verified, admin_review_notes || null]
        );
      }
    }

    await client.query('COMMIT');
    res.json({ user_id: userId, user_status, verified: action === 'approve' && isVendor });
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function dashboardCounts(req, res) {
  const { rows } = await db.query(
    `SELECT
       (SELECT COUNT(*)::int FROM users WHERE status = 'pending') AS pending_users,
       (SELECT COUNT(*)::int FROM business_profiles WHERE application_status IN ('submitted', 'under_review', 'needs_info')) AS pending_applications,
       (SELECT COUNT(DISTINCT u.id)::int
        FROM users u
        INNER JOIN business_profiles bp ON bp.user_id = u.id
        WHERE EXISTS (
          SELECT 1 FROM user_roles ur
          JOIN roles r ON r.id = ur.role_id
          WHERE ur.user_id = u.id AND r.name IN ('equipment_owner', 'supplier')
        )
        AND (
          u.status = 'pending'
          OR bp.application_status IN ('submitted', 'under_review', 'needs_info', 'draft')
        )
       ) AS pending_vendors`
  );
  res.json(rows[0]);
}

module.exports = { listApplications, reviewApplication, listUsers, reviewUser, dashboardCounts };