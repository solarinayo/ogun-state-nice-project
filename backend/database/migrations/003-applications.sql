-- Vendor listing application workflow (safe to re-run)
ALTER TABLE business_profiles
  ADD COLUMN IF NOT EXISTS application_status TEXT NOT NULL DEFAULT 'draft';

ALTER TABLE business_profiles DROP CONSTRAINT IF EXISTS business_profiles_application_status_check;
ALTER TABLE business_profiles
  ADD CONSTRAINT business_profiles_application_status_check
  CHECK (application_status IN ('draft', 'submitted', 'under_review', 'needs_info', 'approved', 'rejected'));

ALTER TABLE business_profiles
  ADD COLUMN IF NOT EXISTS compliance JSONB NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE business_profiles
  ADD COLUMN IF NOT EXISTS admin_review_notes TEXT;