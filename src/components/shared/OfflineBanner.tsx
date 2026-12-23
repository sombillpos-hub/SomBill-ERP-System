// Global Offline Banner & Auto-Sync Bar.
// Shows automatically when offline OR when offline POS sales are queued, and auto-syncs on reconnect.
import { useEffect, useState } from 'react';
import { CloudOff, RefreshCw, Wifi } from 'lucide-react';
import { toast } from 'sonner';
import { listOfflineSales, subscribeOfflineQueue, syncOfflineSales } from '@/lib/offline-queue';

export function OfflineBanner() {
  const [online, setOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [queued, setQueued] = useState(() => listOfflineSales().length);
  const [syncing, setSyncing] = useState(false);

  const runSync = async (silent = false) => {
    if (!navigator.onLine || listOfflineSales().length === 0) return;
    setSyncing(true);
    try {
      const res = await syncOfflineSales();
      setQueued(res.remaining);
      if (res.synced > 0) {
        toast.success(`Synced ${res.synced} offline transaction${res.synced === 1 ? '' : 's'} to Supabase`);
      } else if (!silent && res.remaining > 0) {
        toast.warning(`${res.remaining} offline transactions still waiting`);
      }
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    const onOnline = () => {
      setOnline(true);
      void runSync(true);
    };
    const onOffline = () => setOnline(false);
    const unsub = subscribeOfflineQueue(() => setQueued(listOfflineSales().length));
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      unsub();
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  if (online && queued === 0) return null;

  return (
    <div
      className={`fixed bottom-4 left-1/2 z-[120] flex -translate-x-1/2 items-center gap-3 rounded-2xl border px-4 py-2.5 text-xs font-semibold shadow-2xl backdrop-blur-xl ${
        !online
          ? 'border-danger/40 bg-danger/15 text-danger'
          : 'border-warning/40 bg-warning/15 text-fg'
      }`}
    >
      {!online ? <CloudOff className="size-4 shrink-0" /> : <Wifi className="size-4 shrink-0 text-success" />}
      <span>
        {!online
          ? `Offline Mode — POS sales are queued safely (${queued} pending)`
          : `${queued} offline transaction${queued === 1 ? '' : 's'} ready to sync`}
      </span>
      {online && queued > 0 && (
        <button
          type="button"
          disabled={syncing}
          onClick={() => void runSync(false)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-brand-gradient px-2.5 py-1 text-[11px] font-bold text-white disabled:opacity-50"
        >
          <RefreshCw className={`size-3 ${syncing ? 'animate-spin' : ''}`} />
          {syncing ? 'Syncing…' : 'Sync Now'}
        </button>
      )}
    </div>
  );
}
