// Subscription Expiry Auto-Lock Guard & 5-Day Expiry Warning Banner.
// - Never locks Super Admin or /billing/* (so owners can always pay & renew).
// - Shows a 5-day warning banner before subscription_expires_at.
// - Auto-locks after grace_days past expiry (or when org status === 'suspended') with WhatsApp Renewal (+252638486667).
import type { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { AlertTriangle, CreditCard, Lock, LogOut, MessageCircle, ShieldCheck } from 'lucide-react';
import { useSession } from '@/stores/session';
import type { EnabledModules } from '@/lib/sombill-api';

export function useModuleEnabled(moduleKey: keyof EnabledModules): boolean {
  const user = useSession((s) => s.user);
  const mods = useSession((s) => s.organization?.enabledModules);
  if (user?.role === 'super_admin') return true;
  if (!mods) return true;
  return mods[moduleKey] !== false;
}

export function SubscriptionGuard({ children }: { children: ReactNode }) {
  const { user, organization, logout } = useSession();
  const location = useLocation();
  const navigate = useNavigate();

  // Super Admin and the Billing Portal itself are always accessible.
  if (!user || user.role === 'super_admin' || !organization || location.pathname.startsWith('/billing')) {
    return <>{children}</>;
  }

  const now = Date.now();
  const expiresAt = organization.subscriptionExpiresAt ? new Date(organization.subscriptionExpiresAt).getTime() : null;
  const graceDays = organization.graceDays ?? 3;
  const daysLeft = expiresAt !== null ? Math.ceil((expiresAt - now) / 86400_000) : 365;
  const graceEndsAt = expiresAt !== null ? expiresAt + graceDays * 86400_000 : null;
  const isLocked = organization.status === 'suspended' || (graceEndsAt !== null && now > graceEndsAt);
  const showWarning = !isLocked && daysLeft <= 5;

  const waRenewHref = `https://wa.me/252638486667?text=${encodeURIComponent(
    `Asc SomBill Team, waxaan rabaa inaan cusboonaysiiyo rukunka shirkadda ${organization.name} (${organization.slug}).`
  )}`;

  if (isLocked) {
    return (
      <div className="grid min-h-screen place-items-center bg-bg p-5">
        <div className="slab beam w-full max-w-lg !rounded-[30px] p-8 text-center">
          <div className="cube c-danger mx-auto size-16 [&_svg]:size-7">
            <Lock />
          </div>
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-danger/35 bg-danger/10 px-3 py-1 text-[11px] font-bold text-danger">
            Subscription Expired · Auto-Lock Active
          </div>
          <h1 className="mt-3 font-display text-3xl font-black">{organization.name}</h1>
          <p className="mt-2 text-sm text-muted">
            Your SomBill ERP subscription has expired past the {graceDays}-day grace period. All your business data, invoices, and accounting records are 100% safe and will unlock immediately upon renewal.
          </p>

          <div className="mt-5 flex items-center justify-center gap-2 rounded-2xl border border-success/30 bg-success/10 px-4 py-2.5 text-xs font-semibold text-success">
            <ShieldCheck className="size-4" />
            Zero data loss · Instant reactivation on payment
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a
              href={waRenewHref}
              target="_blank"
              rel="noreferrer"
              className="btn-3d inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl px-4 text-sm font-bold"
            >
              <MessageCircle className="size-4" />
              Renew via WhatsApp
            </a>
            <Link
              to="/billing/invoices"
              className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl border border-line bg-surface-3 px-4 text-sm font-bold text-fg hover:border-accent"
            >
              <CreditCard className="size-4 text-accent" />
              Billing Portal
            </Link>
          </div>

          <button
            type="button"
            onClick={async () => {
              await logout();
              navigate('/login', { replace: true });
            }}
            className="mt-5 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-muted hover:text-danger"
          >
            <LogOut className="size-3.5" />
            Sign out
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      {showWarning && (
        <div className="sticky top-0 z-50 flex flex-wrap items-center justify-between gap-2 border-b border-warning/35 bg-warning/15 px-4 py-2.5 text-xs backdrop-blur-md">
          <div className="flex items-center gap-2 font-semibold text-fg">
            <AlertTriangle className="size-4 shrink-0 text-warning" />
            <span>
              {daysLeft > 0
                ? `Subscription warning: ${organization.name} expires in ${daysLeft} day${daysLeft === 1 ? '' : 's'}.`
                : `Grace period active (${graceDays} days): renew ${organization.name} now to avoid auto-lock.`}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/billing/plans"
              className="rounded-lg bg-brand-gradient px-3 py-1 font-bold text-white shadow-sm"
            >
              Renew Now
            </Link>
            <a
              href={waRenewHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface-2 px-2.5 py-1 font-bold text-fg hover:border-accent"
            >
              <MessageCircle className="size-3.5 text-success" />
              WhatsApp
            </a>
          </div>
        </div>
      )}
      {children}
    </>
  );
}
