'use client';

import { useRef, type KeyboardEvent } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Icon } from './Icon';

export interface TabItem<T extends string> {
  id: T;
  label: string;
  /** Label ringkas untuk layar kecil */
  shortLabel?: string;
  icon?: LucideIcon;
}

interface TabsProps<T extends string> {
  tabs: readonly TabItem<T>[];
  value: T;
  onChange: (id: T) => void;
  label: string;
  /** Awalan id untuk menghubungkan tab dengan panel: `${idBase}-tab-x` dan `${idBase}-panel-x` */
  idBase: string;
  variant?: 'underline' | 'segmented';
  className?: string;
}

/** Tablist yang dapat dioperasikan dengan panah kiri dan kanan. */
export function Tabs<T extends string>({ tabs, value, onChange, label, idBase, variant = 'segmented', className }: TabsProps<T>) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const dir = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!dir) return;
    event.preventDefault();
    const next = tabs[(index + dir + tabs.length) % tabs.length];
    onChange(next.id);
    refs.current[next.id]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn(
        'flex',
        variant === 'segmented' ? 'gap-1 rounded-control border border-line bg-surface-muted p-1' : 'gap-2 self-stretch',
        className,
      )}
    >
      {tabs.map((tab, i) => {
        const on = tab.id === value;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              refs.current[tab.id] = el;
            }}
            type="button"
            role="tab"
            id={`${idBase}-tab-${tab.id}`}
            aria-selected={on}
            aria-controls={`${idBase}-panel-${tab.id}`}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              'relative inline-flex items-center justify-center gap-2 whitespace-nowrap text-small font-medium transition-colors duration-200 ease-luxe',
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus',
              variant === 'segmented'
                ? cn(
                    'h-11 flex-1 rounded-control border px-4',
                    on ? 'border-line bg-surface text-ink' : 'border-transparent text-ink-muted hover:text-ink active:text-ink',
                  )
                : cn('h-full min-h-11 px-3', on ? 'text-ink' : 'text-ink-muted hover:text-ink active:text-ink'),
            )}
          >
            {tab.icon && <Icon icon={tab.icon} size={18} className="shrink-0" />}
            <span className={tab.shortLabel ? 'hidden sm:inline' : undefined}>{tab.label}</span>
            {tab.shortLabel && <span className="sm:hidden">{tab.shortLabel}</span>}
            {variant === 'underline' && on && (
              <span aria-hidden="true" className="absolute inset-x-3 bottom-0 h-0.5 bg-focus" />
            )}
          </button>
        );
      })}
    </div>
  );
}