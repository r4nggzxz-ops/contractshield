import Link from 'next/link';
import { ArrowUpRight, BarChart3, FilePlus2, FileSearch, Users, type LucideIcon } from 'lucide-react';
import { StaggerItem, StaggerList } from '@/components/motion/ScrollEffects';
import { Icon } from '@/components/ui';

interface QuickAction {
  href: string;
  title: string;
  text: string;
  icon: LucideIcon;
}

const actions: QuickAction[] = [
  { href: '/ai-analyzer', title: 'Analisis kontrak', text: 'Unggah PDF dan lihat pasal berisiko.', icon: FileSearch },
  { href: '/ai-analyzer', title: 'Buat kontrak pintar', text: 'Isi durasi, nilai, dan hak IP.', icon: FilePlus2 },
  { href: '/admin', title: 'Tinjau pelamar', text: '3 lamaran baru menunggu.', icon: Users },
  { href: '/dashboard', title: 'Buka dashboard', text: 'Ringkasan risiko dan pembayaran.', icon: BarChart3 },
];

export function QuickActions() {
  return (
    <StaggerList as="ul" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {actions.map((action) => (
        <StaggerItem as="li" key={action.title}>
          <Link
            href={action.href}
            className="group flex h-full min-h-[132px] flex-col justify-between gap-6 rounded-card border border-line bg-surface p-6 shadow-none transition-colors duration-200 ease-luxe hover:border-line-strong active:border-line-strong active:bg-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            <span className="flex items-start justify-between text-ink-muted">
              <Icon icon={action.icon} size={22} />
              <Icon icon={ArrowUpRight} size={18} className="transition-colors duration-200 ease-luxe group-hover:text-ink" />
            </span>
            <span>
              <span className="block text-body font-semibold tracking-[-0.01em]">{action.title}</span>
              <span className="mt-1 block max-w-[68ch] text-small leading-[1.6] text-ink-muted">{action.text}</span>
            </span>
          </Link>
        </StaggerItem>
      ))}
    </StaggerList>
  );
}