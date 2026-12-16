'use client';

import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './delivery-route-map.css';
import { Loader2, MapPin, Navigation } from 'lucide-react';
import { useLocale } from '@/contexts/LocaleContext';
import {
  coordsForLabel,
  fetchDrivingRoute,
  quoteHaulageNgn,
  type LatLng,
} from '@/lib/ogun-delivery-route';
import { formatNgn } from '@/lib/paystack-escrow';
import type { CatalogProduct } from '@/lib/marketplace-catalog';

type RouteUpdate = {
  routeDistanceKm: number;
  deliveryFeeNgn: number;
  siteLat?: number;
  siteLng?: number;
};

type Props = {
  vendorHub: string;
  vendorName: string;
  siteLga: string;
  product: Pick<CatalogProduct, 'kind' | 'mobility'>;
  siteLat?: number;
  siteLng?: number;
  onRouteUpdate: (update: RouteUpdate) => void;
};

const TILES = {
  light:
    'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
  dark: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
} as const;

function dashboardIsDark(): boolean {
  if (typeof document === 'undefined') return false;
  return !!document.querySelector('.fy-root.fy-dark');
}

function pinIcon(color: string, label: string) {
  const safe = label.replace(/"/g, '');
  return L.divIcon({
    className: '',
    html: `<div class="nice-route-map-pin" role="img" aria-label="${safe}">
      <span class="nice-route-map-pin__bubble" style="background:${color}"></span>
      <span class="nice-route-map-pin__dot"></span>
      <span class="nice-route-map-pin__stem"></span>
    </div>`,
    iconSize: [40, 48],
    iconAnchor: [20, 46],
  });
}

function drawRoute(layers: L.LayerGroup, coords: LatLng[], dark: boolean) {
  const latlngs = coords.map((c) => L.latLng(c.lat, c.lng));
  const casing = dark ? '#0a0e0b' : '#ffffff';
  L.polyline(latlngs, { color: casing, weight: 9, opacity: 0.85, lineCap: 'round', lineJoin: 'round' }).addTo(
    layers,
  );
  L.polyline(latlngs, { color: '#0AA516', weight: 5, opacity: 0.95, lineCap: 'round', lineJoin: 'round' }).addTo(
    layers,
  );
}

export function DeliveryRouteMap({
  vendorHub,
  vendorName,
  siteLga,
  product,
  siteLat,
  siteLng,
  onRouteUpdate,
}: Props) {
  const { t } = useLocale();
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const mapHost = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileRef = useRef<L.TileLayer | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const [dark, setDark] = useState(false);
  const [loading, setLoading] = useState(true);
  const [distanceKm, setDistanceKm] = useState<number | null>(null);
  const [feeNgn, setFeeNgn] = useState<number | null>(null);
  const [routeSource, setRouteSource] = useState<'osrm' | 'estimate' | null>(null);
  const [geoBusy, setGeoBusy] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [userSite, setUserSite] = useState<LatLng | null>(() =>
    siteLat != null && siteLng != null ? { lat: siteLat, lng: siteLng } : null,
  );
  const onRouteUpdateRef = useRef(onRouteUpdate);
  onRouteUpdateRef.current = onRouteUpdate;

  useEffect(() => {
    if (siteLat != null && siteLng != null) setUserSite({ lat: siteLat, lng: siteLng });
  }, [siteLat, siteLng]);

  useEffect(() => {
    setDark(dashboardIsDark());
    const root = document.querySelector('.fy-root');
    if (!root) return;
    const obs = new MutationObserver(() => setDark(dashboardIsDark()));
    obs.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!mapHost.current || mapRef.current) return;

    const isDark = dashboardIsDark();
    const map = L.map(mapHost.current, {
      zoomControl: true,
      scrollWheelZoom: true,
      attributionControl: true,
    }).setView([6.95, 3.45], 9);

    const tiles = L.tileLayer(isDark ? TILES.dark : TILES.light, {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      subdomains: 'abcd',
      maxZoom: 20,
    }).addTo(map);

    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    tileRef.current = tiles;

    const fixSize = () => map.invalidateSize({ animate: false });
    fixSize();
    const t1 = window.setTimeout(fixSize, 120);
    const t2 = window.setTimeout(fixSize, 480);
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => fixSize())
        : null;
    if (mapHost.current && ro) ro.observe(mapHost.current);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      ro?.disconnect();
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
      tileRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const tiles = tileRef.current;
    if (!map || !tiles) return;
    const url = dark ? TILES.dark : TILES.light;
    tiles.setUrl(url);
    wrapRef.current?.classList.toggle('nice-route-map--dark', dark);
  }, [dark]);

  useEffect(() => {
    const map = mapRef.current;
    const layers = layerRef.current;
    if (!map || !layers) return;

    const vendor = coordsForLabel(vendorHub);
    const site = userSite ?? coordsForLabel(siteLga);
    if (!vendor || !site) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    const run = async () => {
      const route = await fetchDrivingRoute(vendor, site);
      if (cancelled) return;

      layers.clearLayers();
      const isDark = dashboardIsDark();
      drawRoute(layers, route.coordinates, isDark);

      L.marker(vendor, { icon: pinIcon('#0AA516', vendorName), zIndexOffset: 1000 })
        .bindTooltip(t('route.vendor'), { direction: 'top', offset: [0, -40] })
        .addTo(layers);
      L.marker(site, { icon: pinIcon('#111827', t('route.yourSite')), zIndexOffset: 1001 })
        .bindTooltip(t('route.yourSite'), { direction: 'top', offset: [0, -40] })
        .addTo(layers);

      map.fitBounds(L.latLngBounds(route.coordinates.map((c) => [c.lat, c.lng])), {
        padding: [48, 48],
        maxZoom: 13,
      });
      window.setTimeout(() => map.invalidateSize({ animate: false }), 80);

      const fee = quoteHaulageNgn(route.distanceKm, product);
      setDistanceKm(route.distanceKm);
      setFeeNgn(fee);
      setRouteSource(route.source);
      onRouteUpdateRef.current({
        routeDistanceKm: route.distanceKm,
        deliveryFeeNgn: fee,
        siteLat: userSite?.lat,
        siteLng: userSite?.lng,
      });
      setLoading(false);
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [vendorHub, vendorName, siteLga, product.kind, product.mobility, userSite, t, dark]);

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setGeoError(t('route.geoUnsupported'));
      return;
    }
    setGeoBusy(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserSite({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGeoBusy(false);
      },
      () => {
        setGeoError(t('route.geoDenied'));
        setGeoBusy(false);
      },
      { enableHighAccuracy: true, timeout: 14_000, maximumAge: 60_000 },
    );
  };

  return (
    <section
      ref={wrapRef}
      className={`nice-route-map overflow-hidden rounded-[22px] border border-[var(--border)] bg-card shadow-[var(--fy-shadow)]${dark ? ' nice-route-map--dark' : ''}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] px-4 py-3">
        <div>
          <p className="text-[13px] font-semibold text-foreground">{t('route.title')}</p>
          <p className="text-[12px] text-muted-foreground">
            {vendorHub} → {siteLga}
          </p>
        </div>
        <button
          type="button"
          onClick={useMyLocation}
          disabled={geoBusy}
          className="fy-focus inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border)] bg-muted px-3 text-[12px] font-semibold"
        >
          {geoBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Navigation className="h-3.5 w-3.5" />}
          {t('route.useMyLocation')}
        </button>
      </div>

      <div className="relative h-[min(52vh,340px)] min-h-[280px] w-full">
        <div ref={mapHost} className="absolute inset-0 z-[1] h-full w-full" />
        {loading ? (
          <div className="absolute inset-0 z-[2] flex items-center justify-center bg-card/50 backdrop-blur-[2px]">
            <Loader2 className="h-8 w-8 animate-spin text-[#0AA516]" />
          </div>
        ) : null}

        {!loading && distanceKm != null && feeNgn != null ? (
          <div className="nice-route-map-fare text-[13px]">
            <span className="flex items-center gap-1.5 font-medium text-foreground">
              <MapPin className="h-4 w-4 text-[#0AA516]" aria-hidden />
              {routeSource === 'osrm' ? t('route.roadDistance') : t('route.estimatedDistance')}{' '}
              <strong>{distanceKm.toFixed(1)} km</strong>
            </span>
            <span className="font-semibold text-[#15492D] dark:text-[#b8e0c8]">
              {t('route.haulage')} {formatNgn(feeNgn)}
            </span>
          </div>
        ) : null}
      </div>

      <div className="grid gap-2 px-4 py-3">
        {geoError ? <p className="text-[12px] text-red-600">{geoError}</p> : null}
        <p className="text-[11px] text-muted-foreground">{t('route.disclaimer')}</p>
      </div>
    </section>
  );
}