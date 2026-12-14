/** Real listing photos (Unsplash) — no SVG illustrations in marketplace catalog. */
const q = 'w=960&q=80&auto=format&fit=crop';

export const CATALOG_PHOTOS: Record<string, string> = {
  excavator: `https://images.unsplash.com/photo-1581094271901-54636b91bb0d?${q}`,
  mixer: `https://images.unsplash.com/photo-1504307651254-35680f356dfd?${q}`,
  crane: `https://images.unsplash.com/photo-1541888946425-d81bb19240f5?${q}`,
  generator: `https://images.unsplash.com/photo-1558618666-fcd25c85cd64?${q}`,
  scaffold: `https://images.unsplash.com/photo-1503387762-592deb58ef4e?${q}`,
  compactor: `https://images.unsplash.com/photo-1581092160562-40aa08e78837?${q}`,
  pump: `https://images.unsplash.com/photo-1621905252507-b35492cc74b4?${q}`,
  'mini-excavator': `https://images.unsplash.com/photo-1590644365607-9c5319d20287?${q}`,
  forklift: `https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?${q}`,
  granite: `https://images.unsplash.com/photo-1615876231816-9f36332c437a?${q}`,
  cement: `https://images.unsplash.com/photo-1617103996702-96ff0349b8e0?${q}`,
  'sharp-sand': `https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?${q}`,
  'iron-rods': `https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?${q}`,
  blocks: `https://images.unsplash.com/photo-1625246333195-78d9c38ad449?${q}`,
  'sewing-machine': `https://images.unsplash.com/photo-1586350977771-b3e0a59848b5?${q}`,
  'cassava-grinder': `https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?${q}`,
  'palm-oil-processor': `https://images.unsplash.com/photo-1593113598332-cd288d649433?${q}`,
  'maize-mill': `https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?${q}`,
  'food-mixer': `https://images.unsplash.com/photo-1556910103-1c02745aae4d?${q}`,
  'packaging-sealer': `https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?${q}`,
  'weighing-scale': `https://images.unsplash.com/photo-1581092160562-40aa08e78837?${q}`,
  'welding-machine': `https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?${q}`,
  'air-compressor': `https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?${q}`,
  'wood-cutter': `https://images.unsplash.com/photo-1504148455328-c376907d081c?${q}`,
  'industrial-drill': `https://images.unsplash.com/photo-1504148455328-c376907d081c?${q}`,
  'pressure-washer': `https://images.unsplash.com/photo-1621905252507-b35492cc74b4?${q}`,
  'embroidery-machine': `https://images.unsplash.com/photo-1586350977771-b3e0a59848b5?${q}`,
  'grain-dryer': `https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?${q}`,
  'industrial-water-pump': `https://images.unsplash.com/photo-1621905252507-b35492cc74b4?${q}`,
  'printer-3d': `https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?${q}`,
  'lab-microscope': `https://images.unsplash.com/photo-1532187863486-abf9db3811ae?${q}`,
  'industrial-generator': `https://images.unsplash.com/photo-1558618666-fcd25c85cd64?${q}`,
  'concrete-mixer-drum': `https://images.unsplash.com/photo-1504307651254-35680f356dfd?${q}`,
};

const FALLBACK_EQUIPMENT = `https://images.unsplash.com/photo-1581094271901-54636b91bb0d?${q}`;
const FALLBACK_MATERIAL = `https://images.unsplash.com/photo-1617103996702-96ff0349b8e0?${q}`;

export function catalogPhoto(productId: string, kind: 'equipment' | 'material' = 'equipment') {
  return CATALOG_PHOTOS[productId] ?? (kind === 'material' ? FALLBACK_MATERIAL : FALLBACK_EQUIPMENT);
}