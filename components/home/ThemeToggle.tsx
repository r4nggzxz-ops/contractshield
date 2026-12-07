'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { Icon } from '@/components/ui';

/** Mengganti class `dark` pada <html>. Nilai awal mengikuti preferensi sistem. */
export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(window.matchMedia('(prefers-color-scheme: dark)').matches);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  return (
    <button
      type="button"
      aria-label={dark ? 'Mode terang' : 'Mode gelap'}
      onClick={() => setDark((d) => !d)}
      className="flex h-11 w-11 items-center justify-center rounded-control text-ink-muted transition-colors duration-200 ease-luxe hover:bg-surface-muted hover:text-ink active:bg-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus"
    >
      <Icon icon={dark ? Sun : Moon} />
    </button>
  );
}
