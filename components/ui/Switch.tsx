'use client';

import { cn } from '@/lib/cn';

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Label untuk pembaca layar, mis. "Aktifkan aturan pembayaran" */
  label: string;
}

/** Saklar on/off dengan area sentuh 44px. */
export function Switch({ checked, onChange, label }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="flex h-11 w-14 shrink-0 items-center justify-center rounded-control focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
    >
      <span
        aria-hidden="true"
        className={cn(
          'relative h-6 w-11 rounded-full border transition-colors duration-200 ease-luxe',
          checked ? 'border-accent bg-accent' : 'border-line-strong bg-surface-muted',
        )}
      >
        <span
          className={cn(
            'absolute left-1 top-1 h-4 w-4 rounded-full transition-all duration-200 ease-luxe',
            checked ? 'translate-x-5 bg-accent-foreground' : 'translate-x-0 bg-ink-muted',
          )}
        />
      </span>
    </button>
  );
}