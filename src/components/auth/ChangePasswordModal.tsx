// Shared Live Change Password Modal across all 6 Dashboards + Billing Portal.
// Connects to POST /api/v1/auth/me/password, shows email badge, visibility toggles, and PasswordStrengthMeter.
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, EyeOff, KeyRound, Mail, X } from 'lucide-react';
import { toast } from 'sonner';
import { ApiError, sombillApi } from '@/lib/sombill-api';
import { useSession } from '@/stores/session';
import { PasswordStrengthMeter } from './PasswordStrengthMeter';

export function ChangePasswordModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const user = useSession((s) => s.user);
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showCur, setShowCur] = useState(false);
  const [showNext, setShowNext] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (next.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    if (next !== confirm) {
      setError('New password and confirmation do not match.');
      return;
    }
    setBusy(true);
    try {
      await sombillApi.post('/auth/me/password', { current, next });
      toast.success('Password updated in Supabase!', {
        description: 'All other active sessions have been signed out automatically.',
      });
      setCurrent('');
      setNext('');
      setConfirm('');
      onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to change password');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[160] grid place-items-center bg-black/50 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            onClick={(e) => e.stopPropagation()}
            className="slab beam w-full max-w-md !rounded-[26px] p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="cube size-9 [&_svg]:size-4">
                  <KeyRound />
                </div>
                <div>
                  <h3 className="font-display text-lg font-extrabold">Change Password</h3>
                  <p className="text-[11px] text-muted">Updates password live in Supabase & revokes other sessions</p>
                </div>
              </div>
              <button type="button" onClick={onClose} className="grid size-8 cursor-pointer place-items-center rounded-lg text-muted hover:bg-surface-3 hover:text-fg">
                <X className="size-4" />
              </button>
            </div>

            {user?.email && (
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-line bg-surface-3 px-3 py-1.5 text-xs font-semibold">
                <Mail className="size-3.5 text-accent" />
                <span className="mono">{user.email}</span>
              </div>
            )}

            <form onSubmit={submit} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-muted">Current Password</label>
                <div className="relative">
                  <input
                    type={showCur ? 'text' : 'password'}
                    required
                    value={current}
                    onChange={(e) => setCurrent(e.target.value)}
                    placeholder="••••••••"
                    className="h-10 w-full rounded-xl border border-line bg-surface-3 pl-3.5 pr-10 text-sm text-fg outline-none focus:border-accent"
                  />
                  <button type="button" onClick={() => setShowCur((v) => !v)} className="absolute right-3 top-2.5 cursor-pointer text-muted hover:text-fg">
                    {showCur ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-muted">New Password (min 8 chars)</label>
                <div className="relative">
                  <input
                    type={showNext ? 'text' : 'password'}
                    required
                    value={next}
                    onChange={(e) => setNext(e.target.value)}
                    placeholder="••••••••"
                    className="h-10 w-full rounded-xl border border-line bg-surface-3 pl-3.5 pr-10 text-sm text-fg outline-none focus:border-accent"
                  />
                  <button type="button" onClick={() => setShowNext((v) => !v)} className="absolute right-3 top-2.5 cursor-pointer text-muted hover:text-fg">
                    {showNext ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
                <PasswordStrengthMeter password={next} />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-muted">Confirm New Password</label>
                <input
                  type={showNext ? 'text' : 'password'}
                  required
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="••••••••"
                  className="h-10 w-full rounded-xl border border-line bg-surface-3 px-3.5 text-sm text-fg outline-none focus:border-accent"
                />
              </div>

              {error && (
                <div className="rounded-xl border border-danger/35 bg-danger/10 px-3 py-2 text-xs font-semibold text-danger">
                  {error}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-10 cursor-pointer items-center rounded-xl border border-line bg-surface-3 px-4 text-xs font-bold text-fg-2 hover:text-fg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="btn-3d inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl px-5 text-xs font-bold disabled:opacity-60"
                >
                  <KeyRound className="size-3.5" />
                  {busy ? 'Updating…' : 'Update Password'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
