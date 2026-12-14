'use client';

import { Check, HardHat, Package, Search, Truck, Wrench } from 'lucide-react';
import type { RoleName } from '@/types';

export type MarketId = 'equipment' | 'materials';

const MARKETS: { id: MarketId; title: string; sub: string; icon: typeof Wrench }[] = [
  { id: 'equipment', title: 'Equipment', sub: 'Rent or list machines on the cluster.', icon: Wrench },
  { id: 'materials', title: 'Materials', sub: 'Buy or supply raw materials.', icon: Package },
];

const EQUIPMENT_ROLES: { id: Extract<RoleName, 'equipment_owner' | 'renter'>; title: string; sub: string; icon: typeof Truck }[] =
  [
    { id: 'equipment_owner', title: 'Equipment owner', sub: 'List excavators, mixers and other machines for rent.', icon: Truck },
    { id: 'renter', title: 'Equipment renter', sub: 'Search the cluster and request rental bookings.', icon: Search },
  ];

const MATERIAL_ROLES: { id: Extract<RoleName, 'supplier' | 'buyer'>; title: string; sub: string; icon: typeof HardHat }[] = [
  { id: 'supplier', title: 'Material supplier', sub: 'Sell cement, aggregates, steel and other raw materials.', icon: Package },
  { id: 'buyer', title: 'Material buyer', sub: 'Request quotations and place material orders.', icon: HardHat },
];

const ROLE_LABEL: Record<RoleName, string> = {
  admin: 'Admin',
  equipment_owner: 'Equipment owner',
  renter: 'Equipment renter',
  supplier: 'Material supplier',
  buyer: 'Material buyer',
};

function RoleCardGrid<T extends string>({
  options,
  value,
  onChange,
  multi,
  groupLabel,
}: {
  options: { id: T; title: string; sub: string; icon: typeof Truck }[];
  value: T[];
  onChange: (next: T[]) => void;
  multi: boolean;
  groupLabel: string;
}) {
  const toggle = (id: T) => {
    if (multi) {
      onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);
    } else {
      onChange(value.includes(id) ? [] : [id]);
    }
  };

  return (
    <div role="group" aria-label={groupLabel} className="portal-multi-grid">
      {options.map((opt) => {
        const on = value.includes(opt.id);
        const Icon = opt.icon;
        return (
          <button
            key={opt.id}
            type="button"
            className="portal-multi-card"
            aria-pressed={on}
            onClick={() => toggle(opt.id)}
          >
            <span className="portal-multi-icon" aria-hidden="true">
              <Icon className="h-5 w-5" strokeWidth={1.75} />
            </span>
            <span>
              <span className="portal-multi-title">{opt.title}</span>
              <span className="portal-multi-sub">{opt.sub}</span>
            </span>
            <span className="portal-multi-check" aria-hidden="true">
              <Check className="h-3 w-3" strokeWidth={3} />
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function PortalMarketCards({
  value,
  onChange,
}: {
  value: MarketId[];
  onChange: (markets: MarketId[]) => void;
}) {
  const toggle = (id: MarketId) => {
    onChange(value.includes(id) ? value.filter((m) => m !== id) : [...value, id]);
  };

  return (
    <>
      <p className="portal-multi-hint">What do you need on OGUN NICE? (pick one or both)</p>
      <div className="portal-multi-grid" role="group" aria-label="Equipment or materials">
        {MARKETS.map((opt) => {
          const on = value.includes(opt.id);
          const Icon = opt.icon;
          return (
            <button
              key={opt.id}
              type="button"
              className="portal-multi-card"
              aria-pressed={on}
              onClick={() => toggle(opt.id)}
            >
              <span className="portal-multi-icon" aria-hidden="true">
                <Icon className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <span>
                <span className="portal-multi-title">{opt.title}</span>
                <span className="portal-multi-sub">{opt.sub}</span>
              </span>
              <span className="portal-multi-check" aria-hidden="true">
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}

export function PortalRoleModeCards({
  markets,
  equipmentRoles,
  materialRoles,
  onEquipmentRoles,
  onMaterialRoles,
}: {
  markets: MarketId[];
  equipmentRoles: Extract<RoleName, 'equipment_owner' | 'renter'>[];
  materialRoles: Extract<RoleName, 'supplier' | 'buyer'>[];
  onEquipmentRoles: (r: Extract<RoleName, 'equipment_owner' | 'renter'>[]) => void;
  onMaterialRoles: (r: Extract<RoleName, 'supplier' | 'buyer'>[]) => void;
}) {
  return (
    <>
      <p className="portal-multi-hint">How will you use OGUN NICE? (choose one or more)</p>
      {markets.includes('equipment') ? (
        <div className="portal-role-section">
          <p className="portal-role-section-label">Equipment</p>
          <RoleCardGrid
            groupLabel="Equipment role"
            options={EQUIPMENT_ROLES}
            value={equipmentRoles}
            onChange={onEquipmentRoles}
            multi
          />
        </div>
      ) : null}
      {markets.includes('materials') ? (
        <div className="portal-role-section">
          <p className="portal-role-section-label">Materials</p>
          <RoleCardGrid
            groupLabel="Materials role"
            options={MATERIAL_ROLES}
            value={materialRoles}
            onChange={onMaterialRoles}
            multi
          />
        </div>
      ) : null}
    </>
  );
}

export function rolesFromPicker(
  markets: MarketId[],
  equipmentRoles: Extract<RoleName, 'equipment_owner' | 'renter'>[],
  materialRoles: Extract<RoleName, 'supplier' | 'buyer'>[]
): RoleName[] {
  const roles: RoleName[] = [];
  if (markets.includes('equipment')) roles.push(...equipmentRoles);
  if (markets.includes('materials')) roles.push(...materialRoles);
  return roles;
}

export function formatRoles(roles: RoleName[]) {
  return roles.map((r) => ROLE_LABEL[r] ?? r).join(', ');
}