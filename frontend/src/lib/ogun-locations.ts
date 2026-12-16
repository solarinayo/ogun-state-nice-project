/** Ogun cluster cities / LGAs for marketplace location search (Uber-style “where”). */

import { publishedCatalog } from '@/lib/marketplace-catalog';

export const OGUN_LGAS = [
  'Abeokuta North',
  'Abeokuta South',
  'Ado-Odo/Ota',
  'Ewekoro',
  'Ifo',
  'Ijebu East',
  'Ijebu North',
  'Ijebu North East',
  'Ijebu Ode',
  'Ikenne',
  'Imeko Afon',
  'Ipokia',
  'Obafemi Owode',
  'Odeda',
  'Odogbolu',
  'Ogun Waterside',
  'Remo North',
  'Shagamu',
  'Yewa North',
  'Yewa South',
] as const;

export type OgunLga = (typeof OGUN_LGAS)[number];

const ALIAS_TO_CANONICAL: Record<string, string> = {
  abeokuta: 'abeokuta',
  sagamu: 'sagamu',
  shagamu: 'sagamu',
  ota: 'ota',
  'ado odo ota': 'ota',
  agbara: 'agbara',
  'ijebu ode': 'ijebu ode',
  'ijebu-ode': 'ijebu ode',
  ijebu: 'ijebu ode',
};

export function normalizeLocationKey(raw: string): string {
  const folded = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  if (!folded) return '';
  return ALIAS_TO_CANONICAL[folded] ?? folded;
}

let _catalogHints: string[] | null = null;

/** Distinct listing hubs from the live catalog plus common LGAs. */
export function marketplaceLocationHints(): string[] {
  if (_catalogHints) return _catalogHints;
  const fromCatalog = new Set(publishedCatalog().map((p) => p.location.trim()).filter(Boolean));
  for (const lga of OGUN_LGAS) fromCatalog.add(lga);
  fromCatalog.add('Agbara');
  _catalogHints = [...fromCatalog].sort((a, b) => a.localeCompare(b, 'en'));
  return _catalogHints;
}

export function locationSuggestions(query: string, limit = 8): string[] {
  const q = normalizeLocationKey(query);
  const hints = marketplaceLocationHints();
  if (!q) return hints.slice(0, limit);
  return hints
    .filter((label) => {
      const key = normalizeLocationKey(label);
      return key.includes(q) || label.toLowerCase().includes(query.trim().toLowerCase());
    })
    .slice(0, limit);
}

/** True when filter is empty or product hub matches the chosen area (fuzzy aliases). */
export function catalogLocationMatches(productLocation: string, filter: string): boolean {
  const f = normalizeLocationKey(filter);
  if (!f) return true;
  const p = normalizeLocationKey(productLocation);
  if (!p) return false;
  if (p === f || p.includes(f) || f.includes(p)) return true;
  const productWords = p.split(/\s+/).filter(Boolean);
  const filterWords = f.split(/\s+/).filter(Boolean);
  return filterWords.every((w) => productWords.some((pw) => pw.startsWith(w) || w.startsWith(pw)));
}