import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/cn';
import { icon } from '@/lib/design-tokens';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';
export type ButtonSize = 'sm' | 'md' | 'lg';

const base =
  'inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-control font-sans font-medium tracking-[-0.01em] ' +
  'transition-colors duration-200 ease-luxe ' +
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ' +
  'disabled:cursor-not-allowed disabled:opacity-50';

/**
 * Setiap hover punya padanan active (tap) agar terasa sama di layar sentuh.
 * `enabled:` mencegah state hover/active muncul pada tombol nonaktif.
 */
const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-accent-foreground enabled:hover:bg-accent-hover enabled:active:bg-accent-hover',
  secondary:
    'border border-line-strong bg-surface text-ink enabled:hover:bg-surface-muted enabled:active:bg-surface-muted',
  ghost:
    'text-ink-muted enabled:hover:bg-surface-muted enabled:hover:text-ink enabled:active:bg-surface-muted enabled:active:text-ink',
  destructive:
    'border border-risk-high-line bg-risk-high-soft text-risk-high enabled:hover:border-risk-high enabled:active:border-risk-high',
};

/** `coarse:` = perangkat sentuh. Semua ukuran minimal 44px di layar sentuh. */
const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-small coarse:h-11',
  md: 'h-11 px-6 text-body',
  lg: 'h-14 px-8 text-body',
};

const iconSlot =
  'inline-flex shrink-0 items-center justify-center [&>svg]:h-[18px] [&>svg]:w-[18px] [&>svg]:stroke-[1.5]';

export interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
  className?: string;
}

/**
 * Class string yang sama dengan <Button>, untuk dipakai pada <Link> / <a>:
 *   <Link href="/daftar" className={buttonStyles({ size: 'lg' })}>Mulai gratis</Link>
 */
export function buttonStyles({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  className,
}: ButtonStyleOptions = {}): string {
  return cn(
    base,
    variantStyles[variant],
    sizeStyles[size],
    loading && 'disabled:cursor-progress disabled:opacity-100',
    fullWidth && 'w-full',
    className,
  );
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Menampilkan spinner, menonaktifkan klik, dan mengatur aria-busy. */
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    leftIcon,
    rightIcon,
    fullWidth = false,
    className,
    children,
    disabled,
    type = 'button',
    ...props
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonStyles({ variant, size, fullWidth, loading, className })}
      {...props}
    >
      {loading ? (
        <span className={iconSlot} aria-hidden="true">
          <Loader2
            strokeWidth={icon.strokeWidth}
            className="animate-spin motion-reduce:animate-none"
          />
        </span>
      ) : leftIcon ? (
        <span className={iconSlot} aria-hidden="true">
          {leftIcon}
        </span>
      ) : null}
      {children}
      {rightIcon && !loading ? (
        <span className={iconSlot} aria-hidden="true">
          {rightIcon}
        </span>
      ) : null}
    </button>
  );
});
