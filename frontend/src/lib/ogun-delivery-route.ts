/** Ogun hub / LGA coordinates, road distance, and haulage quotes (Uber-style). */

import { normalizeLocationKey } from '@/lib/ogun-locations';
import type { CatalogProduct } from '@/lib/marketplace-catalog';

export type LatLng = { lat: number; lng: number };

const HUB_COORDS: Record<string, LatLng> = {
  abeokuta: { lat: 7.1608, lng: 3.3481 },
  sagamu: { lat: 6.8528, lng: 3.6483 },
  ota: { lat: 6.6928, lng: 3.2185 },
  agbara: { lat: 6.4474, lng: 3.0021 },
  'ijebu ode': { lat: 6.8201, lng: 3.9191 },
};

/** Approximate LGA centroids across Ogun State. */
const LGA_COORDS: Record<string, LatLng> = {
  'abeokuta north': { lat: 7.205, lng: 3.38 },
  'abeokuta south': { lat: 7.135, lng: 3.34 },
  'ado odo ota': { lat: 6.6928, lng: 3.2185 },
  ewekoro: { lat: 6.94, lng: 3.25 },
  ifo: { lat: 6.81, lng: 3.22 },
  'ijebu east': { lat: 6.79, lng: 4.02 },
  'ijebu north': { lat: 6.93, lng: 3.99 },
  'ijebu north east': { lat: 6.87, lng: 4.04 },
  'ijebu ode': { lat: 6.8201, lng: 3.9191 },
  ikenne: { lat: 6.87, lng: 3.7 },
  'imeko afon': { lat: 7.45, lng: 2.85 },
  ipokia: { lat: 6.53, lng: 2.88 },
  'obafemi owode': { lat: 6.97, lng: 3.52 },
  odeda: { lat: 7.23, lng: 3.52 },
  odogbolu: { lat: 6.84, lng: 3.76 },
  'ogun waterside': { lat: 6.62, lng: 4.42 },
  'remo north': { lat: 6.9, lng: 3.72 },
  shagamu: { lat: 6.8528, lng: 3.6483 },
  'yewa north': { lat: 7.35, lng: 2.98 },
  'yewa south': { lat: 6.58, lng: 2.95 },
};

export function coordsForLabel(label: string): LatLng | null {
  const trimmed = label.trim();
  if (!trimmed) return null;

  const hubKey = normalizeLocationKey(trimmed);
  if (hubKey && HUB_COORDS[hubKey]) return HUB_COORDS[hubKey];

  const lgaKey = trimmed
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  if (LGA_COORDS[lgaKey]) return LGA_COORDS[lgaKey];

  for (const [key, coords] of Object.entries(LGA_COORDS)) {
    if (lgaKey.includes(key) || key.includes(lgaKey)) return coords;
  }
  return HUB_COORDS[hubKey] ?? null;
}

export function haversineKm(a: LatLng, b: LatLng): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function roundHaulage(n: number): number {
  return Math.round(Math.min(220_000, Math.max(8_000, n)) / 500) * 500;
}

export function quoteHaulageNgn(
  distanceKm: number,
  product: Pick<CatalogProduct, 'kind' | 'mobility'>,
): number {
  const km = Math.max(0, distanceKm);
  if (km === 0) return 8_000;
  const material = product.kind === 'material';
  const base = material ? 8_000 : 12_000;
  const perKm = material ? 450 : product.mobility === 'movable' ? 720 : 580;
  return roundHaulage(base + km * perKm);
}

export function estimateRoadKm(vendorHub: string, siteLabel: string, siteOverride?: LatLng | null): number {
  const vendor = coordsForLabel(vendorHub);
  const site = siteOverride ?? coordsForLabel(siteLabel);
  if (!vendor || !site) return 28;
  return Math.max(3, haversineKm(vendor, site) * 1.32);
}

export type RouteGeometry = {
  distanceKm: number;
  coordinates: LatLng[];
  source: 'osrm' | 'estimate';
};

export async function fetchDrivingRoute(vendor: LatLng, site: LatLng): Promise<RouteGeometry> {
  const fallback = (): RouteGeometry => {
    const km = Math.max(3, haversineKm(vendor, site) * 1.32);
    return {
      distanceKm: km,
      coordinates: [vendor, site],
      source: 'estimate',
    };
  };

  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${vendor.lng},${vendor.lat};${site.lng},${site.lat}?overview=full&geometries=geojson`;
    const res = await fetch(url, { signal: AbortSignal.timeout(12_000) });
    if (!res.ok) return fallback();
    const data = (await res.json()) as {
      code?: string;
      routes?: { distance?: number; geometry?: { coordinates?: [number, number][] } }[];
    };
    const route = data.routes?.[0];
    if (data.code !== 'Ok' || !route?.distance) return fallback();
    const coords =
      route.geometry?.coordinates?.map(([lng, lat]) => ({ lat, lng })) ?? [vendor, site];
    return {
      distanceKm: route.distance / 1000,
      coordinates: coords,
      source: 'osrm',
    };
  } catch {
    return fallback();
  }
}

export function deliveryApplies(
  product: Pick<CatalogProduct, 'kind' | 'mobility'>,
  needDelivery: boolean,
): boolean {
  if (product.kind === 'material') return needDelivery;
  if (product.mobility === 'stationary') return false;
  return needDelivery;
}