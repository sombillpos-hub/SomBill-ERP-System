// IdleLockGuard: automatically locks any authenticated ERP dashboard after inactivity.
// Supports Ctrl+Shift+L manual lock, real password/PIN unlock via /api/v1/auth/verify-unlock, and Sign Out.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, EyeOff, Lock, LogOut, ShieldCheck, Unlock } from 'lucide-react';
import { toast } from 'sonner';
import { useSession } from '@/stores/session';
import { ApiError, authApi } from '@/lib/sombill-api';

const DEFAULT_IDLE_MINUTES = 15;
const IDLE_STORAGE_KEY = 'sombill-idle-minutes';

export function getIdleTimeoutMinutes(): number {
  const raw = Number(localStorage.getItem(IDLE_STORAGE_KEY));
  return Number.isFinite(raw) && raw >= 1 && raw <= 120 ? raw : DEFAULT_IDLE_MINUTES;
}

export function setIdleTimeoutMinutes(minutes: number): void {
  localStorage.setItem(IDLE_STORAGE_KEY, String(Math.min(120, Math.max(1, Math.round(minutes)))));
}

export function IdleLockGuard({ children }: { children: ReactNode }) {
  const { user, logout } = useSession();
  const navigate = useNavigate();
  const [locked, setLocked] = useState(false);
  const [secret, setSecret] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!user) return;
    const resetTimer = () => {
      if (locked) return;
      if (timerRef.current) window.clearTimeout(timerRef.current);
      const ms = getIdleTimeoutMinutes() * 60 * 1000;
      timerRef.current = window.setTimeout(() => {
        setLocked(true);
      }, ms);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        setLocked(true);
        return;
      }
      resetTimer();
    };

    const events = ['mousemove', 'mousedown', 'touchstart', 'scroll'] as const;
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));
    window.addEventListener('keydown', onKeyDown);
    resetTimer();

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [user, locked]);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!secret.trim()) return;
    setBusy(true);
    setError(null);
    try {
      await authApi.verifyUnlock(secret.trim());
      setLocked(false);
      setSecret('');
      toast.success('Session unlocked');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Incorrect password or PIN';
      setError(msg);
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    setLocked(false);
    navigate('/login', { replace: true });
  };

  return (
    <>
      {children}
      <AnimatePresence>
        {locked && user && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] grid place-items-center bg-bg/85 p-4 backdrop-blur-xl"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="slab beam w-full max-w-md !rounded-[28px] p-7 shadow-2xl"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-warning/35 bg-warning/10 px-3 py-1 text-[11px] font-bold text-warning">
                  <Lock className="size-3.5" />
                  Screen Locked · Idle Guard
                </span>
                <span className="mono text-[11px] text-muted">Ctrl+Shift+L</span>
              </div>

              <h2 className="font-display text-2xl font-extrabold">{user.name}</h2>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
                <ShieldCheck className="size-3.5 text-success" />
                <span className="mono">{user.email}</span>
              </p>

              <form onSubmit={handleUnlock} className="mt-5 space-y-4">
                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-muted">
                    Enter Password or POS PIN to Resume
                  </label>
                  <div className="relative">
                    <input
                      type={show ? 'text' : 'password'}
                      autoFocus
                      required
                      value={secret}
                      onChange={(e) => setSecret(e.target.value)}
                      placeholder="••••••••"
                      className="h-11 w-full rounded-xl border border-line bg-surface-3 pl-3.5 pr-10 text-sm text-fg outline-none focus:border-accent"
                    />
                    <button
                      type="button"
                      onClick={() => setShow((v) => !v)}
                      className="absolute right-3 top-3 cursor-pointer text-muted hover:text-fg"
                      aria-label="Toggle visibility"
                    >
                      {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="rounded-xl border border-danger/35 bg-danger/10 px-3 py-2 text-xs font-semibold text-danger">
                    {error}
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    disabled={busy}
                    className="btn-3d inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl text-sm font-bold disabled:opacity-60"
                  >
                    <Unlock className="size-4" />
                    {busy ? 'Verifying…' : 'Unlock Session'}
                  </button>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-surface-3 px-3.5 text-xs font-bold text-muted hover:border-danger/40 hover:text-danger"
                  >
                    <LogOut className="size-4" />
                    Sign out
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
