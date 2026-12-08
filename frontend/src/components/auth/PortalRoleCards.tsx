'use client';

import { Check, HardHat, Package, Search, Truck } from 'lucide-react';
import type { RoleName } from '@/types';

const OPTIONS: {
  id: RoleName;
  title: string;
  sub: string;
  icon: typeof Truck;
}[] = [
  { id: 'equipment_owner', title: 'Equipment owner', sub: 'List excavators, mixers and other machines for rent.', icon: Truck },
  { id: 'renter', title: 'Equipment renter', sub: 'Search the cluster and request rental bookings.', icon: Search },
  { id: 'supplier', title: 'Material supplier', sub: 'Sell cement, aggregates, steel and other raw materials.', icon: Package },
  { id: 'buyer', title: 'Material buyer', sub: 'Request quotations and place material orders.', icon: HardHat },
];

export function PortalRoleCards({ value, onChange }: { value: RoleName[]; onChange: (roles: RoleName[]) => void }) {
  const toggle = (role: RoleName) => {
    onChange(value.includes(role) ? value.filter((r) => r !== role) : [...value, role]);
  };

  return (
    <>
      <p className="portal-multi-hint">How will you use NICE? (choose one or more)</p>
      <div className="portal-multi-grid" role="group" aria-label="Account roles">
        {OPTIONS.map((opt) => {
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

export function formatRoles(roles: RoleName[]) {
  const map = Object.fromEntries(OPTIONS.map((o) => [o.id, o.title]));
  return roles.map((r) => map[r] ?? r).join(', ');
}