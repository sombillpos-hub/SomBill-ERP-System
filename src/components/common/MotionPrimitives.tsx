// Signature Framer Motion primitives: animated icons, cursor spotlight cards,
// magnetic hover buttons, scroll reveals, and staggered lists.
import { useRef, useState, type MouseEvent, type ReactNode } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  type HTMLMotionProps,
  type TargetAndTransition,
} from 'framer-motion';
import { cn } from '@/lib/utils';

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

type IconAnimationPreset = 'bounce' | 'spin' | 'wiggle' | 'pulse' | 'float';

interface AnimatedIconProps {
  children: ReactNode;
  preset?: IconAnimationPreset;
  className?: string;
}

export function AnimatedIcon({
  children,
  preset = 'bounce',
  className,
}: AnimatedIconProps) {
  if (preset === 'float') {
    return (
      <motion.span
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
        className={cn('inline-flex items-center justify-center', className)}
      >
        {children}
      </motion.span>
    );
  }

  const hoverVariants: Record<Exclude<IconAnimationPreset, 'float'>, TargetAndTransition> = {
    bounce: { y: -3, scale: 1.12 },
    spin: { rotate: 180, scale: 1.08 },
    wiggle: { rotate: [-8, 8, -5, 5, 0], scale: 1.1 },
    pulse: { scale: [1, 1.18, 1.05] },
  };

  return (
    <motion.span
      whileHover={hoverVariants[preset]}
      whileTap={{ scale: 0.92 }}
      transition={{ type: 'spring', stiffness: 420, damping: 18 }}
      className={cn('inline-flex items-center justify-center', className)}
    >
      {children}
    </motion.span>
  );
}

interface SpotlightCardProps extends HTMLMotionProps<'div'> {
  children: ReactNode;
  spotlightColor?: string;
}

export function SpotlightCard({
  children,
  className,
  spotlightColor = 'rgba(245, 158, 11, 0.16)',
  ...props
}: SpotlightCardProps) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPosition({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setOpacity(1)}
      onMouseLeave={() => setOpacity(0)}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.28, ease: LUXURY_EASE }}
      className={cn(
        'relative overflow-hidden rounded-2xl border border-border/80 bg-card shadow-luxury transition-colors duration-300 hover:border-primary/45',
        className
      )}
      {...props}
    >
      <div
        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
        style={{
          opacity,
          background: `radial-gradient(420px circle at ${position.x}px ${position.y}px, ${spotlightColor}, transparent 65%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}

interface MagneticWrapperProps {
  children: ReactNode;
  strength?: number;
  className?: string;
}

export function MagneticWrapper({
  children,
  strength = 0.24,
  className,
}: MagneticWrapperProps) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 20 });
  const springY = useSpring(y, { stiffness: 260, damping: 20 });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const offsetX = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const offsetY = (e.clientY - (rect.top + rect.height / 2)) * strength;
    x.set(offsetX);
    y.set(offsetY);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={{ x: springX, y: springY }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn('inline-block', className)}
    >
      {children}
    </motion.div>
  );
}

interface RevealProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}

export function Reveal({ children, delay = 0, y = 24, className }: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, delay, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerContainer({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: 0.08 } },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: LUXURY_EASE } },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
