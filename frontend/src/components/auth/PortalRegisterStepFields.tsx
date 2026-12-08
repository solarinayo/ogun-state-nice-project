'use client';

import {
  EQUIPMENT_MACHINE_OPTIONS,
  FLEET_SIZE_OPTIONS,
  MATERIAL_CATEGORY_OPTIONS,
  type OnboardingDraft,
  type VendorBusinessDraft,
} from '@/lib/register-onboarding';
import { PortalCheck, PortalChipSelect } from '@/components/auth/PortalChipSelect';

export function VendorBusinessFields({
  value,
  onChange,
  headline,
}: {
  value: VendorBusinessDraft;
  onChange: (patch: Partial<VendorBusinessDraft>) => void;
  headline: string;
}) {
  return (
    <>
      <h2 className="portal-step-title">{headline}</h2>
      <p className="portal-step-sub">
        Admin reviews this before your business can publish equipment or material listings on the cluster.
      </p>
      <div className="portal-callout">
        Use your registered <strong>brand or trading name</strong> — it appears on listings after approval.
      </div>
      <div className="portal-field">
        <label htmlFor="business_name">Brand / business name</label>
        <input
          id="business_name"
          value={value.business_name}
          onChange={(e) => onChange({ business_name: e.target.value })}
          placeholder="Abeokuta Plant & Hire Ltd"
          autoComplete="organization"
        />
      </div>
      <div className="portal-field">
        <label htmlFor="biz_address">Business address</label>
        <input
          id="biz_address"
          value={value.address}
          onChange={(e) => onChange({ address: e.target.value })}
          placeholder="Street, area, landmark"
          autoComplete="street-address"
        />
      </div>
      <div className="portal-field-row">
        <div className="portal-field">
          <label htmlFor="biz_city">City / town</label>
          <input
            id="biz_city"
            value={value.city}
            onChange={(e) => onChange({ city: e.target.value })}
            placeholder="Abeokuta"
          />
        </div>
        <div className="portal-field">
          <label htmlFor="biz_lga">LGA (optional)</label>
          <input
            id="biz_lga"
            value={value.lga}
            onChange={(e) => onChange({ lga: e.target.value })}
            placeholder="Abeokuta South"
          />
        </div>
      </div>
      <div className="portal-field">
        <label htmlFor="cac">CAC registration (optional)</label>
        <input
          id="cac"
          value={value.cac_number}
          onChange={(e) => onChange({ cac_number: e.target.value })}
          placeholder="RC number if registered"
        />
        <p className="portal-field-hint">Helps admins verify legitimate operators faster.</p>
      </div>
    </>
  );
}

export function OwnerEquipmentFields({
  onboarding,
  setOnboarding,
}: {
  onboarding: OnboardingDraft;
  setOnboarding: (fn: (d: OnboardingDraft) => OnboardingDraft) => void;
}) {
  const o = onboarding.equipment_owner;
  const patch = (p: Partial<typeof o>) =>
    setOnboarding((d) => ({ ...d, equipment_owner: { ...d.equipment_owner, ...p } }));

  return (
    <>
      <h2 className="portal-step-title">Equipment you plan to list</h2>
      <p className="portal-step-sub">
        Tell us what machines you operate. Listings stay <strong>hidden</strong> until an admin approves your
        application.
      </p>
      <PortalChipSelect
        label="Machine types (pick all that apply)"
        options={EQUIPMENT_MACHINE_OPTIONS}
        value={o.machine_types}
        onChange={(machine_types) => patch({ machine_types })}
      />
      <div className="portal-field">
        <label htmlFor="fleet_size">Approximate fleet size</label>
        <select
          id="fleet_size"
          className="portal-select"
          value={o.fleet_size}
          onChange={(e) => patch({ fleet_size: e.target.value as (typeof o)['fleet_size'] })}
        >
          <option value="">Select…</option>
          {FLEET_SIZE_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>
      <PortalCheck
        id="owner_cert"
        checked={o.has_operator_certification}
        onChange={(has_operator_certification) => patch({ has_operator_certification })}
      >
        We hold valid operator / competency certificates for the equipment we rent out.
      </PortalCheck>
      <PortalCheck
        id="owner_insurance"
        checked={o.has_equipment_insurance}
        onChange={(has_equipment_insurance) => patch({ has_equipment_insurance })}
      >
        Our machines are covered by insurance or fleet maintenance cover where applicable.
      </PortalCheck>
      <PortalCheck
        id="owner_maint"
        checked={o.maintenance_ack}
        onChange={(maintenance_ack) => patch({ maintenance_ack })}
      >
        I confirm equipment is inspected and maintained before each rental — unsafe machines will not be listed.
      </PortalCheck>
    </>
  );
}

export function SupplierMaterialFields({
  onboarding,
  setOnboarding,
}: {
  onboarding: OnboardingDraft;
  setOnboarding: (fn: (d: OnboardingDraft) => OnboardingDraft) => void;
}) {
  const s = onboarding.supplier;
  const patch = (p: Partial<typeof s>) =>
    setOnboarding((d) => ({ ...d, supplier: { ...d.supplier, ...p } }));

  return (
    <>
      <h2 className="portal-step-title">Materials you supply</h2>
      <p className="portal-step-sub">
        Quotation tools unlock after admin approval. Buyers only see verified suppliers on the cluster.
      </p>
      <PortalChipSelect
        label="Material categories"
        options={MATERIAL_CATEGORY_OPTIONS}
        value={s.material_categories}
        onChange={(material_categories) => patch({ material_categories })}
      />
      <div className="portal-field">
        <label htmlFor="warehouse">Warehouse / yard location</label>
        <input
          id="warehouse"
          value={s.warehouse_address}
          onChange={(e) => patch({ warehouse_address: e.target.value })}
          placeholder={onboarding.vendor.address ? 'Same as business address' : 'Where stock is stored'}
        />
        <p className="portal-field-hint">Leave blank to use your business address.</p>
      </div>
      <PortalCheck id="supplier_deliver" checked={s.can_deliver} onChange={(can_deliver) => patch({ can_deliver })}>
        We can deliver to construction sites within Ogun State.
      </PortalCheck>
      <PortalCheck id="supplier_quality" checked={s.quality_ack} onChange={(quality_ack) => patch({ quality_ack })}>
        I will supply materials that meet stated grades and safety standards — mislabeled or unsafe stock will not be
        offered.
      </PortalCheck>
    </>
  );
}

export function RenterSafetyFields({
  onboarding,
  setOnboarding,
}: {
  onboarding: OnboardingDraft;
  setOnboarding: (fn: (d: OnboardingDraft) => OnboardingDraft) => void;
}) {
  const r = onboarding.renter;
  const patch = (p: Partial<typeof r>) =>
    setOnboarding((d) => ({ ...d, renter: { ...d.renter, ...p } }));

  return (
    <>
      <h2 className="portal-step-title">How you will rent equipment</h2>
      <p className="portal-step-sub">
        For everyone&apos;s safety, renters share site details and emergency contacts before booking heavy machines.
      </p>
      <div className="portal-field">
        <label htmlFor="renter_org">Company or project name</label>
        <input
          id="renter_org"
          value={r.organization_name}
          onChange={(e) => patch({ organization_name: e.target.value })}
          placeholder="Greenfield Estates — Phase 2"
        />
      </div>
      <div className="portal-field">
        <label htmlFor="renter_site">Primary site address</label>
        <input
          id="renter_site"
          value={r.site_address}
          onChange={(e) => patch({ site_address: e.target.value })}
          placeholder="Site location renters/drivers should report to"
        />
      </div>
      <div className="portal-field-row">
        <div className="portal-field">
          <label htmlFor="renter_city">City / town</label>
          <input
            id="renter_city"
            value={r.site_city}
            onChange={(e) => patch({ site_city: e.target.value })}
            placeholder="Sagamu"
          />
        </div>
        <div className="portal-field">
          <label htmlFor="renter_lga">LGA (optional)</label>
          <input
            id="renter_lga"
            value={r.site_lga}
            onChange={(e) => patch({ site_lga: e.target.value })}
            placeholder="Sagamu"
          />
        </div>
      </div>
      <div className="portal-field">
        <label htmlFor="renter_use">What will you use rented equipment for?</label>
        <textarea
          id="renter_use"
          className="portal-textarea"
          rows={3}
          value={r.intended_use}
          onChange={(e) => patch({ intended_use: e.target.value })}
          placeholder="e.g. foundation excavation for 12-unit housing, 3-week hire window…"
        />
      </div>
      <div className="portal-field">
        <label htmlFor="renter_license">Heavy equipment operator licence (optional)</label>
        <input
          id="renter_license"
          value={r.operator_license_number}
          onChange={(e) => patch({ operator_license_number: e.target.value })}
          placeholder="If your site team holds DPR / OEM certification"
        />
      </div>
      <PortalCheck
        id="renter_training"
        checked={r.has_safety_training}
        onChange={(has_safety_training) => patch({ has_safety_training })}
      >
        Our on-site team has basic construction safety training (PPE, exclusion zones, spotters).
      </PortalCheck>
      <div className="portal-field-row">
        <div className="portal-field">
          <label htmlFor="emergency_name">Emergency contact name</label>
          <input
            id="emergency_name"
            value={r.emergency_contact_name}
            onChange={(e) => patch({ emergency_contact_name: e.target.value })}
            placeholder="Site supervisor"
          />
        </div>
        <div className="portal-field">
          <label htmlFor="emergency_phone">Emergency contact phone</label>
          <input
            id="emergency_phone"
            value={r.emergency_contact_phone}
            onChange={(e) => patch({ emergency_contact_phone: e.target.value })}
            placeholder="+234 …"
            autoComplete="tel"
          />
        </div>
      </div>
      <PortalCheck id="renter_safety" checked={r.safety_ack} onChange={(safety_ack) => patch({ safety_ack })}>
        I will follow owner instructions, keep exclusion zones marked, and not operate equipment I am not certified to
        use. NICE may suspend accounts for unsafe site behaviour.
      </PortalCheck>
    </>
  );
}

export function BuyerProcurementFields({
  onboarding,
  setOnboarding,
}: {
  onboarding: OnboardingDraft;
  setOnboarding: (fn: (d: OnboardingDraft) => OnboardingDraft) => void;
}) {
  const b = onboarding.buyer;
  const patch = (p: Partial<typeof b>) => setOnboarding((d) => ({ ...d, buyer: { ...d.buyer, ...p } }));

  return (
    <>
      <h2 className="portal-step-title">Material procurement</h2>
      <p className="portal-step-sub">Help suppliers quote accurately and deliver safely to your site.</p>
      <div className="portal-field">
        <label htmlFor="buyer_org">Company or project name</label>
        <input
          id="buyer_org"
          value={b.organization_name}
          onChange={(e) => patch({ organization_name: e.target.value })}
          placeholder="Cluster developer or contractor name"
        />
      </div>
      <div className="portal-field">
        <label htmlFor="buyer_site">Delivery / project site</label>
        <input
          id="buyer_site"
          value={b.project_site}
          onChange={(e) => patch({ project_site: e.target.value })}
          placeholder="Where materials should be delivered"
        />
      </div>
      <div className="portal-field">
        <label htmlFor="buyer_city">City / town</label>
        <input
          id="buyer_city"
          value={b.city}
          onChange={(e) => patch({ city: e.target.value })}
          placeholder="Ilaro"
        />
      </div>
      <PortalChipSelect
        label="Materials you typically buy"
        options={MATERIAL_CATEGORY_OPTIONS}
        value={b.material_needs}
        onChange={(material_needs) => patch({ material_needs })}
      />
      <PortalCheck id="buyer_safety" checked={b.site_safety_ack} onChange={(site_safety_ack) => patch({ site_safety_ack })}>
        Our site has safe off-loading areas and we follow supplier safety instructions for deliveries.
      </PortalCheck>
    </>
  );
}