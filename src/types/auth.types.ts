// Authentication and authenticated user profile types.
import type { UserRole } from '@shared/constants/roles';
import type { CashierPermissions } from '@shared/constants/permissions';

export interface AuthUserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  avatarUrl: string | null;
  role: UserRole;
  isActive: boolean;
  permissions: CashierPermissions;
}
