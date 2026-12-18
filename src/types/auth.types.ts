// Authentication and multi-tenant authenticated user profile types.
import type { UserRole } from '@shared/constants/roles';
import type { StaffPermissionOverrides } from '@shared/constants/permissions';

export interface AuthUserProfile {
  id: string;
  organizationId: string | null;
  branchId: string | null;
  fullName: string;
  email: string;
  phone: string | null;
  avatarUrl: string | null;
  role: UserRole;
  isActive: boolean;
  permissions: StaffPermissionOverrides;
}
