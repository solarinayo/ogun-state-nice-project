export type ListingKind = 'equipment' | 'material';

export type DemoImage = {
  id: string;
  kind: ListingKind;
  label: string;
  src: string;
};

/** Built-in demo photos for listing UI (also used when Cloudinary is not wired). */
export const DEMO_LISTING_IMAGES: DemoImage[] = [
  { id: 'eq-excavator', kind: 'equipment', label: 'Excavator', src: '/demo/equipment-excavator.svg' },
  { id: 'eq-mixer', kind: 'equipment', label: 'Concrete mixer', src: '/demo/equipment-mixer.svg' },
  { id: 'eq-compactor', kind: 'equipment', label: 'Plate compactor', src: '/demo/equipment-compactor.svg' },
  { id: 'eq-pump', kind: 'equipment', label: 'Dewatering pump', src: '/demo/equipment-pump.svg' },
  { id: 'eq-forklift', kind: 'equipment', label: 'Forklift', src: '/demo/equipment-forklift.svg' },
  { id: 'mat-cement', kind: 'material', label: 'Cement bags', src: '/demo/material-cement.svg' },
  { id: 'mat-granite', kind: 'material', label: 'Granite', src: '/demo/material-granite.svg' },
  { id: 'mat-rods', kind: 'material', label: 'Iron rods', src: '/demo/material-rods.svg' },
];

export function demoImagesFor(kind: ListingKind) {
  return DEMO_LISTING_IMAGES.filter((d) => d.kind === kind);
}