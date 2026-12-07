import Link from 'next/link';
import { Shield } from 'lucide-react';
import { Icon } from '@/components/ui/Icon';

export function Wordmark({ href = '/', compact = false }: { href?: string; compact?: boolean }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center gap-2 rounded-control text-body font-semibold tracking-[-0.02em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
    >
      <Icon icon={Shield} size={22} />
      <span className={compact ? 'sr-only' : undefined}>ContractShield</span>
    </Link>
  );
}