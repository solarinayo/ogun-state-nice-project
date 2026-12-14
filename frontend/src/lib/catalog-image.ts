/** Local demo art — reliable when Unsplash is blocked offline. */
export const CATALOG_DEMO_IMAGE: Record<string, string> = {
  excavator: '/demo/equipment-excavator.svg',
  mixer: '/demo/equipment-mixer.svg',
  crane: '/demo/equipment-excavator.svg',
  generator: '/demo/equipment-pump.svg',
  scaffold: '/demo/equipment-compactor.svg',
  compactor: '/demo/equipment-compactor.svg',
  pump: '/demo/equipment-pump.svg',
  'mini-excavator': '/demo/equipment-excavator.svg',
  forklift: '/demo/equipment-forklift.svg',
  granite: '/demo/material-granite.svg',
  cement: '/demo/material-cement.svg',
  'sharp-sand': '/demo/material-granite.svg',
  'iron-rods': '/demo/material-rods.svg',
  blocks: '/demo/material-cement.svg',
};

export function catalogImageSrc(productId: string, preferred?: string) {
  return CATALOG_DEMO_IMAGE[productId] ?? preferred ?? '/demo/equipment-excavator.svg';
}