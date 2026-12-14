import { api } from '@/services/api';
import type { RoleName, UserStatus } from '@/types';

export type ApplicationStatus =
  | 'draft'
  | 'submitted'
  | 'under_review'
  | 'needs_info'
  | 'approved'
  | 'rejected';

export type ComplianceDraft = {
  cac_number?: string;
  tin?: string;
  payout_account_name?: string;
  safety_officer_name?: string;
  safety_officer_phone?: string;
  no_stolen_equipment_ack?: boolean;
  litigation_declared?: boolean;
  litigation_details?: string;
  cluster_verification_consent?: boolean;
  submitted_at?: string;
};

export type ChecklistStep = {
  id: string;
  label: string;
  done: boolean;
  hint: string;
};

export type VendorApplication = {
  user_status: UserStatus;
  profile: {
    id: number;
    business_name: string;
    address: string | null;
    city: string | null;
    state: string;
    cac_number: string | null;
    verified: boolean;
    application_status: ApplicationStatus;
    admin_review_notes: string | null;
    compliance: ComplianceDraft;
  };
  onboarding?: Record<string, unknown>;
  checklist: ChecklistStep[];
  progress: number;
  can_submit: boolean;
};

export const getMyApplication = () =>
  api<{ vendor: boolean; application: VendorApplication | null }>('/profiles/me/application');

export const updateCompliance = (body: ComplianceDraft) =>
  api<{
    profile: Pick<VendorApplication['profile'], 'application_status' | 'compliance' | 'cac_number' | 'admin_review_notes' | 'verified'>;
    checklist: ChecklistStep[];
    progress: number;
    can_submit: boolean;
  }>('/profiles/me/application/compliance', { method: 'PUT', body: JSON.stringify(body) });

export const submitApplication = () =>
  api<{ message: string; checklist: ChecklistStep[]; progress: number }>('/profiles/me/application/submit', {
    method: 'POST',
    body: JSON.stringify({}),
  });

export type AdminApplicationRow = {
  user_id: number;
  email: string;
  full_name: string;
  phone: string | null;
  user_status: UserStatus;
  roles: RoleName[];
  business_name: string;
  city: string | null;
  application_status: ApplicationStatus;
  verified: boolean;
  compliance: ComplianceDraft;
  admin_review_notes: string | null;
  profile_updated_at: string;
};

export const listAdminApplications = (status?: string) => {
  const q = status ? `?status=${encodeURIComponent(status)}` : '';
  return api<{ applications: AdminApplicationRow[] }>(`/admin/applications${q}`);
};

export const reviewApplication = (
  userId: number,
  body: { action: 'approve' | 'reject' | 'needs_info' | 'under_review'; notes?: string }
) =>
  api<{ application: { user_id: number; user_status: UserStatus; application_status: ApplicationStatus } }>(
    `/admin/applications/${userId}`,
    { method: 'PATCH', body: JSON.stringify(body) }
  );

export const adminCounts = () =>
  api<{ pending_users: number; pending_applications: number; pending_vendors: number }>(
    '/admin/counts',
  );

export type AdminUserRow = {
  user_id: number;
  email: string;
  full_name: string;
  phone: string | null;
  user_status: UserStatus;
  roles: RoleName[];
  business_name: string | null;
  application_status: ApplicationStatus | null;
  verified: boolean;
  created_at: string;
};

export const listAdminUsers = (status?: UserStatus) => {
  const q = status ? `?status=${encodeURIComponent(status)}` : '';
  return api<{ users: AdminUserRow[] }>(`/admin/users${q}`);
};

export const reviewAdminUser = (userId: number, body: { action: 'approve' | 'suspend'; notes?: string }) =>
  api<{ user_id: number; user_status: UserStatus; verified: boolean }>(
    `/admin/users/${userId}`,
    { method: 'PATCH', body: JSON.stringify(body) }
  );

export function isListingVendor(roles: RoleName[]) {
  return roles.includes('equipment_owner') || roles.includes('supplier');
}