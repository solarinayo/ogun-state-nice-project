/** Ogun cluster marketplace verticals — construction-first demo content. */

export type ClusterVerticalId = 'construction' | 'industrial_materials' | 'manufacturing';

export type ClusterVertical = {
  id: ClusterVerticalId;
  title: string;
  tagline: string;
  /** Short labels for category chips on landing / dashboard */
  categories: string[];
};

export const CLUSTER_VERTICALS: ClusterVertical[] = [
  {
    id: 'construction',
    title: 'Construction',
    tagline: 'Heavy plant, small site equipment, and verified hire for active building sites.',
    categories: [
      'Excavators & bulldozers',
      'Small site equipment',
      'Cranes & lifting',
      'Concrete & mixing',
      'Scaffolding',
      'Generators & power',
    ],
  },
  {
    id: 'industrial_materials',
    title: 'Industrial raw materials',
    tagline: 'Quarry aggregates, cement, steel, and bulk supply with site delivery across Ogun.',
    categories: [
      'Cement & binders',
      'Sand & granite',
      'Iron rods & steel',
      'Blocks & bricks',
      'Roofing & sheets',
      'Plumbing & electrical',
    ],
  },
  {
    id: 'manufacturing',
    title: 'Manufacturing & Industrial Technology',
    tagline: 'Driving industrial innovation and technology-led production.',
    categories: [
      'CNC & fabrication',
      'Industrial pumps',
      'Compressors',
      'Forklifts & warehouse',
      'Testing & calibration',
      'Safety & PPE supply',
    ],
  },
];

export function verticalById(id: ClusterVerticalId) {
  return CLUSTER_VERTICALS.find((v) => v.id === id);
}