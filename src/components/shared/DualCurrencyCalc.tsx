// Compact Live Dual-Currency Calculator (USD <-> SLSH & SOS) for Somaliland / Somalia POS & ERP.
import { useState } from 'react';
import { ArrowRightLeft, Coins, X } from 'lucide-react';
import { useSession } from '@/stores/session';

export function DualCurrencyCalc() {
  const org = useSession((s) => s.organization);
  const [open, setOpen] = useState(false);
  const [usd, setUsd] = useState('10');
  const [slshRate, setSlshRate] = useState(8600);
  const [sosRate, setSosRate] = useState(Number(org?.fxRate) || 25700);

  const amount = Math.max(0, Number(usd) || 0);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title="USD / SLSH / SOS Live Calculator"
        className="flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-surface-3 px-2.5 text-xs font-bold text-fg-2 hover:border-line-strong hover:text-fg shadow-[0_2px_0_var(--slab-edge-2)]"
      >
        <Coins className="size-4 text-accent" />
        <span className="hidden xl:inline mono">USD/SLSH</span>
      </button>

      {open && (
        <div className="slab absolute right-0 top-12 z-50 w-72 !rounded-2xl p-4 shadow-2xl">
          <div className="mb-3 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-fg">
              <ArrowRightLeft className="size-3.5 text-accent" />
              USD ↔ SLSH / SOS
            </span>
            <button type="button" onClick={() => setOpen(false)} className="cursor-pointer text-muted hover:text-fg">
              <X className="size-4" />
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-muted">Amount (USD)</label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={usd}
                onChange={(e) => setUsd(e.target.value)}
                className="mono h-9 w-full rounded-xl border border-line bg-surface-3 px-3 text-sm font-bold text-fg outline-none focus:border-accent"
              />
            </div>

            <div className="rounded-xl border border-line bg-surface-3/70 p-2.5">
              <div className="flex items-center justify-between text-[11px] text-muted">
                <span>SLSH (Somaliland)</span>
                <input
                  type="number"
                  value={slshRate}
                  onChange={(e) => setSlshRate(Number(e.target.value) || 8600)}
                  className="mono w-16 rounded border border-line bg-surface-2 px-1.5 py-0.5 text-right text-[10px] font-bold text-fg"
                />
              </div>
              <div className="mono mt-1 text-lg font-black text-accent">
                {Math.round(amount * slshRate).toLocaleString('en-US')} SLSH
              </div>
            </div>

            <div className="rounded-xl border border-line bg-surface-3/70 p-2.5">
              <div className="flex items-center justify-between text-[11px] text-muted">
                <span>SOS (Somali Shilling)</span>
                <input
                  type="number"
                  value={sosRate}
                  onChange={(e) => setSosRate(Number(e.target.value) || 25700)}
                  className="mono w-16 rounded border border-line bg-surface-2 px-1.5 py-0.5 text-right text-[10px] font-bold text-fg"
                />
              </div>
              <div className="mono mt-1 text-lg font-black text-fg">
                {Math.round(amount * sosRate).toLocaleString('en-US')} SOS
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
