/** Listing photos — local files under `public/images/` (no remote URLs). */

const SITE = {
  yard: '/images/vendors/11-build-yard.jpg',
  forklift: '/images/vendors/01-forklift.jpg',
  shop: '/images/vendors/13-machine-shop.jpg',
  fab: '/images/vendors/04-fabrication.jpg',
  wood: '/images/vendors/09-woodwork.jpg',
} as const;

const EQUIPMENT = {
  'welding-machine': '/images/equipment/mig-250-welder.jpg',
  'embroidery-machine': '/images/equipment/embroidery-machine.jpg',
  'packaging-sealer': '/images/equipment/pouch-packager-blue.jpg',
  'vffs-packager': '/images/equipment/vffs-packager.jpg',
  'cold-saw': '/images/equipment/cold-saw.jpg',
  'pouch-packaging-line': '/images/equipment/pouch-packager-line.jpg',
  'pellet-machine': '/images/equipment/pellet-machine.jpg',
  'hammer-mill': '/images/equipment/hammer-mill-mobile.jpg',
  'flow-wrap-packager': '/images/equipment/flow-wrap-packager.jpg',
  'injection-molding': '/images/equipment/injection-molding.jpg',
  'maize-mill': '/images/equipment/industrial-grinder.jpg',
  'grain-mill': '/images/equipment/grain-mill.jpg',
  'cassava-grinder': '/images/equipment/industrial-grinder.jpg',
  forklift: '/images/vendors/01-forklift.jpg',
} as const;

const MATERIALS = {
  granite: '/images/materials/gravel-and-sand.jpg',
  cement: '/images/materials/cement-and-steel.jpg',
  'sharp-sand': '/images/materials/gravel-and-sand.jpg',
  'iron-rods': '/images/materials/cement-and-steel.jpg',
  blocks: '/images/materials/cement-and-steel.jpg',
  cassava: '/images/materials/cassava.jpg',
  'cocoa-beans': '/images/materials/cocoa-beans.jpg',
  cotton: '/images/materials/cotton.jpg',
  adire: '/images/materials/adire-fabric.jpg',
  timber: '/images/materials/timber.jpg',
  'plastic-pellets': '/images/materials/plastic-pellets.jpg',
  'palm-oil': '/images/materials/palm-oil.jpg',
  'palm-fruits': '/images/materials/palm-fruits.jpg',
  'grains-beans': '/images/materials/grains-beans.jpg',
} as const;

export const CATALOG_PHOTOS: Record<string, string> = {
  excavator: SITE.yard,
  mixer: SITE.yard,
  crane: SITE.yard,
  generator: SITE.fab,
  scaffold: SITE.yard,
  compactor: SITE.forklift,
  pump: SITE.shop,
  'mini-excavator': SITE.yard,
  forklift: EQUIPMENT.forklift,
  granite: MATERIALS.granite,
  cement: MATERIALS.cement,
  'sharp-sand': MATERIALS['sharp-sand'],
  'iron-rods': MATERIALS['iron-rods'],
  blocks: MATERIALS.blocks,
  cassava: MATERIALS.cassava,
  'cocoa-beans': MATERIALS['cocoa-beans'],
  cotton: MATERIALS.cotton,
  adire: MATERIALS.adire,
  timber: MATERIALS.timber,
  'plastic-pellets': MATERIALS['plastic-pellets'],
  'palm-oil': MATERIALS['palm-oil'],
  'palm-fruits': MATERIALS['palm-fruits'],
  'grains-beans': MATERIALS['grains-beans'],
  'sewing-machine': EQUIPMENT['embroidery-machine'],
  'cassava-grinder': EQUIPMENT['cassava-grinder'],
  'palm-oil-processor': MATERIALS['palm-oil'],
  'maize-mill': EQUIPMENT['maize-mill'],
  'food-mixer': EQUIPMENT['maize-mill'],
  'packaging-sealer': EQUIPMENT['packaging-sealer'],
  'weighing-scale': SITE.shop,
  'welding-machine': EQUIPMENT['welding-machine'],
  'air-compressor': SITE.fab,
  'wood-cutter': SITE.wood,
  'industrial-drill': SITE.shop,
  'pressure-washer': SITE.shop,
  'embroidery-machine': EQUIPMENT['embroidery-machine'],
  'grain-dryer': EQUIPMENT['grain-mill'],
  'industrial-water-pump': SITE.shop,
  'printer-3d': SITE.shop,
  'lab-microscope': SITE.shop,
  'industrial-generator': SITE.fab,
  'concrete-mixer-drum': SITE.yard,
  'vffs-packager': EQUIPMENT['vffs-packager'],
  'cold-saw': EQUIPMENT['cold-saw'],
  'pouch-packaging-line': EQUIPMENT['pouch-packaging-line'],
  'pellet-machine': EQUIPMENT['pellet-machine'],
  'hammer-mill': EQUIPMENT['hammer-mill'],
  'flow-wrap-packager': EQUIPMENT['flow-wrap-packager'],
  'injection-molding': EQUIPMENT['injection-molding'],
  'grain-mill': EQUIPMENT['grain-mill'],
};

const FALLBACK_EQUIPMENT = EQUIPMENT['welding-machine'];
const FALLBACK_MATERIAL = MATERIALS.cement;

export function catalogPhoto(productId: string, kind: 'equipment' | 'material' = 'equipment') {
  return CATALOG_PHOTOS[productId] ?? (kind === 'material' ? FALLBACK_MATERIAL : FALLBACK_EQUIPMENT);
}