import * as React from 'react'
import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { ChevronRight } from 'lucide-react'
import { cn } from '@website/lib/utils'
import { useL } from '@website/i18n'

/** Editorial page hero used by every new page: index number, coordinates, huge title, horizon arc. */
export function PageHero({ index, kicker, title, sub, actions, aside, crumbs, className }: {
  index: string; kicker: React.ReactNode; title: React.ReactNode; sub?: React.ReactNode; actions?: React.ReactNode; aside?: React.ReactNode
  crumbs?: { to?: string; label: string }[]; className?: string
}) {
  const L = useL()
  return (
    <section className={cn('x-phero relative isolate', className)}>
      <div className="x-phero-arc" />
      <div className="mx-auto max-w-[1320px] px-5 md:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <nav className="flex items-center gap-1.5 text-xs font-semibold text-muted" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-fg">SomBill</Link>
            {(crumbs ?? []).map((c, i) => (
              <React.Fragment key={i}>
                <ChevronRight className="size-3.5 opacity-60" />
                {c.to ? <Link to={c.to} className="hover:text-fg">{c.label}</Link> : <span className="text-fg">{c.label}</span>}
              </React.Fragment>
            ))}
          </nav>
          <span className="x-phero-coord">{index} / {L('2.0469° W · 45.3182° B', '2.0469° N · 45.3182° E')}</span>
        </div>
        <div className={cn('grid items-end gap-10', aside && 'lg:grid-cols-[1.25fr_1fr]')}>
          <div>
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="x-kicker">{kicker}</motion.div>
            <motion.h1 initial={{ opacity: 0, y: 40, rotateX: -30 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ type: 'spring', stiffness: 80, damping: 16, delay: 0.05 }} style={{ transformPerspective: 900, transformOrigin: '50% 100%' }} className="x-phero-title mt-5">
              {title}
            </motion.h1>
            {sub && <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="mt-6 max-w-2xl text-lg leading-relaxed text-fg-2">{sub}</motion.p>}
            {actions && <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22 }} className="mt-8 flex flex-wrap gap-3">{actions}</motion.div>}
          </div>
          {aside && <motion.div initial={{ opacity: 0, y: 30, rotateY: -12 }} animate={{ opacity: 1, y: 0, rotateY: 0 }} transition={{ type: 'spring', stiffness: 70, damping: 16, delay: 0.2 }} style={{ transformPerspective: 1200 }}>{aside}</motion.div>}
        </div>
      </div>
    </section>
  )
}

export function Wrap({ children, className, id }: { children: React.ReactNode; className?: string; id?: string }) {
  return <section id={id} className={cn('relative mx-auto max-w-[1320px] px-5 py-14 md:px-8', className)}>{children}</section>
}

export function SectionTitle({ kicker, title, sub, className, right }: { kicker: React.ReactNode; title: React.ReactNode; sub?: React.ReactNode; className?: string; right?: React.ReactNode }) {
  return (
    <div className={cn('mb-10 flex flex-wrap items-end justify-between gap-6', className)}>
      <div className="max-w-2xl">
        <div className="x-kicker">{kicker}</div>
        <h2 className="mt-4 font-display text-4xl font-black leading-[1] tracking-tight md:text-5xl">{title}</h2>
        {sub && <p className="mt-3 text-fg-2">{sub}</p>}
      </div>
      {right}
    </div>
  )
}

/** Primary / ghost link buttons in the site style. */
export function Cta({ to, children, ghost, className, href }: { to?: string; href?: string; children: React.ReactNode; ghost?: boolean; className?: string }) {
  const cls = ghost ? cn('x-btn-ghost h-12 rounded-2xl px-5', className) : cn('btn-3d x-cta inline-flex h-12 items-center gap-2 rounded-2xl px-6 text-sm font-bold', className)
  const inner = <span className="relative z-[2] inline-flex items-center gap-2">{children}</span>
  if (href) return <a href={href} target="_blank" rel="noreferrer" className={cls}>{inner}</a>
  return <Link to={to ?? '/'} className={cls}>{inner}</Link>
}

/** Download an .ics calendar file (used by demo booking). */
export function downloadIcs(title: string, start: Date, minutes: number, description: string) {
  const f = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const end = new Date(start.getTime() + minutes * 60000)
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SomBill//Demo//EN', 'BEGIN:VEVENT', `UID:${Date.now()}@sombill.so`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(start)}`, `DTEND:${f(end)}`, `SUMMARY:${title}`, `DESCRIPTION:${description}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
  a.download = 'sombill-demo.ics'
  a.click()
  URL.revokeObjectURL(a.href)
}
