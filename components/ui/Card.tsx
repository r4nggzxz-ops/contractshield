'use client';

import { forwardRef, type ElementType, type HTMLAttributes } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/cn';
import { fadeSlide } from '@/lib/motion';

type CardElement = 'div' | 'section' | 'article' | 'li' | 'button';
type CardTone = 'default' | 'muted';
type CardPadding = 'none' | 'sm' | 'md' | 'lg';

const toneStyles: Record<CardTone, string> = {
  default: 'bg-surface border-line',
  muted: 'bg-surface-muted border-line',
};

/** Kelipatan 8px: 16 / 24 / 32 */
const paddingStyles: Record<CardPadding, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

const interactiveBase =
  'cursor-pointer transition-colors duration-200 ease-luxe active:bg-surface-muted ' +
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  /** Gunakan "button" untuk kartu yang bisa diklik (mis. pemilih peran). */
  as?: CardElement;
  tone?: CardTone;
  padding?: CardPadding;
  /** Memberi state hover/tap dan kursor pointer. */
  interactive?: boolean;
  /** State terpilih: border aksen. Pada as="button" otomatis mengatur aria-pressed. */
  selected?: boolean;
  /** shadow-[0_1px_2px_rgba(0,0,0,0.03)]. Default: shadow-none. */
  elevated?: boolean;
  /** Fade + slide 8px saat muncul. Opt-in, dan dilewati bila pengguna memilih reduced motion. */
  reveal?: boolean;
}

export const Card = forwardRef<HTMLElement, CardProps>(function Card(
  {
    as = 'div',
    tone = 'default',
    padding = 'md',
    interactive = false,
    selected,
    elevated = false,
    reveal = false,
    className,
    ...props
  },
  ref,
) {
  const reduceMotion = useReducedMotion();
  const animated = reveal && !reduceMotion;
  const Component = (animated ? motion[as] : as) as ElementType;

  const semanticProps =
    as === 'button'
      ? { type: 'button', 'aria-pressed': selected }
      : { 'data-selected': selected || undefined };

  const motionProps = animated
    ? { initial: 'hidden', animate: 'visible', variants: fadeSlide }
    : {};

  return (
    <Component
      ref={ref}
      {...semanticProps}
      {...motionProps}
      className={cn(
        'rounded-card border text-ink',
        toneStyles[tone],
        paddingStyles[padding],
        elevated ? 'shadow-hairline' : 'shadow-none',
        interactive && interactiveBase,
        interactive && !selected && 'hover:border-line-strong active:border-line-strong',
        selected && 'border-accent ring-1 ring-accent',
        className,
      )}
      {...props}
    />
  );
});

/* ------------------------------------------------------------------ */
/* Sub-komponen                                                        */
/* ------------------------------------------------------------------ */

export const CardHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function CardHeader({ className, ...props }, ref) {
    return <div ref={ref} className={cn('mb-4 flex flex-col gap-2', className)} {...props} />;
  },
);

export interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  as?: 'h2' | 'h3' | 'h4';
}

export const CardTitle = forwardRef<HTMLHeadingElement, CardTitleProps>(function CardTitle(
  { as: Tag = 'h3', className, ...props },
  ref,
) {
  return (
    <Tag
      ref={ref}
      className={cn(
        'font-sans text-h4 font-medium tracking-[-0.02em] leading-[1.2] text-ink',
        className,
      )}
      {...props}
    />
  );
});

export const CardDescription = forwardRef<HTMLParagraphElement, HTMLAttributes<HTMLParagraphElement>>(
  function CardDescription({ className, ...props }, ref) {
    return (
      <p
        ref={ref}
        className={cn('max-w-[68ch] text-small leading-[1.6] text-ink-muted', className)}
        {...props}
      />
    );
  },
);

export const CardContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function CardContent({ className, ...props }, ref) {
    return <div ref={ref} className={cn('text-body leading-[1.6]', className)} {...props} />;
  },
);

export const CardFooter = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function CardFooter({ className, ...props }, ref) {
    return (
      <div
        ref={ref}
        className={cn('mt-6 flex items-center gap-3 border-t border-line pt-4', className)}
        {...props}
      />
    );
  },
);
