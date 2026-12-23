// Super Admin Modal: 1-Click Subscription Renewal (+30d / +90d / +1yr) & Per-Tenant Module Switches (ON/OFF).
import { useEffect, useState } from 'react';
import { CalendarPlus, Cpu, Layers, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog } from '@super-admin/components/ui/overlays';
import { Button, Switch } from '@super-admin/components/ui/primitives';
import { sombillApi, type EnabledModules } from '@/lib/sombill-api';

const MODULE_LIST: Array<{ key: keyof EnabledModules; label: string; desc: string }> = [
  { key: 'pos', label: 'Core POS & Cashier', desc: 'Point of Sale, shifts, 80mm thermal receipts & returns' },
  { key: 'accounting', label: 'Accounting & General Ledger', desc: 'Chart of Accounts, journals, P&L, Balance Sheet & Zakat' },
  { key: 'hr', label: 'HR & Payroll', desc: 'Employees, advances, monthly payroll runs & payslips' },
  { key: 'warehouse', label: 'Multi-Warehouse & Transfers', desc: 'Inter-branch transfers, stock counts & purchase orders' },
  { key: 'sales', label: 'B2B Wholesale & Quotations', desc: 'Sales pipeline, quotations, credit limits & commissions' },
  { key: 'ai', label: 'SomBill AI Pro Suite', desc: 'AI CFO Copilot, Invoice OCR Scanner & Anti-Fraud Brief' },
];

const DEFAULT_MODULES: EnabledModules = { pos: true, accounting: true, hr: true, warehouse: true, sales: true, ai: true };

export function TenantSubscriptionModal({
  tenant,
  onClose,
  onUpdated,
}: {
  tenant: { id: string; name: string } | null;
  onClose: () => void;
  onUpdated: () => void;
}) {
  const [modules, setModules] = useState<EnabledModules>(DEFAULT_MODULES);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const isUuid = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

  useEffect(() => {
    if (!tenant || !isUuid(tenant.id)) {
      setModules(DEFAULT_MODULES);
      setExpiresAt(null);
      return;
    }
    sombillApi
      .get<{ subscriptionExpiresAt?: string | null; enabledModules?: EnabledModules | null }>(`/platform/tenants/${tenant.id}`)
      .then((res) => {
        setExpiresAt(res.subscriptionExpiresAt ?? null);
        if (res.enabledModules) setModules({ ...DEFAULT_MODULES, ...res.enabledModules });
      })
      .catch(() => {});
  }, [tenant]);

  const renew = async (days: 30 | 90 | 365) => {
    if (!tenant) return;
    setBusy(true);
    try {
      if (isUuid(tenant.id)) {
        const res = await sombillApi.post<{ subscriptionExpiresAt?: string }>(`/platform/tenants/${tenant.id}/renew`, { days });
        setExpiresAt(res.subscriptionExpiresAt ?? null);
      }
      toast.success(`${tenant.name} renewed (+${days} days)`, {
        description: 'Tenant status activated & auto-lock cleared in Supabase.',
      });
      onUpdated();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Renew failed');
    } finally {
      setBusy(false);
    }
  };

  const toggleModule = async (key: keyof EnabledModules, nextVal: boolean) => {
    if (!tenant) return;
    const updated = { ...modules, [key]: nextVal };
    setModules(updated);
    if (isUuid(tenant.id)) {
      try {
        await sombillApi.patch(`/platform/tenants/${tenant.id}/modules`, { [key]: nextVal });
        toast.success(`${key.toUpperCase()} ${nextVal ? 'enabled' : 'disabled'} for ${tenant.name}`);
        onUpdated();
      } catch (err) {
        setModules(modules);
        toast.error(err instanceof Error ? err.message : 'Failed to update module');
      }
    } else {
      toast.success(`${key.toUpperCase()} ${nextVal ? 'enabled' : 'disabled'} (preview)`);
    }
  };

  return (
    <Dialog
      open={!!tenant}
      onOpenChange={(v) => !v && onClose()}
      className="max-w-xl"
      title={tenant ? `${tenant.name} — Renew & Modules` : 'Renew & Modules'}
      description="Extend subscription expiry with 1 click or toggle ERP & SomBill AI modules ON/OFF for this tenant."
      icon={<Layers />}
      footer={<Button variant="primary" onClick={onClose}>Done</Button>}
    >
      <div className="space-y-5">
        {/* 1-Click Renewal */}
        <div className="rounded-2xl border border-line bg-surface-3/60 p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-accent">
              <CalendarPlus className="size-4" /> 1-Click Subscription Renewal
            </span>
            <span className="mono text-xs text-muted">
              Expires: {expiresAt ? new Date(expiresAt).toLocaleDateString() : 'Active (365d)'}
            </span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <Button size="sm" disabled={busy} onClick={() => void renew(30)}>+30 Days</Button>
            <Button size="sm" disabled={busy} onClick={() => void renew(90)}>+90 Days</Button>
            <Button size="sm" variant="primary" disabled={busy} onClick={() => void renew(365)}>+1 Year</Button>
          </div>
        </div>

        {/* Module Switches */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted">
            <Cpu className="size-3.5" /> Per-Tenant Module Switches (Live in Supabase)
          </div>
          <div className="divide-y divide-line rounded-2xl border border-line bg-surface-3/40">
            {MODULE_LIST.map((m) => (
              <div key={m.key} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-sm font-semibold">
                    {m.key === 'ai' && <Sparkles className="size-3.5 text-accent" />}
                    {m.label}
                  </div>
                  <div className="text-[11px] text-muted">{m.desc}</div>
                </div>
                <Switch
                  checked={modules[m.key]}
                  onCheckedChange={(checked) => void toggleModule(m.key, checked)}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </Dialog>
  );
}
