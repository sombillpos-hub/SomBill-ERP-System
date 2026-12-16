// Advanced Dashboard & POS Motion Engine (60fps Framer Motion + GPU-accelerated effects).
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { cn } from '@/lib/utils';

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

interface AnimatedNumberProps {
  value: number;
  formatter?: (val: number) => string;
  className?: string;
}

export function AnimatedNumber({
  value,
  formatter = (v) => Math.round(v).toLocaleString(),
  className,
}: AnimatedNumberProps) {
  const spring = useSpring(0, { stiffness: 90, damping: 20, mass: 0.8 });
  const [display, setDisplay] = useState(() => formatter(0));

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  useEffect(() => {
    return spring.on('change', (latest) => {
      setDisplay(formatter(latest));
    });
  }, [spring, formatter]);

  return <span className={cn('tabular-nums font-mono', className)}>{display}</span>;
}

interface BorderBeamCardProps {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
}

export function BorderBeamCard({
  children,
  className,
  innerClassName,
}: BorderBeamCardProps) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.28, ease: LUXURY_EASE }}
      className={cn(
        'group relative overflow-hidden rounded-2xl p-[1px] shadow-luxury',
        className
      )}
    >
      {/* Rotating luxury conic light beam revealed strongly on hover */}
      <div
        aria-hidden="true"
        className="animate-border-beam pointer-events-none absolute -inset-[100%] opacity-25 transition-opacity duration-500 group-hover:opacity-90"
        style={{
          background:
            'conic-gradient(from 0deg, transparent 0deg, transparent 270deg, rgba(245, 158, 11, 0.85) 330deg, rgba(251, 191, 36, 1) 360deg)',
        }}
      />
      <div
        className={cn(
          'relative z-10 h-full w-full rounded-[calc(1rem-1px)] bg-card',
          innerClassName
        )}
      >
        {children}
      </div>
    </motion.div>
  );
}

interface Tilt3DCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}

export function Tilt3DCard({ children, className, maxTilt = 7 }: Tilt3DCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const rotateX = useSpring(useTransform(mouseY, [0, 1], [maxTilt, -maxTilt]), {
    stiffness: 260,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-maxTilt, maxTilt]), {
    stiffness: 260,
    damping: 22,
  });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    <div style={{ perspective: 1000 }} className="w-full">
      <motion.div
        ref={ref}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={cn(
          'relative rounded-2xl border border-border/80 bg-card shadow-luxury transition-colors duration-300 hover:border-primary/45',
          className
        )}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function MorphingActivePill({
  layoutId,
  className,
}: {
  layoutId: string;
  className?: string;
}) {
  return (
    <motion.span
      layoutId={layoutId}
      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
      className={cn(
        'absolute inset-0 rounded-xl bg-primary/15 border border-primary/30 shadow-glow-primary',
        className
      )}
    />
  );
}

export function PageTransition({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
      transition={{ duration: 0.35, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function PulseLiveBadge({
  label = 'LIVE',
  tone = 'success',
  className,
}: {
  label?: string;
  tone?: 'success' | 'warning' | 'destructive';
  className?: string;
}) {
  const dotColors = {
    success: 'bg-emerald-400',
    warning: 'bg-amber-400',
    destructive: 'bg-red-500',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full border border-border bg-secondary/70 px-2.5 py-1 text-[11px] font-semibold tracking-wider uppercase text-foreground',
        className
      )}
    >
      <span className="relative flex h-2 w-2">
        <span
          className={cn(
            'absolute inline-flex h-full w-full animate-ping rounded-full opacity-75',
            dotColors[tone]
          )}
        />
        <span className={cn('relative inline-flex h-2 w-2 rounded-full', dotColors[tone])} />
      </span>
      {label}
    </span>
  );
}

export function ShimmerSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-xl bg-muted/70',
        className
      )}
    >
      <div
        aria-hidden="true"
        className="animate-shimmer-sweep pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
      />
    </div>
  );
}
