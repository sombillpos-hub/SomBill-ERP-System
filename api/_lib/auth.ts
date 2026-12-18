// Server-side Supabase JWT verification and multi-tenant staff context loader (6 ERP Roles).
import type { VercelRequest } from '@vercel/node';
import { ALL_ROLES, type UserRole } from '../../shared/constants/roles';
import {
  DEFAULT_CASHIER_PERMISSIONS,
  type StaffPermissionOverrides,
} from '../../shared/constants/permissions';
import { ForbiddenError, UnauthorizedError } from './errors';
import { createSupabaseAdminClient, createSupabaseUserClient } from './supabase';

export interface AuthContext {
  userId: string;
  organizationId: string | null;
  branchId: string | null;
  email: string;
  fullName: string;
  role: UserRole;
  isActive: boolean;
  permissions: StaffPermissionOverrides;
  accessToken: string;
}

export function extractBearerToken(req: VercelRequest): string {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    throw new UnauthorizedError('Missing or invalid Authorization header');
  }
  const token = header.slice('Bearer '.length).trim();
  if (!token) {
    throw new UnauthorizedError('Empty Bearer token');
  }
  return token;
}

export async function authenticateRequest(req: VercelRequest): Promise<AuthContext> {
  const accessToken = extractBearerToken(req);
  const userClient = createSupabaseUserClient(accessToken);

  const { data: userData, error: authError } = await userClient.auth.getUser(accessToken);
  if (authError || !userData.user) {
    throw new UnauthorizedError('Invalid or expired session token');
  }

  const adminClient = createSupabaseAdminClient();
  const { data: profile, error: profileError } = await adminClient
    .from('profiles')
    .select('id, organization_id, branch_id, full_name, email, is_active, permissions, roles!inner(name)')
    .eq('id', userData.user.id)
    .single();

  if (profileError || !profile) {
    throw new ForbiddenError('User profile or role not found');
  }

  if (!profile.is_active) {
    throw new ForbiddenError('Account is deactivated');
  }

  const roleRecord = Array.isArray(profile.roles) ? profile.roles[0] : profile.roles;
  const roleName = roleRecord?.name as UserRole | undefined;
  if (!roleName || !ALL_ROLES.includes(roleName)) {
    throw new ForbiddenError('Unsupported user role');
  }

  return {
    userId: profile.id,
    organizationId: (profile.organization_id as string | null) ?? null,
    branchId: (profile.branch_id as string | null) ?? null,
    email: profile.email,
    fullName: profile.full_name,
    role: roleName,
    isActive: profile.is_active,
    permissions: {
      ...DEFAULT_CASHIER_PERMISSIONS,
      ...(typeof profile.permissions === 'object' && profile.permissions !== null
        ? (profile.permissions as Partial<StaffPermissionOverrides>)
        : {}),
    },
    accessToken,
  };
}
