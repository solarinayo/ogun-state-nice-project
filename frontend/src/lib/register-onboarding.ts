import type { RoleName } from '@/types';

export const EQUIPMENT_MACHINE_OPTIONS = [
  'Excavators',
  'Bulldozers',
  'Cranes',
  'Concrete mixers',
  'Generators',
  'Tippers and trucks',
  'Rollers and compactors',
  'Forklifts',
  'Water pumps',
  'Scaffolding',
  'Other heavy equipment',
] as const;

export const MATERIAL_CATEGORY_OPTIONS = [
  'Cement',
  'Sand and granite',
  'Iron rods and steel',
  'Roofing sheets',
  'Blocks and bricks',
  'Timber',
  'Paints',
  'Plumbing',
  'Electrical',
  'Tiles',
] as const;

export const FLEET_SIZE_OPTIONS = ['1–2 machines', '3–5 machines', '6–10 machines', 'More than 10'] as const;

export type VendorBusinessDraft = {
  business_name: string;
  address: string;
  city: string;
  lga: string;
  cac_number: string;
};

export type EquipmentOwnerDraft = {
  machine_types: string[];
  fleet_size: (typeof FLEET_SIZE_OPTIONS)[number] | '';
  has_operator_certification: boolean;
  has_equipment_insurance: boolean;
  maintenance_ack: boolean;
};

export type RenterDraft = {
  organization_name: string;
  site_address: string;
  site_city: string;
  site_lga: string;
  intended_use: string;
  operator_license_number: string;
  has_safety_training: boolean;
  safety_ack: boolean;
  emergency_contact_name: string;
  emergency_contact_phone: string;
};

export type SupplierDraft = {
  material_categories: string[];
  warehouse_address: string;
  can_deliver: boolean;
  quality_ack: boolean;
};

export type BuyerDraft = {
  organization_name: string;
  project_site: string;
  city: string;
  material_needs: string[];
  site_safety_ack: boolean;
};

export type OnboardingDraft = {
  vendor: VendorBusinessDraft;
  equipment_owner: EquipmentOwnerDraft;
  renter: RenterDraft;
  supplier: SupplierDraft;
  buyer: BuyerDraft;
};

export const emptyVendor = (): VendorBusinessDraft => ({
  business_name: '',
  address: '',
  city: '',
  lga: '',
  cac_number: '',
});

export const emptyOwner = (): EquipmentOwnerDraft => ({
  machine_types: [],
  fleet_size: '',
  has_operator_certification: false,
  has_equipment_insurance: false,
  maintenance_ack: false,
});

export const emptyRenter = (): RenterDraft => ({
  organization_name: '',
  site_address: '',
  site_city: '',
  site_lga: '',
  intended_use: '',
  operator_license_number: '',
  has_safety_training: false,
  safety_ack: false,
  emergency_contact_name: '',
  emergency_contact_phone: '',
});

export const emptySupplier = (): SupplierDraft => ({
  material_categories: [],
  warehouse_address: '',
  can_deliver: false,
  quality_ack: false,
});

export const emptyBuyer = (): BuyerDraft => ({
  organization_name: '',
  project_site: '',
  city: '',
  material_needs: [],
  site_safety_ack: false,
});

export const emptyOnboarding = (): OnboardingDraft => ({
  vendor: emptyVendor(),
  equipment_owner: emptyOwner(),
  renter: emptyRenter(),
  supplier: emptySupplier(),
  buyer: emptyBuyer(),
});

export type RegisterStepId =
  | 'markets'
  | 'role_modes'
  | 'contact'
  | 'business'
  | 'owner'
  | 'supplier'
  | 'renter'
  | 'buyer'
  | 'account'
  | 'review';

export const STEP_LABELS: Record<RegisterStepId, string> = {
  markets: 'Market',
  role_modes: 'Your role',
  contact: 'Contact',
  business: 'Business',
  owner: 'Equipment',
  supplier: 'Materials',
  renter: 'Rental use',
  buyer: 'Procurement',
  account: 'Account',
  review: 'Confirm',
};

export function buildRegisterSteps(roles: RoleName[]): RegisterStepId[] {
  const steps: RegisterStepId[] = ['markets', 'role_modes', 'contact'];
  const needsBusiness = roles.includes('equipment_owner') || roles.includes('supplier');
  if (needsBusiness) steps.push('business');
  if (roles.includes('equipment_owner')) steps.push('owner');
  if (roles.includes('supplier')) steps.push('supplier');
  if (roles.includes('renter')) steps.push('renter');
  if (roles.includes('buyer')) steps.push('buyer');
  steps.push('account', 'review');
  return steps;
}

export function needsVendorBusiness(roles: RoleName[]) {
  return roles.includes('equipment_owner') || roles.includes('supplier');
}

export function vendorBusinessValid(v: VendorBusinessDraft) {
  return v.business_name.trim().length >= 2 && v.address.trim().length >= 5 && v.city.trim().length >= 2;
}

export function ownerValid(o: EquipmentOwnerDraft) {
  return (
    o.machine_types.length > 0 &&
    o.fleet_size !== '' &&
    o.maintenance_ack
  );
}

export function renterValid(r: RenterDraft) {
  return (
    r.organization_name.trim().length >= 2 &&
    r.site_address.trim().length >= 5 &&
    r.site_city.trim().length >= 2 &&
    r.intended_use.trim().length >= 10 &&
    r.safety_ack &&
    r.emergency_contact_name.trim().length >= 2 &&
    r.emergency_contact_phone.replace(/\D/g, '').length >= 7
  );
}

export function supplierValid(s: SupplierDraft, vendor: VendorBusinessDraft) {
  const warehouse = s.warehouse_address.trim() || vendor.address.trim();
  return s.material_categories.length > 0 && warehouse.length >= 5 && s.quality_ack;
}

export function buyerValid(b: BuyerDraft) {
  return (
    b.organization_name.trim().length >= 2 &&
    b.project_site.trim().length >= 5 &&
    b.city.trim().length >= 2 &&
    b.material_needs.length > 0 &&
    b.site_safety_ack
  );
}

export function stepCanContinue(
  step: RegisterStepId,
  roles: RoleName[],
  phone: string,
  fullName: string,
  onboarding: OnboardingDraft,
  email: string,
  password: string,
  markets: ('equipment' | 'materials')[] = [],
  equipmentModes: RoleName[] = [],
  materialModes: RoleName[] = []
): boolean {
  switch (step) {
    case 'markets':
      return markets.length > 0;
    case 'role_modes': {
      const eqOk = !markets.includes('equipment') || equipmentModes.length > 0;
      const matOk = !markets.includes('materials') || materialModes.length > 0;
      return eqOk && matOk && roles.length > 0;
    }
    case 'contact':
      return fullName.trim().length >= 2 && phone.replace(/\D/g, '').length >= 7;
    case 'business':
      return vendorBusinessValid(onboarding.vendor);
    case 'owner':
      return ownerValid(onboarding.equipment_owner);
    case 'supplier':
      return supplierValid(onboarding.supplier, onboarding.vendor);
    case 'renter':
      return renterValid(onboarding.renter);
    case 'buyer':
      return buyerValid(onboarding.buyer);
    case 'account':
      return email.includes('@') && password.length >= 8;
    case 'review':
      return true;
    default:
      return false;
  }
}

/** Payload sent to POST /auth/register */
export function buildOnboardingPayload(roles: RoleName[], onboarding: OnboardingDraft) {
  const payload: Record<string, unknown> = {};
  if (roles.includes('equipment_owner')) {
    payload.equipment_owner = {
      ...onboarding.vendor,
      business_name: onboarding.vendor.business_name.trim(),
      address: onboarding.vendor.address.trim(),
      city: onboarding.vendor.city.trim(),
      lga: onboarding.vendor.lga.trim() || undefined,
      cac_number: onboarding.vendor.cac_number.trim() || undefined,
      machine_types: onboarding.equipment_owner.machine_types,
      fleet_size: onboarding.equipment_owner.fleet_size,
      has_operator_certification: onboarding.equipment_owner.has_operator_certification,
      has_equipment_insurance: onboarding.equipment_owner.has_equipment_insurance,
      maintenance_ack: onboarding.equipment_owner.maintenance_ack,
    };
  }
  if (roles.includes('supplier')) {
    const warehouse =
      onboarding.supplier.warehouse_address.trim() || onboarding.vendor.address.trim();
    payload.supplier = {
      business_name: onboarding.vendor.business_name.trim(),
      address: onboarding.vendor.address.trim(),
      city: onboarding.vendor.city.trim(),
      lga: onboarding.vendor.lga.trim() || undefined,
      cac_number: onboarding.vendor.cac_number.trim() || undefined,
      warehouse_address: warehouse,
      material_categories: onboarding.supplier.material_categories,
      can_deliver: onboarding.supplier.can_deliver,
      quality_ack: onboarding.supplier.quality_ack,
    };
  }
  if (roles.includes('renter')) {
    payload.renter = {
      organization_name: onboarding.renter.organization_name.trim(),
      site_address: onboarding.renter.site_address.trim(),
      site_city: onboarding.renter.site_city.trim(),
      site_lga: onboarding.renter.site_lga.trim() || undefined,
      intended_use: onboarding.renter.intended_use.trim(),
      operator_license_number: onboarding.renter.operator_license_number.trim() || undefined,
      has_safety_training: onboarding.renter.has_safety_training,
      safety_ack: onboarding.renter.safety_ack,
      emergency_contact_name: onboarding.renter.emergency_contact_name.trim(),
      emergency_contact_phone: onboarding.renter.emergency_contact_phone.trim(),
    };
  }
  if (roles.includes('buyer')) {
    payload.buyer = {
      organization_name: onboarding.buyer.organization_name.trim(),
      project_site: onboarding.buyer.project_site.trim(),
      city: onboarding.buyer.city.trim(),
      material_needs: onboarding.buyer.material_needs,
      site_safety_ack: onboarding.buyer.site_safety_ack,
    };
  }
  return payload;
}