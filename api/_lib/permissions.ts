// Server-side RBAC role and permission enforcement guards.
import type { VercelRequest } from '@vercel/node';
import type { UserRole } from '../../shared/constants/roles';
import { roleHasPermission, type Permission } from '../../shared/constants/permissions';
import { authenticateRequest, type AuthContext } from './auth';
import { ForbiddenError } from './errors';

export async function requireRole(
  req: VercelRequest,
  allowedRoles: readonly UserRole[]
): Promise<AuthContext> {
  const ctx = await authenticateRequest(req);
  if (!allowedRoles.includes(ctx.role)) {
    throw new ForbiddenError('Insufficient role permissions');
  }
  return ctx;
}

export async function requirePermission(
  req: VercelRequest,
  permission: Permission
): Promise<AuthContext> {
  const ctx = await authenticateRequest(req);
  if (!roleHasPermission(ctx.role, permission)) {
    throw new ForbiddenError(`Missing required permission: ${permission}`);
  }
  return ctx;
}
