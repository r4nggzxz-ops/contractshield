import Link from 'next/link';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/cn';

/** Tautan teks dengan garis bawah halus. Area sentuh minimal 44px. */
export function TextLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        'inline-flex min-h-11 items-center rounded-control text-small font-medium text-ink underline decoration-line-strong underline-offset-4',
        'transition-colors duration-200 ease-luxe hover:decoration-ink active:decoration-ink',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
        className,
      )}
      {...props}
    />
  );
}
