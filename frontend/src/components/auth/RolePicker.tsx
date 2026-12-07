'use client';

import type { RoleName } from '@/types';
import { cn } from '@/lib/utils';

const ROLE_OPTIONS: { id: RoleName; label: string; hint: string }[] = [
  { id: 'equipment_owner', label: 'Equipment owner', hint: 'List machines for rent' },
  { id: 'renter', label: 'Renter', hint: 'Book equipment from owners' },
  { id: 'supplier', label: 'Material supplier', hint: 'Sell raw materials' },
  { id: 'buyer', label: 'Buyer', hint: 'Request quotes and place orders' },
];

export function RolePicker({ value, onChange }: { value: RoleName[]; onChange: (roles: RoleName[]) => void }) {
  const toggle = (role: RoleName) => {
    onChange(value.includes(role) ? value.filter((r) => r !== role) : [...value, role]);
  };

  return (
    <fieldset className="space-y-2">
      <legend className="text-xs font-medium text-slate-700">I want to</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {ROLE_OPTIONS.map((opt) => {
          const on = value.includes(opt.id);
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(opt.id)}
              className={cn(
                'rounded-xl border px-3 py-2.5 text-left text-sm transition',
                on ? 'border-brand-600 bg-brand-50 ring-1 ring-brand-600' : 'border-slate-200 hover:border-slate-300'
              )}
            >
              <span className="font-semibold text-slate-900">{opt.label}</span>
              <span className="mt-0.5 block text-xs text-slate-500">{opt.hint}</span>
            </button>
          );
        })}
      </div>
      <input type="hidden" name="roles" value={value.join(',')} />
    </fieldset>
  );
}