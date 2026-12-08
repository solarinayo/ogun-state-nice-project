const { z } = require('zod');

const equipmentOwnerOnboarding = z.object({
  business_name: z.string().trim().min(2).max(150),
  address: z.string().trim().min(5).max(300),
  city: z.string().trim().min(2).max(100),
  lga: z.string().trim().min(2).max(100).optional(),
  cac_number: z.string().trim().max(50).optional(),
  machine_types: z.array(z.string().trim().min(1).max(80)).min(1, 'Pick at least one machine type'),
  fleet_size: z.string().trim().min(1),
  has_operator_certification: z.boolean(),
  has_equipment_insurance: z.boolean(),
  maintenance_ack: z.literal(true, { errorMap: () => ({ message: 'Confirm equipment maintenance practices' }) }),
});

const renterOnboarding = z.object({
  organization_name: z.string().trim().min(2).max(150),
  site_address: z.string().trim().min(5).max(300),
  site_city: z.string().trim().min(2).max(100),
  site_lga: z.string().trim().min(2).max(100).optional(),
  intended_use: z.string().trim().min(10).max(800),
  operator_license_number: z.string().trim().max(80).optional(),
  has_safety_training: z.boolean(),
  safety_ack: z.literal(true, { errorMap: () => ({ message: 'Accept the rental safety terms' }) }),
  emergency_contact_name: z.string().trim().min(2).max(150),
  emergency_contact_phone: z.string().trim().min(7).max(20),
});

const supplierOnboarding = z.object({
  business_name: z.string().trim().min(2).max(150),
  address: z.string().trim().min(5).max(300),
  city: z.string().trim().min(2).max(100),
  lga: z.string().trim().min(2).max(100).optional(),
  cac_number: z.string().trim().max(50).optional(),
  warehouse_address: z.string().trim().min(5).max(300),
  material_categories: z.array(z.string().trim().min(1).max(80)).min(1, 'Pick at least one material category'),
  can_deliver: z.boolean(),
  quality_ack: z.literal(true, { errorMap: () => ({ message: 'Confirm material quality standards' }) }),
});

const buyerOnboarding = z.object({
  organization_name: z.string().trim().min(2).max(150),
  project_site: z.string().trim().min(5).max(300),
  city: z.string().trim().min(2).max(100),
  material_needs: z.array(z.string().trim().min(1).max(80)).min(1, 'Pick at least one material need'),
  site_safety_ack: z.literal(true, { errorMap: () => ({ message: 'Accept site safety requirements' }) }),
});

const onboardingSchema = z
  .object({
    equipment_owner: equipmentOwnerOnboarding.optional(),
    renter: renterOnboarding.optional(),
    supplier: supplierOnboarding.optional(),
    buyer: buyerOnboarding.optional(),
  })
  .optional();

function validateOnboardingForRoles(roles, onboarding) {
  if (!onboarding || typeof onboarding !== 'object') {
    return 'Complete the onboarding questions for your selected roles';
  }
  const checks = [
    ['equipment_owner', equipmentOwnerOnboarding],
    ['renter', renterOnboarding],
    ['supplier', supplierOnboarding],
    ['buyer', buyerOnboarding],
  ];
  for (const [role, schema] of checks) {
    if (!roles.includes(role)) continue;
    const parsed = schema.safeParse(onboarding[role]);
    if (!parsed.success) {
      const msg = parsed.error.errors[0]?.message || 'Invalid onboarding data';
      return msg;
    }
  }
  return null;
}

module.exports = {
  onboardingSchema,
  validateOnboardingForRoles,
};