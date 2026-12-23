// 1-Click Multi-Branch Business Group Provisioning Modal (Super Admin).
// Creates Company + Owner HQ + Chart of Accounts + N Branches + N Branch Managers in one atomic Supabase transaction.
import { useState } from 'react';
import { Building2, GitBranch, Plus, Trash2, Users } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog } from '@super-admin/components/ui/overlays';
import { Button, Field, Input, Select } from '@super-admin/components/ui/primitives';
import { ImageUploadField } from '@/components/shared/ImageUploadField';
import { sombillApi } from '@/lib/sombill-api';

interface BranchRow {
  name: string;
  code: string;
  city: string;
  isWarehouse: boolean;
  managerName: string;
  managerEmail: string;
  managerPhone: string;
}

export function MultiBranchGroupModal({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onCreated: () => void;
}) {
  const [name, setName] = useState('');
  const [industry, setIndustry] = useState('Retail');
  const [city, setCity] = useState('Hargeisa');
  const [plan, setPlan] = useState<'starter' | 'pro' | 'enterprise'>('enterprise');
  const [tin, setTin] = useState('');
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [ownerName, setOwnerName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('+252 63 ');
  const [tempPassword, setTempPassword] = useState('SomBill@2026');
  const [branches, setBranches] = useState<BranchRow[]>([
    { name: 'HQ Flagship Branch', code: 'hq', city: 'Hargeisa', isWarehouse: false, managerName: '', managerEmail: '', managerPhone: '' },
    { name: 'Branch 2 — Downtown', code: 'downtown', city: 'Hargeisa', isWarehouse: false, managerName: '', managerEmail: '', managerPhone: '' },
  ]);
  const [busy, setBusy] = useState(false);

  const addBranch = () => {
    const idx = branches.length + 1;
    setBranches((prev) => [
      ...prev,
      { name: `Branch ${idx}`, code: `br-${idx}`, city, isWarehouse: false, managerName: '', managerEmail: '', managerPhone: '' },
    ]);
  };

  const updateBranch = (idx: number, patch: Partial<BranchRow>) => {
    setBranches((prev) => prev.map((b, i) => (i === idx ? { ...b, ...patch } : b)));
  };

  const removeBranch = (idx: number) => {
    if (branches.length <= 1) return;
    setBranches((prev) => prev.filter((_, i) => i !== idx));
  };

  const submit = async () => {
    if (!name.trim() || !ownerName.trim() || !ownerEmail.trim()) {
      toast.error('Please fill Company Name, Owner Name, and Owner Email.');
      return;
    }
    const invalidBranch = branches.find((b) => !b.name.trim() || !b.managerName.trim() || !b.managerEmail.trim());
    if (invalidBranch) {
      toast.error('Each branch requires a Branch Name, Manager Name, and Manager Email.');
      return;
    }
    setBusy(true);
    try {
      const res = await sombillApi.post<{
        organization: { name: string; slug: string };
        ownerEmail: string;
        branches: Array<{ name: string; managerEmail: string }>;
      }>('/platform/tenants/group', {
        name: name.trim(),
        industry,
        city: city.trim(),
        plan,
        status: 'active',
        logoUrl,
        tin: tin.trim() || null,
        ownerName: ownerName.trim(),
        ownerEmail: ownerEmail.trim(),
        ownerPhone: ownerPhone.trim(),
        tempPassword,
        branches,
      });
      toast.success(`${res.organization.name} Group Provisioned!`, {
        description: `Owner HQ (${res.ownerEmail}) + ${res.branches.length} branches & managers created in Supabase.`,
      });
      onCreated();
      onOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Group provisioning failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      className="max-w-3xl"
      title="1-Click Multi-Branch Business Group"
      description="Provision an isolated Company + Group Owner HQ + multiple Branches & dedicated Branch Managers in one atomic transaction."
      icon={<GitBranch />}
      footer={
        <>
          <Button onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button variant="primary" disabled={busy} onClick={() => void submit()}>
            <Building2 />
            {busy ? 'Provisioning Group…' : `Provision Group (${branches.length} Branches)`}
          </Button>
        </>
      }
    >
      <div className="max-h-[68vh] space-y-5 overflow-y-auto pr-1">
        <ImageUploadField
          label="Company White-Label Logo (Optional)"
          value={logoUrl}
          onChange={setLogoUrl}
          helper="Appears on invoices, PDF/Excel reports, 80mm receipts, and sidebar"
        />

        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Company / Group Name"><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Al-Noor Retail Group" /></Field>
          <Field label="TIN / Tax ID (Optional)"><Input value={tin} onChange={(e) => setTin(e.target.value)} placeholder="SL-TIN-2026-0091" className="mono" /></Field>
          <Field label="HQ City"><Input value={city} onChange={(e) => setCity(e.target.value)} /></Field>
          <Field label="Plan">
            <Select value={plan} onChange={(e) => setPlan(e.target.value as 'starter' | 'pro' | 'enterprise')}>
              <option value="enterprise">Enterprise ($199/mo)</option>
              <option value="pro">Business Pro ($79/mo)</option>
              <option value="starter">Starter ($29/mo)</option>
            </Select>
          </Field>
          <Field label="Industry"><Input value={industry} onChange={(e) => setIndustry(e.target.value)} /></Field>
          <Field label="Temporary Password (All Accounts)"><Input value={tempPassword} onChange={(e) => setTempPassword(e.target.value)} className="mono" /></Field>
        </div>

        <div className="rounded-2xl border border-line bg-surface-3/50 p-4">
          <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent">
            <Users className="size-4" /> Group Owner HQ Account
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <Field label="Owner Name"><Input value={ownerName} onChange={(e) => setOwnerName(e.target.value)} placeholder="Mohamed Hassan" /></Field>
            <Field label="Owner Email"><Input type="email" value={ownerEmail} onChange={(e) => setOwnerEmail(e.target.value)} placeholder="owner@alnoor.so" /></Field>
            <Field label="Owner Phone"><Input value={ownerPhone} onChange={(e) => setOwnerPhone(e.target.value)} className="mono" /></Field>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-xs font-bold uppercase tracking-wider text-muted">
              Branches & Dedicated Branch Managers ({branches.length})
            </div>
            <Button size="sm" onClick={addBranch}><Plus />Add Branch</Button>
          </div>

          {branches.map((br, idx) => (
            <div key={idx} className="rounded-2xl border border-line bg-surface-3/40 p-3.5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-bold text-fg">Branch #{idx + 1}</span>
                {branches.length > 1 && (
                  <button type="button" onClick={() => removeBranch(idx)} className="cursor-pointer text-danger hover:opacity-80">
                    <Trash2 className="size-4" />
                  </button>
                )}
              </div>
              <div className="grid gap-2.5 md:grid-cols-3">
                <Input placeholder="Branch Name" value={br.name} onChange={(e) => updateBranch(idx, { name: e.target.value })} />
                <Input placeholder="Code (e.g. br-2)" value={br.code} onChange={(e) => updateBranch(idx, { code: e.target.value })} className="mono" />
                <Input placeholder="City" value={br.city} onChange={(e) => updateBranch(idx, { city: e.target.value })} />
                <Input placeholder="Manager Name" value={br.managerName} onChange={(e) => updateBranch(idx, { managerName: e.target.value })} />
                <Input type="email" placeholder="Manager Email" value={br.managerEmail} onChange={(e) => updateBranch(idx, { managerEmail: e.target.value })} />
                <Input placeholder="Manager Phone" value={br.managerPhone} onChange={(e) => updateBranch(idx, { managerPhone: e.target.value })} className="mono" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Dialog>
  );
}
