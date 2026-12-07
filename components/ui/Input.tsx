'use client';

import { forwardRef, useId, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/cn';
import { icon } from '@/lib/design-tokens';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** Wajib: setiap input harus punya label yang terbaca pembaca layar. */
  label: string;
  /** Sembunyikan label secara visual (tetap terbaca pembaca layar), mis. untuk kolom pencarian. */
  hideLabel?: boolean;
  /** Menampilkan penanda "Opsional" di samping label. */
  optional?: boolean;
  hint?: string;
  /** Pesan galat. Menjelaskan apa yang salah dan cara memperbaikinya. */
  error?: string;
  /** Elemen di sisi kanan label, mis. tautan "Lupa kata sandi?" */
  labelAction?: ReactNode;
  leftIcon?: ReactNode;
  /** Slot kanan (mis. tombol kecil). Diabaikan pada type="password" yang punya tombol tampilkan/sembunyikan. */
  rightSlot?: ReactNode;
  containerClassName?: string;
}

const adornmentIcon = '[&>svg]:h-[18px] [&>svg]:w-[18px] [&>svg]:stroke-[1.5]';

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    hideLabel = false,
    optional = false,
    hint,
    error,
    labelAction,
    leftIcon,
    rightSlot,
    containerClassName,
    className,
    id,
    type = 'text',
    disabled,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;

  const isPassword = type === 'password';
  const [revealed, setRevealed] = useState(false);
  const hasRight = isPassword || Boolean(rightSlot);
  const describedBy = error ? errorId : hint ? hintId : undefined;

  return (
    <div className={cn('flex w-full flex-col gap-2', containerClassName)}>
      <div className={cn('flex items-center justify-between gap-3', hideLabel && 'sr-only')}>
        <label htmlFor={inputId} className="text-small font-medium text-ink">
          {label}
          {optional ? <span className="ml-2 font-normal text-ink-muted">Opsional</span> : null}
        </label>
        {labelAction}
      </div>

      <div className="relative">
        {leftIcon ? (
          <span
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute left-0 top-0 flex h-11 w-11 items-center justify-center text-ink-muted',
              adornmentIcon,
            )}
          >
            {leftIcon}
          </span>
        ) : null}

        <input
          ref={ref}
          id={inputId}
          type={isPassword && revealed ? 'text' : type}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            // text-body = 16px: mencegah iOS memperbesar layar saat input difokuskan
            'h-11 w-full rounded-control border bg-surface px-4 font-sans text-body text-ink',
            'placeholder:text-ink-muted/70',
            'transition-colors duration-200 ease-luxe',
            'focus-visible:outline-none focus-visible:ring-1',
            'disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-muted',
            error
              ? 'border-risk-high hover:border-risk-high focus-visible:border-risk-high focus-visible:ring-risk-high'
              : 'border-line-strong hover:border-ink-muted focus-visible:border-focus focus-visible:ring-focus',
            leftIcon && 'pl-11',
            hasRight && 'pr-11',
            className,
          )}
          {...props}
        />

        {isPassword ? (
          <button
            type="button"
            onClick={() => setRevealed((v) => !v)}
            disabled={disabled}
            aria-label={revealed ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
            aria-pressed={revealed}
            className={cn(
              'absolute right-0 top-0 flex h-11 w-11 items-center justify-center rounded-control text-ink-muted',
              'transition-colors duration-200 ease-luxe',
              'enabled:hover:text-ink enabled:active:text-ink',
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus',
              'disabled:cursor-not-allowed disabled:opacity-50',
              adornmentIcon,
            )}
          >
            {revealed ? (
              <EyeOff aria-hidden="true" strokeWidth={icon.strokeWidth} />
            ) : (
              <Eye aria-hidden="true" strokeWidth={icon.strokeWidth} />
            )}
          </button>
        ) : rightSlot ? (
          <div className="absolute right-0 top-0 flex h-11 items-center pr-1">{rightSlot}</div>
        ) : null}
      </div>

      {error ? (
        <p
          id={errorId}
          aria-live="polite"
          className="flex max-w-[68ch] items-start gap-2 text-small leading-[1.55] text-risk-high"
        >
          <AlertCircle
            aria-hidden="true"
            size={16}
            strokeWidth={icon.strokeWidth}
            className="mt-[3px] shrink-0"
          />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p id={hintId} className="max-w-[68ch] text-small leading-[1.55] text-ink-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
});
