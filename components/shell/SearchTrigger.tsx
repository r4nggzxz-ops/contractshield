'use client';

import { Search } from 'lucide-react';
import { Icon } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useCommandPalette } from './CommandPalette';

interface SearchTriggerProps {
  variant?: 'bar' | 'compact';
  className?: string;
}

/** Pemicu Cmd+K. `bar` = bilah pencarian besar, `compact` = tombol kecil untuk header. */
export function SearchTrigger({ variant = 'bar', className }: SearchTriggerProps) {
  const { open } = useCommandPalette();

  if (variant === 'compact') {
    return (
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        aria-label="Buka pencarian cepat"
        className={cn(
          'flex h-11 items-center gap-2 rounded-control border border-line bg-surface px-3 text-small text-ink-muted transition-colors duration-200 ease-luxe',
          'hover:border-line-strong hover:text-ink active:border-line-strong active:text-ink',
          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
          className,
        )}
      >
        <Icon icon={Search} size={16} />
        <span className="hidden sm:inline">Cari</span>
        <kbd className="hidden rounded border border-line px-1.5 text-caption sm:inline">⌘K</kbd>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={open}
      aria-haspopup="dialog"
      className={cn(
        'flex h-14 w-full items-center gap-3 rounded-control border border-line-strong bg-surface px-4 text-left text-body text-ink-muted transition-colors duration-200 ease-luxe',
        'hover:border-ink-muted active:border-ink-muted',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
        className,
      )}
    >
      <Icon icon={Search} size={20} className="shrink-0" />
      <span className="flex-1 truncate">Cari dokumen, pelamar, atau pasal</span>
      <kbd className="hidden rounded-control border border-line px-2 py-1 text-caption sm:inline">⌘K</kbd>
    </button>
  );
}