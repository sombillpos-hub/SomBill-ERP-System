import * as React from 'react'
import { Dialog as DialogPrimitive, DropdownMenu as DM } from 'radix-ui'
import { Drawer as Vaul } from 'vaul'
import { X } from 'lucide-react'
import { cn } from '@super-admin/lib/utils'

/* ───────── Dialog ───────── */
export function Dialog({ open, onOpenChange, title, description, children, footer, className, icon }: {
  open: boolean; onOpenChange: (v: boolean) => void; title: React.ReactNode; description?: React.ReactNode; children?: React.ReactNode; footer?: React.ReactNode; className?: string; icon?: React.ReactNode
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
        <DialogPrimitive.Content
          className={cn(
            'slab !bg-surface-2 !fixed left-1/2 top-1/2 z-[61] max-h-[92vh] overflow-y-auto w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 p-6 outline-none',
            'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-90 data-[state=open]:slide-in-from-bottom-4',
            className,
          )}
          style={{ perspective: 1000 }}
        >
          <div className="pointer-events-none absolute inset-x-10 -top-px h-px bg-gradient-to-r from-transparent via-accent to-transparent" />
          <div className="flex items-start gap-4">
            {icon && <div className="cube size-11 shrink-0">{icon}</div>}
            <div className="min-w-0 flex-1">
              <DialogPrimitive.Title className="font-display text-xl font-bold">{title}</DialogPrimitive.Title>
              {description ? (
                <DialogPrimitive.Description className="mt-1 text-sm text-muted">{description}</DialogPrimitive.Description>
              ) : (
                <DialogPrimitive.Description className="sr-only">dialog</DialogPrimitive.Description>
              )}
            </div>
            <DialogPrimitive.Close className="rounded-lg p-1.5 text-muted hover:bg-surface-3 hover:text-fg cursor-pointer">
              <X className="size-4" />
            </DialogPrimitive.Close>
          </div>
          {children && <div className="mt-5">{children}</div>}
          {footer && <div className="mt-6 flex justify-end gap-2">{footer}</div>}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

/* ───────── Side drawer (Vaul) ───────── */
export function SideSheet({ open, onOpenChange, title, subtitle, children, footer, width = 520 }: {
  open: boolean; onOpenChange: (v: boolean) => void; title: React.ReactNode; subtitle?: React.ReactNode; children: React.ReactNode; footer?: React.ReactNode; width?: number
}) {
  return (
    <Vaul.Root open={open} onOpenChange={onOpenChange} direction="right">
      <Vaul.Portal>
        <Vaul.Overlay className="fixed inset-0 z-[60] bg-black/55 backdrop-blur-sm" />
        <Vaul.Content
          className="fixed bottom-2 right-2 top-2 z-[61] flex outline-none"
          style={{ width: `min(${width}px, calc(100vw - 1rem))` } as React.CSSProperties}
        >
          <div className="slab !bg-surface-2 flex h-full w-full flex-col overflow-hidden">
            <div className="relative border-b border-line p-6">
              <div className="absolute inset-0 -z-0 opacity-60" style={{ background: 'radial-gradient(80% 120% at 100% 0%, rgba(233,67,18,.22), transparent 60%)' }} />
              <div className="relative flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <Vaul.Title className="font-display text-xl font-bold">{title}</Vaul.Title>
                  <Vaul.Description className="mt-1 text-sm text-muted">{subtitle ?? ' '}</Vaul.Description>
                </div>
                <button onClick={() => onOpenChange(false)} className="rounded-lg p-1.5 text-muted hover:bg-surface-3 hover:text-fg cursor-pointer">
                  <X className="size-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-6">{children}</div>
            {footer && <div className="flex justify-end gap-2 border-t border-line p-4">{footer}</div>}
          </div>
        </Vaul.Content>
      </Vaul.Portal>
    </Vaul.Root>
  )
}

/* ───────── Dropdown ───────── */
export const Dropdown = DM.Root
export const DropdownTrigger = DM.Trigger
export function DropdownContent({ className, align = 'end', ...p }: React.ComponentProps<typeof DM.Content>) {
  return (
    <DM.Portal>
      <DM.Content
        align={align}
        sideOffset={8}
        className={cn('slab !bg-surface-2 z-[70] min-w-52 p-1.5 !rounded-2xl animate-in fade-in-0 zoom-in-95 slide-in-from-top-2', className)}
        {...p}
      />
    </DM.Portal>
  )
}
export function DropdownItem({ className, danger, ...p }: React.ComponentProps<typeof DM.Item> & { danger?: boolean }) {
  return (
    <DM.Item
      className={cn(
        'flex cursor-pointer select-none items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium outline-none transition [&_svg]:size-4',
        danger ? 'text-danger data-[highlighted]:bg-danger/10' : 'text-fg-2 data-[highlighted]:bg-surface-3 data-[highlighted]:text-fg',
        className,
      )}
      {...p}
    />
  )
}
export function DropdownLabel({ className, ...p }: React.ComponentProps<typeof DM.Label>) {
  return <DM.Label className={cn('px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.14em] text-muted', className)} {...p} />
}
export function DropdownSeparator() {
  return <DM.Separator className="my-1 h-px bg-line" />
}
