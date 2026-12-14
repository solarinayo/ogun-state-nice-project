const { z } = require('zod');
const db = require('../config/db');
const ApiError = require('../utils/ApiError');

const VENDOR_ROLES = ['equipment_owner', 'supplier'];

const complianceSchema = z.object({
  cac_number: z.string().trim().min(3).max(50),
  tin: z.string().trim().max(40).optional().or(z.literal('')),
  payout_account_name: z.string().trim().min(2).max(150),
  safety_officer_name: z.string().trim().min(2).max(150),
  safety_officer_phone: z.string().trim().min(7).max(20),
  no_stolen_equipment_ack: z.literal(true),
  litigation_declared: z.boolean(),
  litigation_details: z.string().trim().max(500).optional(),
  cluster_verification_consent: z.literal(true),
});

function complianceComplete(compliance) {
  const parsed = complianceSchema.safeParse(compliance);
  if (!parsed.success) return false;
  if (parsed.data.litigation_declared && !parsed.data.litigation_details?.trim()) return false;
  return true;
}

function buildChecklist(user, profile) {
  const compliance = profile?.compliance || {};
  const onboarding = user.onboarding_data || {};
  const hasVendorOnboarding =
    Boolean(onboarding.equipment_owner) || Boolean(onboarding.supplier);
  const steps = [
    {
      id: 'account',
      label: 'Account created',
      done: true,
      hint: 'Your OGUN NICE login is active.',
    },
    {
      id: 'roles',
      label: 'Roles & business profile',
      done: hasVendorOnboarding || Boolean(profile?.business_name),
      hint: 'Equipment owner / supplier details from registration.',
    },
    {
      id: 'cac',
      label: 'CAC & payout details',
      done: Boolean(compliance.cac_number && compliance.payout_account_name),
      hint: 'Corporate Affairs Commission number and payout account name.',
    },
    {
      id: 'safety',
      label: 'Safety & compliance',
      done: complianceComplete(compliance),
      hint: 'Attestations and cluster safety officer contact.',
    },
    {
      id: 'review',
      label: 'Admin review',
      done: profile?.application_status === 'approved' || user.status === 'approved',
      hint: 'Ogun cluster admin verifies your application.',
    },
    {
      id: 'live',
      label: 'Listings enabled',
      done: user.status === 'approved' && profile?.verified === true,
      hint: 'Publish equipment and material listings.',
    },
  ];
  const doneCount = steps.filter((s) => s.done).length;
  return { steps, progress: Math.round((doneCount / steps.length) * 100) };
}

async function getUserWithOnboarding(userId) {
  const { rows } = await db.query(
    `SELECT id, email, full_name, phone, status, onboarding_data FROM users WHERE id = $1`,
    [userId]
  );
  return rows[0];
}

async function getProfileByUser(userId) {
  const { rows } = await db.query(`SELECT * FROM business_profiles WHERE user_id = $1`, [userId]);
  return rows[0] || null;
}

function isVendor(roles) {
  return roles.some((r) => VENDOR_ROLES.includes(r));
}

async function getMyApplication(req, res) {
  if (!isVendor(req.user.roles)) {
    return res.json({ vendor: false, application: null });
  }

  const user = await getUserWithOnboarding(req.user.id);
  let profile = await getProfileByUser(req.user.id);

  if (!profile) {
    const onboarding = user.onboarding_data || {};
    const vendor = onboarding.equipment_owner || onboarding.supplier || {};
    if (!vendor.business_name) {
      return res.json({
        vendor: true,
        application: {
          profile: null,
          checklist: buildChecklist(user, null).steps,
          progress: 0,
          can_submit: false,
        },
      });
    }
    const { rows } = await db.query(
      `INSERT INTO business_profiles (
         user_id, business_name, address, city, state, phone, email, cac_number,
         description, application_details, application_status, compliance, verified
       ) VALUES ($1, $2, $3, $4, 'Ogun', $5, $6, $7, $8, $9::jsonb, 'draft', '{}'::jsonb, FALSE)
       RETURNING *`,
      [
        req.user.id,
        vendor.business_name,
        vendor.address || vendor.warehouse_address || '',
        vendor.city || '',
        user.phone,
        user.email,
        vendor.cac_number || null,
        'Application started from dashboard.',
        JSON.stringify({ from: 'dashboard_backfill', onboarding }),
      ]
    );
    profile = rows[0];
  }

  const checklist = buildChecklist(user, profile);
  const canSubmit =
    complianceComplete(profile.compliance) &&
    ['draft', 'needs_info', 'rejected'].includes(profile.application_status);

  res.json({
    vendor: true,
    application: {
      user_status: user.status,
      profile: {
        id: profile.id,
        business_name: profile.business_name,
        address: profile.address,
        city: profile.city,
        state: profile.state,
        cac_number: profile.cac_number,
        verified: profile.verified,
        application_status: profile.application_status,
        admin_review_notes: profile.admin_review_notes,
        compliance: profile.compliance,
        application_details: profile.application_details,
        updated_at: profile.updated_at,
      },
      onboarding: user.onboarding_data,
      checklist: checklist.steps,
      progress: checklist.progress,
      can_submit: canSubmit,
    },
  });
}

async function updateMyCompliance(req, res) {
  if (!isVendor(req.user.roles)) throw new ApiError(403, 'Only listing vendors can update this application');

  const user = await getUserWithOnboarding(req.user.id);
  let profile = await getProfileByUser(req.user.id);
  if (!profile) throw new ApiError(404, 'Start by completing registration as an equipment owner or supplier');

  if (['approved'].includes(profile.application_status) && profile.verified) {
    throw new ApiError(400, 'Your application is already approved');
  }

  const updateComplianceSchema = z
    .object({
      cac_number: z.string().trim().min(3).max(50).optional(),
      tin: z.string().trim().max(40).optional(),
      payout_account_name: z.string().trim().min(2).max(150).optional(),
      safety_officer_name: z.string().trim().min(2).max(150).optional(),
      safety_officer_phone: z.string().trim().min(7).max(20).optional(),
      no_stolen_equipment_ack: z.boolean().optional(),
      litigation_declared: z.boolean().optional(),
      litigation_details: z.string().trim().max(500).optional(),
      cluster_verification_consent: z.boolean().optional(),
    })
    .parse(req.body);
  const body = updateComplianceSchema;
  const merged = { ...profile.compliance, ...body };

  if (merged.litigation_declared === false) merged.litigation_details = '';

  const { rows } = await db.query(
    `UPDATE business_profiles
     SET compliance = $2::jsonb,
         cac_number = COALESCE($3, cac_number),
         application_status = CASE
           WHEN application_status IN ('rejected', 'needs_info') AND $4 THEN 'draft'
           ELSE application_status
         END,
         updated_at = now()
     WHERE user_id = $1
     RETURNING *`,
    [
      req.user.id,
      JSON.stringify(merged),
      body.cac_number || null,
      complianceComplete(merged),
    ]
  );
  profile = rows[0];

  const checklist = buildChecklist(user, profile);
  res.json({
    profile: {
      id: profile.id,
      application_status: profile.application_status,
      compliance: profile.compliance,
      cac_number: profile.cac_number,
      admin_review_notes: profile.admin_review_notes,
      verified: profile.verified,
    },
    checklist: checklist.steps,
    progress: checklist.progress,
    can_submit:
      complianceComplete(profile.compliance) &&
      ['draft', 'needs_info', 'rejected'].includes(profile.application_status),
  });
}

async function submitMyApplication(req, res) {
  if (!isVendor(req.user.roles)) throw new ApiError(403, 'Only listing vendors can submit an application');

  const user = await getUserWithOnboarding(req.user.id);
  const profile = await getProfileByUser(req.user.id);
  if (!profile) throw new ApiError(404, 'Business profile not found');

  if (!complianceComplete(profile.compliance)) {
    throw new ApiError(400, 'Complete CAC, payout, safety officer, and compliance attestations first');
  }

  const compliance = {
    ...profile.compliance,
    submitted_at: new Date().toISOString(),
  };

  const { rows } = await db.query(
    `UPDATE business_profiles
     SET compliance = $2::jsonb,
         application_status = 'submitted',
         updated_at = now()
     WHERE user_id = $1 AND application_status IN ('draft', 'needs_info', 'rejected')
     RETURNING *`,
    [req.user.id, JSON.stringify(compliance)]
  );

  if (!rows[0]) throw new ApiError(400, 'Application cannot be submitted in its current state');

  const checklist = buildChecklist(user, rows[0]);
  res.json({
    profile: {
      application_status: rows[0].application_status,
      compliance: rows[0].compliance,
    },
    checklist: checklist.steps,
    progress: checklist.progress,
    message: 'Application submitted. An admin will review it shortly.',
  });
}

module.exports = {
  getMyApplication,
  updateMyCompliance,
  submitMyApplication,
  complianceSchema,
  complianceComplete,
  buildChecklist,
  isVendor,
};