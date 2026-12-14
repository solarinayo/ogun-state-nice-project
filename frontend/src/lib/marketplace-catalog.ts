/** Marketplace catalog — equipment hire + material supply with pricing rules. */

export type CatalogKind = 'equipment' | 'material';
/** Stationary plant: billed per hour. Movable machines: billed per day (+ delivery). */
export type Mobility = 'stationary' | 'movable';
export type CatalogVertical = 'construction' | 'industrial_materials' | 'manufacturing';

export type CatalogProduct = {
  id: string;
  kind: CatalogKind;
  vertical: CatalogVertical;
  title: string;
  blurb: string;
  location: string;
  vendor: string;
  imageSrc: string;
  imageAlt: string;
  tag: string;
  /** Equipment only */
  mobility?: Mobility;
  rateHourly?: number;
  rateDaily?: number;
  /** Materials only */
  unit?: string;
  pricePerUnit?: number;
  minQty?: number;
  vendorVerified: boolean;
  cautionFeeNgn?: number;
};

import { catalogImageSrc } from '@/lib/catalog-image';
import { catalogPhoto } from '@/lib/catalog-photos';

type CatalogSeed = Omit<CatalogProduct, 'vendorVerified' | 'imageSrc'> & {
  vendorVerified?: boolean;
  imageSrc?: string;
  cautionFeeNgn?: number;
};

function defaultCautionFee(seed: CatalogSeed): number | undefined {
  if (seed.kind !== 'equipment' || seed.mobility !== 'movable') return undefined;
  const daily = seed.rateDaily ?? 40_000;
  return Math.min(600_000, Math.max(20_000, Math.round(daily * 1.5)));
}

function enrichCatalog(seed: CatalogSeed): CatalogProduct {
  return {
    ...seed,
    vendorVerified: seed.vendorVerified !== false,
    cautionFeeNgn: seed.cautionFeeNgn ?? defaultCautionFee(seed),
    imageSrc: catalogPhoto(seed.id, seed.kind),
  };
}

const CATALOG_SEED: CatalogSeed[] = [
  {
    id: 'excavator',
    kind: 'equipment',
    vertical: 'construction',
    title: '20-tonne excavator',
    blurb: 'Operator optional · Abeokuta & environs.',
    location: 'Abeokuta',
    vendor: 'Verified Plant Hire',
    imageSrc: catalogImageSrc('excavator'),
    imageAlt: 'Yellow excavator on a construction site',
    tag: 'Heavy equipment',
    mobility: 'movable',
    rateDaily: 85_000,
  },
  {
    id: 'mixer',
    kind: 'equipment',
    vertical: 'construction',
    title: 'Mobile concrete mixer',
    blurb: 'Transit mixer with driver · Sagamu zone.',
    location: 'Sagamu',
    vendor: 'Cluster Concrete Co.',
    imageSrc: catalogImageSrc('mixer'),
    imageAlt: 'Concrete mixer truck at a building site',
    tag: 'Concrete',
    mobility: 'movable',
    rateDaily: 45_000,
  },
  {
    id: 'crane',
    kind: 'equipment',
    vertical: 'construction',
    title: 'Tower crane (site-fixed)',
    blurb: 'Erected on site · billed while operating.',
    location: 'Ota',
    vendor: 'Lift & Rig Nigeria',
    imageSrc: catalogImageSrc('crane'),
    imageAlt: 'Tower crane on a construction site',
    tag: 'Lifting',
    mobility: 'stationary',
    rateHourly: 28_000,
  },
  {
    id: 'generator',
    kind: 'equipment',
    vertical: 'construction',
    title: '250 kVA generator set',
    blurb: 'Fixed plant at yard or site pad · hourly run time.',
    location: 'Ijebu-Ode',
    vendor: 'PowerYard Ogun',
    imageSrc: catalogImageSrc('generator'),
    imageAlt: 'Industrial generator',
    tag: 'Power',
    mobility: 'stationary',
    rateHourly: 12_500,
  },
  {
    id: 'scaffold',
    kind: 'equipment',
    vertical: 'construction',
    title: 'Scaffolding package',
    blurb: 'Delivered, erected & collected · daily hire.',
    location: 'Abeokuta',
    vendor: 'Safety-rated vendor',
    imageSrc: catalogImageSrc('scaffold'),
    imageAlt: 'Scaffolding on a building',
    tag: 'Access',
    mobility: 'movable',
    rateDaily: 18_000,
  },
  {
    id: 'compactor',
    kind: 'equipment',
    vertical: 'construction',
    title: 'Plate compactor (small site)',
    blurb: 'Walk-behind · perfect for foundations & road base.',
    location: 'Abeokuta',
    vendor: 'Site Tools Ogun',
    imageSrc: '/demo/equipment-compactor.svg',
    imageAlt: 'Plate compactor on a construction site',
    tag: 'Small equipment',
    mobility: 'movable',
    rateDaily: 8_500,
  },
  {
    id: 'pump',
    kind: 'equipment',
    vertical: 'construction',
    title: 'Submersible dewatering pump',
    blurb: '3″ pump with hoses · wet foundations & drains.',
    location: 'Sagamu',
    vendor: 'Site Tools Ogun',
    imageSrc: '/demo/equipment-pump.svg',
    imageAlt: 'Submersible pump for construction dewatering',
    tag: 'Small equipment',
    mobility: 'movable',
    rateDaily: 6_000,
  },
  {
    id: 'mini-excavator',
    kind: 'equipment',
    vertical: 'construction',
    title: 'Mini excavator (3.5T)',
    blurb: 'Tight access trenches · residential sites.',
    location: 'Ota',
    vendor: 'Verified Plant Hire',
    imageSrc: catalogImageSrc('mini-excavator'),
    imageAlt: 'Mini excavator in a residential build',
    tag: 'Small equipment',
    mobility: 'movable',
    rateDaily: 38_000,
  },
  {
    id: 'forklift',
    kind: 'equipment',
    vertical: 'manufacturing',
    title: '3-tonne forklift',
    blurb: 'Warehouse & factory yards · certified operator on request.',
    location: 'Agbara',
    vendor: 'Mfg Logistics Hub',
    imageAlt: 'Forklift in an industrial yard',
    tag: 'Mfg & industrial',
    mobility: 'movable',
    rateDaily: 22_000,
  },
  {
    id: 'welding-machine',
    kind: 'equipment',
    vertical: 'manufacturing',
    title: 'MIG-250 inverter welder',
    blurb: 'Trolley-mounted · site fabrication & repairs.',
    location: 'Abeokuta',
    vendor: 'Verified Plant Hire',
    imageAlt: 'MIG-250 inverter welding machine on trolley',
    tag: 'Fabrication',
    mobility: 'movable',
    rateDaily: 12_000,
  },
  {
    id: 'embroidery-machine',
    kind: 'equipment',
    vertical: 'manufacturing',
    title: 'Multi-head embroidery machine',
    blurb: 'Garment branding · hourly production hire.',
    location: 'Abeokuta',
    vendor: 'Adire & apparel cluster',
    imageAlt: 'Computerized embroidery machine',
    tag: 'Textiles',
    mobility: 'stationary',
    rateHourly: 4_500,
  },
  {
    id: 'vffs-packager',
    kind: 'equipment',
    vertical: 'manufacturing',
    title: 'VFFS pouch packaging line',
    blurb: 'Granules & powders · stainless line with HMI.',
    location: 'Sagamu',
    vendor: 'PackTech Ogun',
    imageAlt: 'Vertical form fill seal packaging machine',
    tag: 'Packaging',
    mobility: 'stationary',
    rateHourly: 8_000,
  },
  {
    id: 'cold-saw',
    kind: 'equipment',
    vertical: 'manufacturing',
    title: 'Cold cut-off saw',
    blurb: 'Pipe & steel profiling · workshop hire.',
    location: 'Ota',
    vendor: 'SteelMart Ogun',
    imageAlt: 'Industrial cold saw on mobile stand',
    tag: 'Metalwork',
    mobility: 'movable',
    rateDaily: 15_000,
  },
  {
    id: 'pouch-packaging-line',
    kind: 'equipment',
    vertical: 'manufacturing',
    title: 'Automatic pouch filler',
    blurb: 'Food & agro packs · blue cabinet line.',
    location: 'Ijebu-Ode',
    vendor: 'PackTech Ogun',
    imageAlt: 'Automatic pouch packaging machine',
    tag: 'Packaging',
    mobility: 'stationary',
    rateHourly: 7_500,
  },
  {
    id: 'pellet-machine',
    kind: 'equipment',
    vertical: 'manufacturing',
    title: 'Pellet mill',
    blurb: 'Feed & biomass pellets · daily hire.',
    location: 'Sagamu',
    vendor: 'Agro processing hub',
    imageAlt: 'Mobile pellet machine on cart',
    tag: 'Agro processing',
    mobility: 'movable',
    rateDaily: 18_000,
  },
  {
    id: 'hammer-mill',
    kind: 'equipment',
    vertical: 'manufacturing',
    title: 'Mobile hammer mill',
    blurb: 'Cassava & grains · engine-driven mill.',
    location: 'Abeokuta',
    vendor: 'Agro processing hub',
    imageAlt: 'Green mobile hammer mill',
    tag: 'Agro processing',
    mobility: 'movable',
    rateDaily: 10_000,
  },
  {
    id: 'flow-wrap-packager',
    kind: 'equipment',
    vertical: 'manufacturing',
    title: 'Flow-wrap packaging line',
    blurb: 'Bakery & snacks · conveyor exit.',
    location: 'Agbara',
    vendor: 'PackTech Ogun',
    imageAlt: 'Stainless flow wrap machine with conveyor',
    tag: 'Packaging',
    mobility: 'stationary',
    rateHourly: 9_000,
  },
  {
    id: 'injection-molding',
    kind: 'equipment',
    vertical: 'manufacturing',
    title: 'Injection moulding press',
    blurb: 'Plastics parts · HT series · hourly run.',
    location: 'Ota',
    vendor: 'Mfg Logistics Hub',
    imageAlt: 'Haitian injection molding machine',
    tag: 'Plastics',
    mobility: 'stationary',
    rateHourly: 22_000,
  },
  {
    id: 'maize-mill',
    kind: 'equipment',
    vertical: 'manufacturing',
    title: 'Industrial grinder (maize)',
    blurb: 'Stainless hopper · blue motor unit.',
    location: 'Ijebu-Ode',
    vendor: 'Agro processing hub',
    imageAlt: 'Stainless industrial grinder with blue motor',
    tag: 'Agro processing',
    mobility: 'stationary',
    rateHourly: 3_500,
  },
  {
    id: 'grain-mill',
    kind: 'equipment',
    vertical: 'manufacturing',
    title: 'Grain milling line',
    blurb: 'Wholesale flour & gari · verified operator.',
    location: 'Abeokuta',
    vendor: 'Agro processing hub',
    imageAlt: 'Stainless grain mill on casters',
    tag: 'Agro processing',
    mobility: 'stationary',
    rateHourly: 5_000,
  },
  {
    id: 'granite',
    kind: 'material',
    vertical: 'industrial_materials',
    title: 'Granite — per tonne',
    blurb: 'Quarry-direct with site delivery.',
    location: 'Sagamu',
    vendor: 'Demo Supplier',
    imageSrc: catalogImageSrc('granite'),
    imageAlt: 'Pile of granite aggregate',
    tag: 'Aggregates',
    unit: 'tonne',
    pricePerUnit: 8_000,
    minQty: 5,
  },
  {
    id: 'cement',
    kind: 'material',
    vertical: 'industrial_materials',
    title: 'Cement — per bag',
    blurb: 'Bulk pricing · Ijebu-Ode & Ota.',
    location: 'Ijebu-Ode',
    vendor: 'Materials hub',
    imageSrc: catalogImageSrc('cement'),
    imageAlt: 'Stacked cement bags',
    tag: 'Cement',
    unit: 'bag',
    pricePerUnit: 7_200,
    minQty: 50,
  },
  {
    id: 'sharp-sand',
    kind: 'material',
    vertical: 'industrial_materials',
    title: 'Sharp sand — per tonne',
    blurb: 'Washed sharp sand · block work & screed.',
    location: 'Abeokuta',
    vendor: 'Demo Supplier',
    imageSrc: '/demo/material-granite.svg',
    imageAlt: 'Heap of sharp sand at a quarry',
    tag: 'Aggregates',
    unit: 'tonne',
    pricePerUnit: 5_500,
    minQty: 10,
  },
  {
    id: 'iron-rods',
    kind: 'material',
    vertical: 'industrial_materials',
    title: 'Iron rods (12mm) — per tonne',
    blurb: 'Cut & bend on request · site delivery.',
    location: 'Sagamu',
    vendor: 'SteelMart Ogun',
    imageSrc: '/demo/material-rods.svg',
    imageAlt: 'Bundled iron reinforcement rods',
    tag: 'Steel',
    unit: 'tonne',
    pricePerUnit: 620_000,
    minQty: 1,
  },
  {
    id: 'blocks',
    kind: 'material',
    vertical: 'industrial_materials',
    title: 'Sandcrete blocks — per unit',
    blurb: '9″ hollow blocks · palletized delivery.',
    location: 'Ota',
    vendor: 'Materials hub',
    imageSrc: catalogImageSrc('blocks'),
    imageAlt: 'Stack of sandcrete blocks',
    tag: 'Masonry',
    unit: 'block',
    pricePerUnit: 450,
    minQty: 200,
  },
];

export const MARKETPLACE_CATALOG: CatalogProduct[] = CATALOG_SEED.map(enrichCatalog);

export function publishedCatalog() {
  return MARKETPLACE_CATALOG.filter((p) => p.vendorVerified);
}

export function catalogById(id: string) {
  return publishedCatalog().find((p) => p.id === id) ?? MARKETPLACE_CATALOG.find((p) => p.id === id);
}

export function rateLabel(product: CatalogProduct) {
  if (product.kind === 'material') {
    return `₦${(product.pricePerUnit ?? 0).toLocaleString('en-NG')} / ${product.unit}`;
  }
  if (product.mobility === 'stationary') {
    return `₦${(product.rateHourly ?? 0).toLocaleString('en-NG')} / hour`;
  }
  return `₦${(product.rateDaily ?? 0).toLocaleString('en-NG')} / day`;
}