import Link from 'next/link';
import { Wordmark } from '@/components/brand/Wordmark';
import { ThemeToggle } from '@/components/home/ThemeToggle';
import { buttonStyles } from '@/components/ui';

export function SiteHeader() {
  return (
    <header className="mx-auto flex max-w-[1200px] items-center justify-between px-4 py-4 md:px-8">
      <Wordmark />
      <nav className="flex items-center gap-1" aria-label="Utama">
        <ThemeToggle />
        <Link href="/login" className={buttonStyles({ variant: 'secondary', size: 'sm' })}>
          Masuk
        </Link>
      </nav>
    </header>
  );
}
