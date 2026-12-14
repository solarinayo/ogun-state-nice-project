-- NICE (Nigeria Innovation Cluster Exchange) - MVP schema (PostgreSQL)
-- Run:  npm run db:schema   then   npm run db:seed
-- Safe to re-run on an empty database. To reset in development:
--   DROP SCHEMA public CASCADE; CREATE SCHEMA public;

CREATE EXTENSION IF NOT EXISTS btree_gist; -- needed for the booking overlap constraint

-- ---------------------------------------------------------------- CORE

CREATE TABLE roles (
  id          INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name        TEXT NOT NULL UNIQUE,   -- admin, equipment_owner, renter, supplier, buyer
  description TEXT
);

CREATE TABLE users (
  id            INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,  -- always stored lower-case
  password_hash TEXT,
  google_sub    TEXT UNIQUE,
  full_name     TEXT NOT NULL,
  phone         TEXT,
  status          TEXT NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending', 'approved', 'suspended')),
  onboarding_data JSONB NOT NULL DEFAULT '{}'::jsonb,  -- per-role signup answers for admin review
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- One account, many roles
CREATE TABLE user_roles (
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_id INT NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, role_id)
);

CREATE TABLE business_profiles (
  id            INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id       INT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  business_name TEXT NOT NULL,
  description   TEXT,
  address       TEXT,
  city          TEXT,
  state         TEXT NOT NULL DEFAULT 'Ogun',
  phone         TEXT,
  email         TEXT,
  cac_number    TEXT,
  verified             BOOLEAN NOT NULL DEFAULT FALSE,  -- set by admin
  application_status   TEXT NOT NULL DEFAULT 'draft'
                       CHECK (application_status IN ('draft', 'submitted', 'under_review', 'needs_info', 'approved', 'rejected')),
  application_details  JSONB NOT NULL DEFAULT '{}'::jsonb,
  compliance           JSONB NOT NULL DEFAULT '{}'::jsonb,
  admin_review_notes   TEXT,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------- EQUIPMENT

CREATE TABLE equipment_categories (
  id   INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE
);

CREATE TABLE equipment_listings (
  id                  INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  owner_id            INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  business_profile_id INT REFERENCES business_profiles(id) ON DELETE SET NULL,
  category_id         INT NOT NULL REFERENCES equipment_categories(id),
  title               TEXT NOT NULL,
  description         TEXT,
  price_per_day       NUMERIC(12, 2) NOT NULL CHECK (price_per_day > 0),
  location            TEXT NOT NULL,
  condition           TEXT,
  min_rental_days     INT NOT NULL DEFAULT 1 CHECK (min_rental_days >= 1),
  status              TEXT NOT NULL DEFAULT 'pending'
                      CHECK (status IN ('pending', 'approved', 'rejected', 'archived')),
  is_available        BOOLEAN NOT NULL DEFAULT TRUE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_equipment_status_category ON equipment_listings (status, category_id);
CREATE INDEX idx_equipment_owner ON equipment_listings (owner_id);

CREATE TABLE equipment_images (
  id           INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  equipment_id INT NOT NULL REFERENCES equipment_listings(id) ON DELETE CASCADE,
  url          TEXT NOT NULL,
  public_id    TEXT,               -- Cloudinary public id, needed to delete the image
  sort_order   INT NOT NULL DEFAULT 0
);
CREATE INDEX idx_equipment_images_equipment ON equipment_images (equipment_id);

-- Workflow: pending -> accepted -> confirmed -> active -> completed
-- Side exits: rejected, cancelled
CREATE TABLE rental_bookings (
  id               INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  equipment_id     INT NOT NULL REFERENCES equipment_listings(id) ON DELETE CASCADE,
  renter_id        INT NOT NULL REFERENCES users(id),
  owner_id         INT NOT NULL REFERENCES users(id),
  start_date       DATE NOT NULL,
  end_date         DATE NOT NULL,
  total_price      NUMERIC(14, 2) NOT NULL CHECK (total_price >= 0),
  message          TEXT,
  status           TEXT NOT NULL DEFAULT 'pending'
                   CHECK (status IN ('pending', 'accepted', 'confirmed', 'active',
                                     'completed', 'rejected', 'cancelled')),
  rejection_reason TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (end_date >= start_date),
  -- NO OVERLAPS: once a booking is accepted (or later), no other accepted /
  -- confirmed / active booking may cover any of the same days (end date inclusive).
  -- Pending requests do not block, so several people can ask for the same dates.
  CONSTRAINT no_overlapping_bookings EXCLUDE USING gist (
    equipment_id WITH =,
    daterange(start_date, end_date, '[]') WITH &&
  ) WHERE (status IN ('accepted', 'confirmed', 'active'))
);
CREATE INDEX idx_bookings_renter ON rental_bookings (renter_id);
CREATE INDEX idx_bookings_owner ON rental_bookings (owner_id, status);
CREATE INDEX idx_bookings_equipment ON rental_bookings (equipment_id);

-- ----------------------------------------------------------- MATERIALS

CREATE TABLE material_categories (
  id   INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE
);

CREATE TABLE material_listings (
  id                  INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  supplier_id         INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  business_profile_id INT REFERENCES business_profiles(id) ON DELETE SET NULL,
  category_id         INT NOT NULL REFERENCES material_categories(id),
  title               TEXT NOT NULL,
  description         TEXT,
  unit                TEXT NOT NULL,                 -- bag, tonne, trip, piece, sheet ...
  price_per_unit      NUMERIC(12, 2) CHECK (price_per_unit > 0),  -- NULL = price on request
  min_order_qty       NUMERIC(12, 2) NOT NULL DEFAULT 1 CHECK (min_order_qty > 0),
  location            TEXT NOT NULL,
  status              TEXT NOT NULL DEFAULT 'pending'
                      CHECK (status IN ('pending', 'approved', 'rejected', 'archived')),
  is_available        BOOLEAN NOT NULL DEFAULT TRUE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_material_status_category ON material_listings (status, category_id);
CREATE INDEX idx_material_supplier ON material_listings (supplier_id);

-- Added beyond the original table list: material images need somewhere to live.
CREATE TABLE material_images (
  id          INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  material_id INT NOT NULL REFERENCES material_listings(id) ON DELETE CASCADE,
  url         TEXT NOT NULL,
  public_id   TEXT,
  sort_order  INT NOT NULL DEFAULT 0
);

-- Workflow: enquiry -> quoted -> accepted -> (order) ; side exits: rejected, cancelled
CREATE TABLE quotations (
  id                 INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  material_id        INT NOT NULL REFERENCES material_listings(id) ON DELETE CASCADE,
  buyer_id           INT NOT NULL REFERENCES users(id),
  supplier_id        INT NOT NULL REFERENCES users(id),
  quantity           NUMERIC(12, 2) NOT NULL CHECK (quantity > 0),
  delivery_location  TEXT,
  needed_by          DATE,
  message            TEXT,
  status             TEXT NOT NULL DEFAULT 'enquiry'
                     CHECK (status IN ('enquiry', 'quoted', 'accepted', 'rejected', 'cancelled')),
  quoted_unit_price  NUMERIC(12, 2) CHECK (quoted_unit_price > 0),
  quoted_total       NUMERIC(14, 2) CHECK (quoted_total >= 0),
  supplier_note      TEXT,
  valid_until        DATE,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_quotations_buyer ON quotations (buyer_id);
CREATE INDEX idx_quotations_supplier ON quotations (supplier_id, status);

-- Workflow: created -> confirmed -> dispatched -> delivered ; side exit: cancelled
CREATE TABLE orders (
  id                INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  quotation_id      INT UNIQUE REFERENCES quotations(id),
  buyer_id          INT NOT NULL REFERENCES users(id),
  supplier_id       INT NOT NULL REFERENCES users(id),
  status            TEXT NOT NULL DEFAULT 'created'
                    CHECK (status IN ('created', 'confirmed', 'dispatched', 'delivered', 'cancelled')),
  total_amount      NUMERIC(14, 2) NOT NULL CHECK (total_amount >= 0),
  delivery_location TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_orders_buyer ON orders (buyer_id);
CREATE INDEX idx_orders_supplier ON orders (supplier_id, status);

CREATE TABLE order_items (
  id          INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id    INT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  material_id INT REFERENCES material_listings(id) ON DELETE SET NULL,
  description TEXT NOT NULL,
  quantity    NUMERIC(12, 2) NOT NULL CHECK (quantity > 0),
  unit_price  NUMERIC(12, 2) NOT NULL CHECK (unit_price >= 0),
  line_total  NUMERIC(14, 2) NOT NULL CHECK (line_total >= 0)
);

-- -------------------------------------------------------------- SHARED

CREATE TABLE notifications (
  id         INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id    INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type       TEXT NOT NULL,          -- booking_requested, booking_accepted, quotation_received ...
  title      TEXT NOT NULL,
  body       TEXT,
  link       TEXT,                   -- front-end path to open, e.g. /dashboard/bookings/12
  is_read    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_notifications_user_unread ON notifications (user_id, is_read, created_at DESC);

CREATE TABLE audit_logs (
  id          INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor_id    INT REFERENCES users(id) ON DELETE SET NULL,
  action      TEXT NOT NULL,         -- e.g. user.approved, listing.rejected, booking.accepted
  entity_type TEXT NOT NULL,
  entity_id   INT,
  metadata    JSONB,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_audit_entity ON audit_logs (entity_type, entity_id);

-- ------------------------------------------------------ updated_at TRIGGER

CREATE OR REPLACE FUNCTION set_updated_at() RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['users', 'business_profiles', 'equipment_listings',
                           'rental_bookings', 'material_listings', 'quotations', 'orders']
  LOOP
    EXECUTE format(
      'CREATE TRIGGER trg_%1$s_updated BEFORE UPDATE ON %1$s
       FOR EACH ROW EXECUTE FUNCTION set_updated_at()', t);
  END LOOP;
END $$;
