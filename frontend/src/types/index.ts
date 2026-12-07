// Shared types. Keep these in step with docs/api-documentation.md.

export type RoleName = 'admin' | 'equipment_owner' | 'renter' | 'supplier' | 'buyer';
export type UserStatus = 'pending' | 'approved' | 'suspended';

export interface User {
  id: number;
  email: string;
  full_name: string;
  phone: string | null;
  status: UserStatus;
  roles: RoleName[];
}

export interface AuthResponse {
  user: User;
  token: string;
}

export type BookingStatus =
  | 'pending'
  | 'accepted'
  | 'confirmed'
  | 'active'
  | 'completed'
  | 'rejected'
  | 'cancelled';

export type QuotationStatus = 'enquiry' | 'quoted' | 'accepted' | 'rejected' | 'cancelled';
export type OrderStatus = 'created' | 'confirmed' | 'dispatched' | 'delivered' | 'cancelled';

export interface ApiErrorBody {
  error: { message: string; details?: { path: string; message: string }[] };
}
