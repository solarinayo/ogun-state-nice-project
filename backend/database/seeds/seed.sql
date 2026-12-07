-- Reference data. Safe to run more than once.

INSERT INTO roles (name, description) VALUES
  ('admin',           'Platform administrator'),
  ('equipment_owner', 'Lists equipment for rent'),
  ('renter',          'Rents equipment'),
  ('supplier',        'Lists raw materials and sends quotations'),
  ('buyer',           'Requests quotations and orders raw materials')
ON CONFLICT (name) DO NOTHING;

INSERT INTO equipment_categories (name, slug) VALUES
  ('Excavators',          'excavators'),
  ('Bulldozers',          'bulldozers'),
  ('Cranes',              'cranes'),
  ('Concrete Mixers',     'concrete-mixers'),
  ('Generators',          'generators'),
  ('Tippers and Trucks',  'tippers-trucks'),
  ('Rollers and Compactors', 'rollers-compactors'),
  ('Forklifts',           'forklifts'),
  ('Water Pumps',         'water-pumps'),
  ('Scaffolding',         'scaffolding')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO material_categories (name, slug) VALUES
  ('Cement',                 'cement'),
  ('Sand and Granite',       'sand-granite'),
  ('Iron Rods and Steel',    'iron-steel'),
  ('Roofing Sheets',         'roofing'),
  ('Blocks and Bricks',      'blocks-bricks'),
  ('Timber',                 'timber'),
  ('Paints',                 'paints'),
  ('Plumbing',               'plumbing'),
  ('Electrical',             'electrical'),
  ('Tiles',                  'tiles')
ON CONFLICT (slug) DO NOTHING;
