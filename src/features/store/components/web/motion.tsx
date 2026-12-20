import * as React from 'react'
import { motion, useMotionValue, useSpring, useScroll, useMotionTemplate, type Variants } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@store/lib/utils'

/* ───────── Reveal: fade + rise + slight 3D when scrolled into view ───────── */
export function Reveal({ children, className, delay = 0, y = 36, as = 'div' }: { children: React.ReactNode; className?: string; delay?: number; y?: number; as?: 'div' | 'section' | 'li' }) {
  const M = motion[as]
  return (
    <M
      initial={{ opacity: 0, y, rotateX: -8, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
      style={{ transformPerspective: 1000 }}
      className={className}
    >
      {children}
    </M>
  )
}

const stagger: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } } }
export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 30, rotateX: -12, scale: 0.97 },
  show: { opacity: 1, y: 0, rotateX: 0, scale: 1, transition: { type: 'spring', stiffness: 120, damping: 18 } },
}
export function StaggerContainer({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }} className={className} style={{ perspective: 1200 }}>
      {children}
    </motion.div>
  )
}
export function StaggerItem({ children, className }: { children: React.ReactNode; className?: string }) {
  return <motion.div variants={staggerItem} className={className}>{children}</motion.div>
}

/* ───────── Magnetic wrapper ───────── */
export function Magnetic({ children, strength = 0.35, className }: { children: React.ReactNode; strength?: number; className?: string }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 220, damping: 14, mass: 0.4 })
  const sy = useSpring(y, { stiffness: 220, damping: 14, mass: 0.4 })
  return (
    <motion.div
      ref={ref}
      className={cn('inline-block', className)}
      style={{ x: sx, y: sy }}
      onMouseMove={(e) => {
        const r = ref.current!.getBoundingClientRect()
        x.set((e.clientX - (r.left + r.width / 2)) * strength)
        y.set((e.clientY - (r.top + r.height / 2)) * strength)
      }}
      onMouseLeave={() => { x.set(0); y.set(0) }}
    >
      {children}
    </motion.div>
  )
}

/* ───────── Spotlight card: radial light follows the cursor ───────── */
export function SpotlightCard({ children, className, color = 'rgb(var(--t3-rgb) / .22)' }: { children: React.ReactNode; className?: string; color?: string }) {
  const mx = useMotionValue(-400)
  const my = useMotionValue(-400)
  const bg = useMotionTemplate`radial-gradient(380px circle at ${mx}px ${my}px, ${color}, transparent 65%)`
  const border = useMotionTemplate`radial-gradient(260px circle at ${mx}px ${my}px, rgb(var(--t3-rgb) / .85), transparent 70%)`
  return (
    <div
      onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); mx.set(e.clientX - r.left); my.set(e.clientY - r.top) }}
      onMouseLeave={() => { mx.set(-400); my.set(-400) }}
      className={cn('group slab relative overflow-hidden', className)}
    >
      <motion.div className="pointer-events-none absolute inset-0 z-0" style={{ background: bg }} />
      <motion.div
        className="pointer-events-none absolute inset-0 z-0 rounded-[inherit]"
        style={{ background: border, padding: 1, WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)', WebkitMaskComposite: 'xor', maskComposite: 'exclude' } as unknown as React.CSSProperties}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  )
}

/* ───────── Border beam card ───────── */
export function BorderBeamCard({ children, className, active = true }: { children: React.ReactNode; className?: string; active?: boolean }) {
  return <div className={cn('slab relative', active && 'beam beam-fast', className)}>{children}</div>
}

/* ───────── Animated 3D icon cube ───────── */
export function AnimatedIcon({ icon: Icon, tone = '', size = 52, className }: { icon: LucideIcon; tone?: string; size?: number; className?: string }) {
  return (
    <motion.div
      className={cn('cube shrink-0', tone, className)}
      style={{ width: size, height: size, borderRadius: size * 0.3 }}
      whileHover={{ rotateY: 18, rotateX: -12, y: -6, scale: 1.06 }}
      animate={{ y: [-2, -6, -2] }}
      transition={{ y: { duration: 4, repeat: Infinity, ease: 'easeInOut' }, default: { type: 'spring', stiffness: 260, damping: 14 } }}
    >
      <Icon style={{ width: size * 0.44, height: size * 0.44 }} strokeWidth={2.2} />
    </motion.div>
  )
}

/* ───────── Infinite marquee ───────── */
export function Marquee({ children, reverse, speed = 40, className }: { children: React.ReactNode; reverse?: boolean; speed?: number; className?: string }) {
  return (
    <div className={cn('marquee relative flex overflow-hidden', className)} style={{ ['--speed' as string]: `${speed}s` }}>
      {[0, 1].map((i) => (
        <div key={i} aria-hidden={i === 1} className={cn('marquee-track flex shrink-0 items-center gap-4 pr-4', reverse && 'reverse')}>
          {children}
        </div>
      ))}
    </div>
  )
}

/* ───────── Section heading ───────── */
export function SectionHeading({ eyebrow, title, sub, center = true, className }: { eyebrow: React.ReactNode; title: React.ReactNode; sub?: React.ReactNode; center?: boolean; className?: string }) {
  return (
    <Reveal className={cn('mb-12 md:mb-16', center && 'mx-auto max-w-3xl text-center', className)}>
      <div className={cn('eyebrow mb-5', center && 'mx-auto')}>{eyebrow}</div>
      <h2 className="font-display text-4xl font-bold leading-[1.02] tracking-tight md:text-6xl">{title}</h2>
      {sub && <p className="mt-5 text-base leading-relaxed text-fg-2 md:text-lg">{sub}</p>}
    </Reveal>
  )
}

/* ───────── Scroll progress bar ───────── */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24 })
  return <motion.div className="fixed inset-x-0 top-0 z-[90] h-[3px] origin-left bg-brand-gradient" style={{ scaleX }} />
}

/* ───────── Browser frame with auto-scrolling screenshot ───────── */
export function BrowserFrame({ src, url, className, height = 460, alt }: { src: string; url: string; className?: string; height?: number; alt: string }) {
  return (
    <div className={cn('overflow-hidden rounded-[22px] border border-line-strong bg-surface-2 shadow-2xl', className)}>
      <div className="flex items-center gap-2 border-b border-line bg-surface-3 px-4 py-2.5">
        <span className="size-3 rounded-full bg-[#ff5f57]" /><span className="size-3 rounded-full bg-[#febc2e]" /><span className="size-3 rounded-full bg-[#28c840]" />
        <div className="mono ml-3 flex-1 truncate rounded-lg bg-surface-2 px-3 py-1 text-[11px] text-muted">🔒 {url}</div>
      </div>
      <div className="shot-scroll relative overflow-hidden" style={{ height, ['--frame-h' as string]: `${height}px` }}>
        <img src={src} alt={alt} loading="lazy" className="w-full" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-surface-2 to-transparent" />
      </div>
    </div>
  )
}
