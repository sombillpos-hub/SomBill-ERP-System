import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Switch as SwitchPrimitive, Tabs as TabsPrimitive, Tooltip as TooltipPrimitive, Popover as PopoverPrimitive } from 'radix-ui'
import { motion } from 'framer-motion'
import { cn, initials } from '@billing/lib/utils'
import { useUI } from '@billing/store/ui'

const SO_STATUS: Record<string, string> = {
  active: 'Firfircoon', open: 'Furan', closed: 'Xiran', draft: 'Qabyo', archived: 'Kaydsan', pending: 'Sugaya', approved: 'La ansixiyay', rejected: 'La diiday',
  completed: 'Dhammaystiran', partial: 'Qayb', returned: 'La celiyay', return_pending: 'Celin sugaysa', exchanged: 'La beddelay', paid: 'La bixiyay', overdue: 'Dib u dhacay',
  failed: 'Fashilmay', sent: 'La diray', viewed: 'La eegay', accepted: 'La aqbalay', converted: 'Iib noqday', expired: 'Dhacay', ordered: 'La dalbaday',
  in_transit: 'Jidka ku jira', received: 'La helay', cancelled: 'La joojiyay', requested: 'La codsaday', queued: 'Safka', delivered: 'Gaaray', read: 'La akhriyay',
  on_leave: 'Fasax', pending_approval: 'Ansixin sugaya', confirmed: 'La xaqiijiyay', picking: 'La diyaarinayaa', dispatched: 'La diray', unpaid: 'Aan la bixin', replied: 'Ka jawaabay', scheduled: 'Jadwalaysan', running: 'Socda', done: 'Dhammaaday', disabled: 'La xiray', info: 'Xog', warning: 'Digniin', critical: 'Halis', posted: 'La dhajiyay', reversed: 'La celiyay', flagged: 'Calaamadsan', verified: 'La hubiyay', unverified: 'Aan la hubin', missing: 'Maqan', matched: 'La waafajiyay', trialing: 'Tijaabo', past_due: 'Lacag dib u dhacday', suspended: 'La hakiyay', canceled: 'La joojiyay', refunded: 'Lacag celin', void: 'La buriyay', unassigned: 'Aan la qoondeyn', expiring: 'Dhacaya', recovered: 'La soo celiyay', online: 'Khadka ku jira', offline: 'Khadka ka maqan', suggested: 'La soo jeediyay', unmatched: 'Aan la waafajin', locked: 'Xiran',
}

/* ───────── Button ───────── */
const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all disabled:pointer-events-none disabled:opacity-50 outline-none focus-visible:ring-2 focus-visible:ring-accent/60 [&_svg]:size-4 [&_svg]:shrink-0 cursor-pointer select-none',
  {
    variants: {
      variant: {
        primary: 'btn-3d',
        secondary: 'bg-surface-3 text-fg border border-line hover:border-line-strong hover:bg-surface-2 shadow-[0_1px_0_var(--slab-edge),0_2px_0_var(--slab-edge-2)] active:translate-y-px',
        ghost: 'text-fg-2 hover:text-fg hover:bg-surface-3',
        outline: 'border border-line-strong text-fg hover:bg-surface-3',
        danger: 'bg-danger/12 text-danger border border-danger/30 hover:bg-danger/20',
        success: 'bg-success/12 text-success border border-success/30 hover:bg-success/20',
      },
      size: {
        sm: 'h-8 px-3 text-xs rounded-lg',
        md: 'h-10 px-4',
        lg: 'h-12 px-6 text-base rounded-2xl',
        icon: 'size-10',
        'icon-sm': 'size-8 rounded-lg',
      },
    },
    defaultVariants: { variant: 'secondary', size: 'md' },
  },
)

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {}
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, ...props }, ref) => (
  <button ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
))
Button.displayName = 'Button'

/* ───────── Badge ───────── */
const badgeVariants = cva('inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide border whitespace-nowrap', {
  variants: {
    tone: {
      brand: 'bg-brand/12 text-brand-4 border-brand/25 dark:text-accent',
      success: 'bg-success/12 text-success border-success/25',
      warning: 'bg-warning/12 text-warning border-warning/25',
      danger: 'bg-danger/12 text-danger border-danger/25',
      info: 'bg-info/12 text-info border-info/25',
      violet: 'bg-violet/12 text-violet border-violet/25',
      neutral: 'bg-surface-3 text-fg-2 border-line',
    },
  },
  defaultVariants: { tone: 'neutral' },
})
export function Badge({ className, tone, dot, children, ...p }: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants> & { dot?: boolean }) {
  return (
    <span className={cn(badgeVariants({ tone }), className)} {...p}>
      {dot && <span className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  )
}

/* ───────── Inputs ───────── */
export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { icon?: React.ReactNode }>(
  ({ className, icon, ...props }, ref) => (
    <div className={cn('relative flex items-center', className)}>
      {icon && <span className="pointer-events-none absolute left-3 text-muted [&_svg]:size-4">{icon}</span>}
      <input
        ref={ref}
        className={cn(
          'h-10 w-full rounded-xl border border-line bg-surface-3 px-3 text-sm text-fg placeholder:text-muted outline-none transition',
          'focus:border-accent/60 focus:ring-4 focus:ring-accent/10 shadow-[inset_0_2px_4px_rgba(0,0,0,.12)]',
          icon && 'pl-9',
        )}
        {...props}
      />
    </div>
  ),
)
Input.displayName = 'Input'

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn('min-h-24 w-full rounded-xl border border-line bg-surface-3 p-3 text-sm text-fg placeholder:text-muted outline-none focus:border-accent/60 focus:ring-4 focus:ring-accent/10', className)}
    {...props}
  />
))
Textarea.displayName = 'Textarea'

export function Label({ className, ...p }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn('mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted', className)} {...p} />
}

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <Label>{label}</Label>
      {children}
      {error ? <p className="mt-1 text-xs text-danger">{error}</p> : hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  )
}

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(({ className, children, ...p }, ref) => (
  <select
    ref={ref}
    className={cn('h-10 w-full appearance-none rounded-xl border border-line bg-surface-3 bg-[length:14px] bg-[right_12px_center] bg-no-repeat px-3 pr-9 text-sm text-fg outline-none focus:border-accent/60', className)}
    style={{ backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23FC8321' stroke-width='2.5'><path d='m6 9 6 6 6-6'/></svg>\")" }}
    {...p}
  >
    {children}
  </select>
))
Select.displayName = 'Select'

/* ───────── Switch ───────── */
export function Switch({ className, ...p }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      className={cn(
        'peer relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border border-line transition-colors',
        'bg-surface-3 data-[state=checked]:border-transparent data-[state=checked]:bg-[image:var(--sb-gradient)] shadow-[inset_0_2px_4px_rgba(0,0,0,.25)]',
        className,
      )}
      {...p}
    >
      <SwitchPrimitive.Thumb className="pointer-events-none block size-5 translate-x-0.5 rounded-full bg-white shadow-[0_2px_0_rgba(0,0,0,.2),0_4px_8px_rgba(0,0,0,.3)] transition-transform data-[state=checked]:translate-x-[22px]" />
    </SwitchPrimitive.Root>
  )
}

/* ───────── Tabs (morphing pill) ───────── */
export function PillTabs<T extends string>({ value, onChange, items, id, className, size = 'md' }: {
  value: T; onChange: (v: T) => void; items: { value: T; label: React.ReactNode; icon?: React.ReactNode; count?: number }[]; id: string; className?: string; size?: 'sm' | 'md'
}) {
  return (
    <div className={cn('inline-flex items-center gap-1 rounded-2xl border border-line bg-surface-3 p-1 shadow-[inset_0_2px_6px_rgba(0,0,0,.18)]', className)}>
      {items.map((it) => {
        const active = it.value === value
        return (
          <button
            key={it.value}
            onClick={() => onChange(it.value)}
            className={cn(
              'relative z-0 inline-flex items-center gap-2 rounded-xl font-semibold transition-colors cursor-pointer [&_svg]:size-4',
              size === 'sm' ? 'h-7 px-3 text-xs' : 'h-9 px-4 text-sm',
              active ? 'text-white' : 'text-muted hover:text-fg',
            )}
          >
            {active && (
              <motion.span
                layoutId={`pill-${id}`}
                className="absolute inset-0 -z-10 rounded-xl bg-brand-gradient shadow-[inset_0_1px_0_rgba(255,255,255,.3),0_2px_0_#7f0005,0_8px_18px_-6px_rgba(188,0,7,.7)]"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              />
            )}
            {it.icon}
            {it.label}
            {it.count !== undefined && (
              <span className={cn('rounded-md px-1.5 text-[10px] mono', active ? 'bg-white/20' : 'bg-surface-2 text-fg-2')}>{it.count}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}

export const Tabs = TabsPrimitive.Root
export function TabsList({ className, ...p }: React.ComponentProps<typeof TabsPrimitive.List>) {
  return <TabsPrimitive.List className={cn('inline-flex flex-wrap gap-1 rounded-2xl border border-line bg-surface-3 p-1', className)} {...p} />
}
export function TabsTrigger({ className, ...p }: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        'inline-flex h-9 items-center gap-2 rounded-xl px-4 text-sm font-semibold text-muted transition cursor-pointer [&_svg]:size-4',
        'hover:text-fg data-[state=active]:bg-brand-gradient data-[state=active]:text-white data-[state=active]:shadow-[inset_0_1px_0_rgba(255,255,255,.3),0_2px_0_#7f0005]',
        className,
      )}
      {...p}
    />
  )
}
export const TabsContent = TabsPrimitive.Content

/* ───────── Progress / meters ───────── */
export function Meter({ value, max = 100, className, tone = 'brand', height = 8 }: { value: number; max?: number; className?: string; tone?: 'brand' | 'success' | 'warning' | 'danger' | 'info'; height?: number }) {
  const pct = Math.min(100, (value / max) * 100)
  const bg = {
    brand: 'var(--sb-gradient)',
    success: 'linear-gradient(90deg,#0B7A55,#22D39A)',
    warning: 'linear-gradient(90deg,#C27803,#FFB547)',
    danger: 'linear-gradient(90deg,#B5163A,#FF4D6A)',
    info: 'linear-gradient(90deg,#2350B8,#5B9BFF)',
  }[tone]
  return (
    <div className={cn('relative w-full overflow-hidden rounded-full bg-surface-3 shadow-[inset_0_1px_3px_rgba(0,0,0,.3)]', className)} style={{ height }}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        className="h-full rounded-full shadow-[inset_0_1px_0_rgba(255,255,255,.35)]"
        style={{ background: bg }}
      />
    </div>
  )
}

/* ───────── Avatar ───────── */
export function Avatar({ name, hue = 12, size = 36, className, ring }: { name: string; hue?: number; size?: number; className?: string; ring?: boolean }) {
  return (
    <div
      className={cn('relative grid shrink-0 place-items-center rounded-xl font-display font-bold text-white', ring && 'ring-2 ring-accent/60 ring-offset-2 ring-offset-bg', className)}
      style={{
        width: size, height: size, fontSize: size * 0.36,
        background: `linear-gradient(145deg, hsl(${hue + 22} 95% 58%), hsl(${hue} 92% 42%) 55%, hsl(${(hue + 350) % 360} 100% 30%))`,
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,.35), 0 2px 0 rgba(0,0,0,.25), 0 6px 14px -4px rgba(188,0,7,.5)',
      }}
    >
      {initials(name)}
    </div>
  )
}

export function Kbd({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <kbd className={cn('mono inline-flex h-5 min-w-5 items-center justify-center rounded-md border border-line-strong bg-surface-2 px-1.5 text-[10px] font-semibold text-fg-2 shadow-[0_2px_0_var(--slab-edge-2)]', className)}>
      {children}
    </kbd>
  )
}

export function Separator({ className }: { className?: string }) {
  return <div className={cn('h-px w-full bg-gradient-to-r from-transparent via-line-strong to-transparent', className)} />
}

/* ───────── Tooltip / Popover ───────── */
export function Tip({ content, children, side = 'top' }: { content: React.ReactNode; children: React.ReactNode; side?: 'top' | 'right' | 'bottom' | 'left' }) {
  return (
    <TooltipPrimitive.Provider delayDuration={150}>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content side={side} sideOffset={8} className="z-[80] rounded-lg border border-line-strong bg-surface-2 px-2.5 py-1.5 text-xs font-medium text-fg shadow-xl animate-in fade-in-0 zoom-in-95">
            {content}
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  )
}

export const Popover = PopoverPrimitive.Root
export const PopoverTrigger = PopoverPrimitive.Trigger
export function PopoverContent({ className, align = 'end', ...p }: React.ComponentProps<typeof PopoverPrimitive.Content>) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        align={align}
        sideOffset={10}
        className={cn('slab z-[70] p-2 outline-none animate-in fade-in-0 zoom-in-95 slide-in-from-top-2 !bg-surface-2', className)}
        {...p}
      />
    </PopoverPrimitive.Portal>
  )
}

/* ───────── Status helpers ───────── */
export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { tone: 'success' | 'warning' | 'danger' | 'info' | 'violet' | 'neutral' | 'brand'; label: string }> = {
    active: { tone: 'success', label: 'Active' },
    open: { tone: 'success', label: 'Open' },
    closed: { tone: 'neutral', label: 'Closed' },
    draft: { tone: 'neutral', label: 'Draft' },
    archived: { tone: 'neutral', label: 'Archived' },
    pending: { tone: 'warning', label: 'Pending' },
    approved: { tone: 'info', label: 'Approved' },
    rejected: { tone: 'danger', label: 'Rejected' },
    completed: { tone: 'success', label: 'Completed' },
    partial: { tone: 'warning', label: 'Partial' },
    returned: { tone: 'danger', label: 'Returned' },
    return_pending: { tone: 'violet', label: 'Return pending' },
    exchanged: { tone: 'info', label: 'Exchanged' },
    paid: { tone: 'success', label: 'Paid' },
    overdue: { tone: 'danger', label: 'Overdue' },
    failed: { tone: 'danger', label: 'Failed' },
    sent: { tone: 'info', label: 'Sent' },
    viewed: { tone: 'violet', label: 'Viewed' },
    accepted: { tone: 'success', label: 'Accepted' },
    converted: { tone: 'brand', label: 'Converted' },
    expired: { tone: 'neutral', label: 'Expired' },
    ordered: { tone: 'info', label: 'Ordered' },
    in_transit: { tone: 'violet', label: 'In transit' },
    received: { tone: 'success', label: 'Received' },
    cancelled: { tone: 'neutral', label: 'Cancelled' },
    requested: { tone: 'warning', label: 'Requested' },
    queued: { tone: 'neutral', label: 'Queued' },
    delivered: { tone: 'info', label: 'Delivered' },
    read: { tone: 'success', label: 'Read' },
    on_leave: { tone: 'warning', label: 'On leave' },
    disabled: { tone: 'danger', label: 'Disabled' },
    info: { tone: 'info', label: 'Info' },
    warning: { tone: 'warning', label: 'Warning' },
    critical: { tone: 'danger', label: 'Critical' },
    pending_approval: { tone: 'warning', label: 'Awaiting approval' },
    confirmed: { tone: 'info', label: 'Confirmed' },
    picking: { tone: 'violet', label: 'Picking' },
    dispatched: { tone: 'brand', label: 'Dispatched' },
    unpaid: { tone: 'danger', label: 'Unpaid' },
    replied: { tone: 'brand', label: 'Replied' },
    scheduled: { tone: 'violet', label: 'Scheduled' },
    running: { tone: 'warning', label: 'Running' },
    done: { tone: 'success', label: 'Done' },
    posted: { tone: 'success', label: 'Posted' },
    reversed: { tone: 'neutral', label: 'Reversed' },
    flagged: { tone: 'danger', label: 'Flagged' },
    verified: { tone: 'success', label: 'Verified' },
    unverified: { tone: 'warning', label: 'Unverified' },
    missing: { tone: 'danger', label: 'Missing' },
    matched: { tone: 'success', label: 'Matched' },
    suggested: { tone: 'violet', label: 'Suggested' },
    unmatched: { tone: 'warning', label: 'Unmatched' },
    locked: { tone: 'neutral', label: 'Locked' },
    trialing: { tone: 'info', label: 'Trialing' },
    past_due: { tone: 'warning', label: 'Past due' },
    suspended: { tone: 'danger', label: 'Suspended' },
    canceled: { tone: 'neutral', label: 'Canceled' },
    refunded: { tone: 'violet', label: 'Refunded' },
    void: { tone: 'neutral', label: 'Void' },
    unassigned: { tone: 'warning', label: 'Unassigned' },
    expiring: { tone: 'warning', label: 'Expiring' },
    recovered: { tone: 'success', label: 'Recovered' },
  }
  const lang = useUI((s) => s.lang)
  const m = map[status] ?? { tone: 'neutral' as const, label: status }
  return <Badge tone={m.tone} dot>{lang === 'so' ? SO_STATUS[status] ?? m.label : m.label}</Badge>
}
