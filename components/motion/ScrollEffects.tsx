'use client';

import { useEffect, useRef, useState, type ElementType, type ReactNode, type RefObject } from 'react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from 'framer-motion';
import { cn } from '@/lib/cn';
import { motion as tokens } from '@/lib/design-tokens';

/**
 * 8 gaya animasi scroll ContractShield. Easing editorial, tanpa spring / bounce.
 * Semua komponen menghormati prefers-reduced-motion.
 *
 *  1. MaskReveal         Editorial Mask Curtain Reveal
 *  2. StickyMorphHeader  Sticky Header Morph & Hairline Progress
 *  3. StaggerList/Item   Staggered Cascade List Reveal
 *  4. ParallaxDepth      Scroll-Linked Depth Parallax
 *  5. DrawPath/Hairline/Bar  SVG Stroke & Hairline Draw on Scroll
 *  6. useScrollSpy       Split-Pane Scroll Sync & Clause Highlight
 *  7. ScaleFocus         Scale-to-Focus Architectural Card
 *  8. ScrubTimeline      Horizontal Scroll-Scrubbed Timeline
 */

const { ease, duration, stagger, listOffsetY, scrollProgressHeight } = tokens;
const VIEW = { once: true, margin: '0px 0px -8% 0px' } as const;

/* ------------------------------------------------------------------ */
/* Style 1: Editorial Mask Curtain Reveal                              */
/* ------------------------------------------------------------------ */

interface MaskRevealProps {
  children: ReactNode;
  as?: 'div' | 'span' | 'h1' | 'h2' | 'h3' | 'p';
  className?: string;
  delay?: number;
}

/** Teks naik dari balik mask (overflow + clip-path) saat masuk viewport. */
export function MaskReveal({ children, as = 'div', className, delay = 0 }: MaskRevealProps) {
  const reduce = useReducedMotion();
  const Wrapper = as as ElementType;
  return (
    <Wrapper className={cn('block overflow-hidden pb-[0.12em]', className)}>
      <motion.span
        className="block"
        initial={reduce ? false : { y: '105%', clipPath: 'inset(0 0 100% 0)' }}
        whileInView={{ y: 0, clipPath: 'inset(0 0 0% 0)' }}
        viewport={{ once: true, margin: '0px 0px -5% 0px' }}
        transition={{ duration: duration.reveal, ease, delay }}
      >
        {children}
      </motion.span>
    </Wrapper>
  );
}

/* ------------------------------------------------------------------ */
/* Style 2: Sticky Header Morph & Hairline Progress                    */
/* ------------------------------------------------------------------ */

interface StickyMorphHeaderProps {
  children: ReactNode;
  className?: string;
  /** Tinggi awal dan setelah menyusut (px) */
  maxHeight?: number;
  minHeight?: number;
  /** Warna garis progres. Default: bronze (token focus). */
  progressClassName?: string;
}

export function StickyMorphHeader({
  children,
  className,
  maxHeight = 72,
  minHeight = 56,
  progressClassName,
}: StickyMorphHeaderProps) {
  const reduce = useReducedMotion();
  const { scrollY, scrollYProgress } = useScroll();
  const height = useTransform(scrollY, [0, 96], [maxHeight, minHeight]);

  return (
    <motion.header
      style={{ height: reduce ? minHeight : height }}
      className={cn('sticky top-0 z-30 border-b border-line bg-canvas', className)}
    >
      <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-4 px-4 md:px-8">
        {children}
      </div>
      <motion.div
        aria-hidden="true"
        style={{ scaleX: scrollYProgress, height: scrollProgressHeight }}
        className={cn('absolute inset-x-0 -bottom-px origin-left bg-focus', progressClassName)}
      />
    </motion.header>
  );
}

/* ------------------------------------------------------------------ */
/* Style 3: Staggered Cascade List Reveal                              */
/* ------------------------------------------------------------------ */

const listVariants: Variants = { hidden: {}, visible: { transition: { staggerChildren: stagger } } };
const itemVariants: Variants = {
  hidden: { opacity: 0, y: listOffsetY },
  visible: { opacity: 1, y: 0, transition: { duration: duration.base, ease } },
};

interface StaggerProps<T extends string> {
  as?: T;
  className?: string;
  children: ReactNode;
  /** Hanya dipakai StaggerItem, mis. baris tabel yang membuka drawer */
  onClick?: () => void;
}

export function StaggerList({ as = 'div', className, children }: StaggerProps<'div' | 'ul' | 'ol' | 'tbody'>) {
  const reduce = useReducedMotion();
  const Comp = motion[as] as ElementType;
  return (
    <Comp
      className={className}
      initial={reduce ? false : 'hidden'}
      whileInView="visible"
      viewport={VIEW}
      variants={listVariants}
    >
      {children}
    </Comp>
  );
}

export function StaggerItem({ as = 'div', className, children, onClick }: StaggerProps<'div' | 'li' | 'tr' | 'article'>) {
  const Comp = motion[as] as ElementType;
  return (
    <Comp className={className} variants={itemVariants} onClick={onClick}>
      {children}
    </Comp>
  );
}

/* ------------------------------------------------------------------ */
/* Style 4: Scroll-Linked Depth Parallax                               */
/* ------------------------------------------------------------------ */

/** Bergeser halus dari -distance ke +distance (px) selama elemen melintasi layar. */
export function ParallaxDepth({
  children,
  className,
  distance = 10,
}: {
  children: ReactNode;
  className?: string;
  distance?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [-distance, distance]);
  return (
    <motion.div ref={ref} style={{ y: reduce ? 0 : y }} className={className}>
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Style 5: SVG Stroke & Hairline Draw on Scroll                       */
/* ------------------------------------------------------------------ */

interface DrawPathProps {
  d: string;
  className?: string;
  strokeWidth?: number;
  delay?: number;
  duration?: number;
}

/** Garis SVG tergambar progresif. Harus berada di dalam <svg>; warna mengikuti currentColor. */
export function DrawPath({ d, className, strokeWidth = 2, delay = 0, duration: seconds = 1.2 }: DrawPathProps) {
  const reduce = useReducedMotion();
  return (
    <motion.path
      d={d}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      initial={{ pathLength: reduce ? 1 : 0 }}
      whileInView={{ pathLength: 1 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: seconds, ease, delay }}
    />
  );
}

/** Pembatas horizontal (atau wadah apa pun) yang melebar dari kiri ke kanan. */
export function DrawHairline({
  className = 'h-px bg-line',
  delay = 0,
  children,
}: {
  className?: string;
  delay?: number;
  children?: ReactNode;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      aria-hidden={children ? undefined : true}
      className={cn('origin-left', className)}
      initial={{ scaleX: reduce ? 1 : 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, margin: '0px 0px -5% 0px' }}
      transition={{ duration: duration.reveal, ease, delay }}
    >
      {children}
    </motion.div>
  );
}

/** Progress bar: isi tergambar dari kiri sampai `value` persen. */
export function DrawBar({
  value,
  label,
  className,
  trackClassName = 'bg-line',
  fillClassName = 'bg-accent',
  delay = 0,
}: {
  value: number;
  label: string;
  className?: string;
  trackClassName?: string;
  fillClassName?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      className={cn('h-1.5 overflow-hidden rounded-full', trackClassName, className)}
    >
      <motion.div
        className={cn('h-full w-full origin-left rounded-full', fillClassName)}
        initial={{ scaleX: reduce ? clamped / 100 : 0 }}
        whileInView={{ scaleX: clamped / 100 }}
        viewport={{ once: true, margin: '0px 0px -5% 0px' }}
        transition={{ duration: duration.reveal, ease, delay }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Style 6: Split-Pane Scroll Sync & Clause Highlight                  */
/* ------------------------------------------------------------------ */

/**
 * Mengembalikan id elemen yang sedang berada di tengah panel scroll.
 * Berikan `rootRef` bila panel dokumen memiliki scroll sendiri; tanpa itu,
 * viewport halaman dipakai. Elemen dicari lewat document.getElementById.
 */
export function useScrollSpy(ids: readonly string[], rootRef?: RefObject<HTMLElement | null>): string | null {
  const [active, setActive] = useState<string | null>(ids[0] ?? null);
  const key = ids.join('|');

  useEffect(() => {
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { root: rootRef?.current ?? null, rootMargin: '-45% 0px -45% 0px', threshold: 0 },
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, rootRef]);

  return active;
}

/* ------------------------------------------------------------------ */
/* Style 7: Scale-to-Focus Architectural Card                          */
/* ------------------------------------------------------------------ */

/** scale 0.97 -> 1 dan opacity 0.6 -> 1 saat kartu berada di zona fokus viewport. */
export function ScaleFocus({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { scale: 0.97, opacity: 0.6 }}
      whileInView={{ scale: 1, opacity: 1 }}
      viewport={{ amount: 0.45, margin: '-10% 0px -10% 0px' }}
      transition={{ duration: duration.slow + 0.1, ease }}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Style 8: Horizontal Scroll-Scrubbed Timeline                        */
/* ------------------------------------------------------------------ */

export interface TimelineStep {
  id: string;
  label: string;
  caption: string;
  meta?: string;
  /** Status nyata langkah. Bila diisi, tampilan mengikuti status ini, bukan posisi scroll. */
  state?: 'done' | 'current' | 'upcoming';
}

/**
 * Scroll vertikal menggeser linimasa secara horizontal. Label bagian dan garis
 * progres tetap menempel (sticky) selama bagian ini melintas.
 */
export function ScrubTimeline({
  steps,
  label,
  className,
}: {
  steps: readonly TimelineStep[];
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const count = steps.length;
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, [0, 1], ['0%', `-${((count - 1) / count) * 100}%`]);
  useMotionValueEvent(scrollYProgress, 'change', (v) => setActive(Math.min(count - 1, Math.floor(v * count))));

  const track = (current: number) =>
    steps.map((step, i) => {
      // Bila `state` tersedia (status nyata) ia menentukan tampilan; jika tidak, posisi scroll.
      const scrollState = i < current ? 'done' : i === current ? 'active' : 'next';
      const emphasised = step.state ? step.state === 'current' : scrollState === 'active';
      const dimmed = step.state ? step.state === 'upcoming' : scrollState === 'next';
      return (
        <li
          key={step.id}
          aria-current={emphasised ? 'step' : undefined}
          className={cn(
            'w-[min(80vw,340px)] shrink-0 rounded-card border bg-surface p-6 transition-colors duration-300 ease-luxe',
            emphasised ? 'border-accent' : 'border-line',
            dimmed && 'opacity-60',
          )}
        >
          <p className="text-caption text-ink-muted">{step.meta ?? `Langkah ${i + 1}`}</p>
          <p className="mt-2 text-h4 tracking-[-0.02em] leading-[1.2]">{step.label}</p>
          <p className="mt-2 max-w-[68ch] text-small leading-[1.6] text-ink-muted">{step.caption}</p>
          {step.state && (
            <p className="mt-4 text-caption font-medium">
              {step.state === 'done' ? 'Selesai' : step.state === 'current' ? 'Tahap saat ini' : 'Berikutnya'}
            </p>
          )}
        </li>
      );
    });

  if (reduce) {
    return (
      <div className={className}>
        <p className="mb-4 text-small font-medium text-ink-muted">{label}</p>
        <ol className="flex gap-4 overflow-x-auto pb-2">{track(count)}</ol>
      </div>
    );
  }

  return (
    <div ref={ref} className={cn('relative', className)} style={{ height: `${count * 45 + 55}vh` }}>
      <div className="sticky top-16 flex min-h-[320px] flex-col justify-center gap-6 overflow-hidden py-8">
        <div className="flex items-baseline justify-between gap-4">
          <p className="text-small font-medium text-ink-muted">{label}</p>
          <p className="text-caption tabular-nums text-ink-muted">
            {active + 1} dari {count}
          </p>
        </div>
        <div className="h-px bg-line">
          <motion.div style={{ scaleX: scrollYProgress }} className="h-px origin-left bg-focus" />
        </div>
        <motion.ol style={{ x }} className="flex w-max gap-4">
          {track(active)}
        </motion.ol>
      </div>
    </div>
  );
}