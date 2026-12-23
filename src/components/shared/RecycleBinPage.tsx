// Shared Enterprise Recycle Bin Page — Soft-Delete Archive, 1-Click Restore, Bulk Restore, Permanent Purge & Export.
// Connected live to Supabase PostgreSQL via /api/v1/recycle-bin.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import {
  CheckSquare,
  Clock,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  Square,
  Trash2,
} from 'lucide-react';
import { recycleBinApi, type RecycleBinRecord } from '@/lib/sombill-api';
import { UniversalExportMenu } from '@/components/shared/ExportMenu';

interface RecycleBinPageProps {
  dashboardLabel: string;
}

const ENTITY_FILTERS = ['all', 'product', 'customer', 'supplier', 'invoice', 'expense', 'employee'] as const;

export function RecycleBinPage({ dashboardLabel }: RecycleBinPageProps) {
  const [items, setItems] = useState<RecycleBinRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [entityType, setEntityType] = useState<string>('all');
  const [selected, setSelected] = useState<string[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await recycleBinApi.list();
      setItems(res.items ?? []);
    } catch {
      toast.error('Failed to load Recycle Bin items');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (entityType !== 'all' && item.entityType !== entityType) return false;
      if (!q) return true;
      return (
        item.label.toLowerCase().includes(q) ||
        (item.subtitle ?? '').toLowerCase().includes(q) ||
        item.module.toLowerCase().includes(q) ||
        (item.deletedByName ?? '').toLowerCase().includes(q)
      );
    });
  }, [items, entityType, query]);

  const toggleSelect = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleAll = () => {
    if (selected.length === filtered.length && filtered.length > 0) {
      setSelected([]);
    } else {
      setSelected(filtered.map((x) => x.id));
    }
  };

  const handleRestore = async (item: RecycleBinRecord) => {
    setBusyId(item.id);
    try {
      await recycleBinApi.restore(item.id);
      setItems((prev) => prev.filter((x) => x.id !== item.id));
      setSelected((prev) => prev.filter((x) => x !== item.id));
      toast.success(`Restored "${item.label}"`, { description: `${item.entityType} returned to ${item.module}` });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Restore failed');
    } finally {
      setBusyId(null);
    }
  };

  const handleBulkRestore = async () => {
    if (selected.length === 0) return;
    setBulkBusy(true);
    try {
      const res = await recycleBinApi.bulkRestore(selected);
      setItems((prev) => prev.filter((x) => !selected.includes(x.id)));
      setSelected([]);
      toast.success(`Restored ${res.restored} items from Recycle Bin`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Bulk restore failed');
    } finally {
      setBulkBusy(false);
    }
  };

  const handlePurge = async (item: RecycleBinRecord) => {
    if (!window.confirm(`Permanently delete "${item.label}"? This cannot be undone.`)) return;
    setBusyId(item.id);
    try {
      await recycleBinApi.purge(item.id);
      setItems((prev) => prev.filter((x) => x.id !== item.id));
      setSelected((prev) => prev.filter((x) => x !== item.id));
      toast.success(`Permanently purged "${item.label}"`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Purge failed');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="slab beam flex flex-wrap items-center justify-between gap-4 !rounded-[26px] p-5">
        <div className="flex items-center gap-3.5">
          <div className="cube c-danger size-12 [&_svg]:size-5">
            <Trash2 />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[.16em] text-muted">
              {dashboardLabel} · Governance
            </div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight">Recycle Bin</h1>
            <p className="text-xs text-muted">
              Soft-deleted records protected by Audit Trail. Restore 1-click or bulk anytime.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <UniversalExportMenu
            filename="sombill-recycle-bin"
            title="Recycle Bin Audit Report"
            subtitle={`${dashboardLabel} · Soft-Deleted Records`}
            getRows={() =>
              filtered.map((x) => ({
                Label: x.label,
                Type: x.entityType,
                Module: x.module,
                DeletedBy: x.deletedByName || 'System',
                DeletedAt: new Date(x.deletedAt).toLocaleString(),
              }))
            }
          />
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-surface-3 px-3 text-xs font-bold text-fg-2 hover:border-line-strong hover:text-fg"
          >
            <RefreshCw className={`size-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          {selected.length > 0 && (
            <button
              type="button"
              disabled={bulkBusy}
              onClick={() => void handleBulkRestore()}
              className="btn-3d inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold disabled:opacity-60"
            >
              <RotateCcw className="size-3.5" />
              {bulkBusy ? 'Restoring…' : `Restore Selected (${selected.length})`}
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="slab flex flex-wrap items-center justify-between gap-3 !rounded-2xl p-4">
        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search deleted items, module, or user…"
            className="h-9 w-full rounded-xl border border-line bg-surface-3 pl-9 pr-3 text-xs text-fg outline-none focus:border-accent"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {ENTITY_FILTERS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setEntityType(t)}
              className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-bold capitalize transition ${
                entityType === t
                  ? 'bg-brand-gradient text-white shadow-[0_2px_0_#7f0005]'
                  : 'border border-line bg-surface-3 text-muted hover:text-fg'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="slab overflow-hidden !rounded-2xl !p-0">
        {loading ? (
          <div className="grid place-items-center py-16">
            <div className="size-10 animate-spin rounded-2xl border-4 border-accent/30 border-t-accent" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
            <div className="cube c-success size-12 [&_svg]:size-5">
              <ShieldAlert />
            </div>
            <h3 className="mt-2 font-display text-lg font-bold">Recycle Bin is clean</h3>
            <p className="max-w-md text-xs text-muted">
              Deleted products, customers, invoices, expenses, and staff records appear here automatically so nothing is lost permanently by mistake.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-separate border-spacing-0 text-sm">
              <thead>
                <tr className="border-b border-line bg-surface-3/60 text-left text-[11px] font-bold uppercase tracking-wider text-muted">
                  <th className="w-10 px-4 py-3">
                    <button type="button" onClick={toggleAll} className="cursor-pointer text-muted hover:text-fg">
                      {selected.length === filtered.length && filtered.length > 0 ? (
                        <CheckSquare className="size-4 text-accent" />
                      ) : (
                        <Square className="size-4" />
                      )}
                    </button>
                  </th>
                  <th className="px-4 py-3">Item</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Module</th>
                  <th className="px-4 py-3">Deleted By</th>
                  <th className="px-4 py-3">Deleted At</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => {
                  const checked = selected.includes(item.id);
                  const busy = busyId === item.id;
                  return (
                    <motion.tr
                      key={item.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="border-b border-line/70 hover:bg-surface-3/40"
                    >
                      <td className="px-4 py-3">
                        <button type="button" onClick={() => toggleSelect(item.id)} className="cursor-pointer text-muted hover:text-fg">
                          {checked ? <CheckSquare className="size-4 text-accent" /> : <Square className="size-4" />}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-fg">{item.label}</div>
                        {item.subtitle && <div className="text-[11px] text-muted">{item.subtitle}</div>}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-lg border border-line bg-surface-3 px-2 py-0.5 text-[11px] font-bold uppercase text-fg-2">
                          {item.entityType}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-fg-2">{item.module}</td>
                      <td className="px-4 py-3 text-xs text-muted">{item.deletedByName || 'System'}</td>
                      <td className="px-4 py-3">
                        <span className="mono inline-flex items-center gap-1 text-xs text-muted">
                          <Clock className="size-3" />
                          {new Date(item.deletedAt).toLocaleString()}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleRestore(item)}
                            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-success/15 px-2.5 text-xs font-bold text-success hover:bg-success/25 disabled:opacity-50"
                          >
                            <RotateCcw className="size-3.5" />
                            Restore
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handlePurge(item)}
                            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-danger/12 px-2.5 text-xs font-bold text-danger hover:bg-danger/25 disabled:opacity-50"
                          >
                            <Trash2 className="size-3.5" />
                            Purge
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default RecycleBinPage;
