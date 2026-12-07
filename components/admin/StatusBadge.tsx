import { Check } from 'lucide-react';
import { Icon } from '@/components/ui';
import { cn } from '@/lib/cn';
import { statusLabels, type ApplicantStatus } from '@/lib/mock/admin';

/** Class ditulis utuh supaya terdeteksi Tailwind. */
const styles: Record<ApplicantStatus, string> = {
  new: 'border-line-strong text-ink-muted',
  shortlisted: 'border-accent text-ink',
  rejected: 'border-line text-ink-muted',
  contract: 'border-risk-low-line bg-risk-low-soft text-risk-low',
};

export function StatusBadge({ status }: { status: ApplicantStatus }) {
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center gap-1 whitespace-nowrap rounded-full border px-2 text-caption font-medium',
        styles[status],
      )}
    >
      {(status === 'shortlisted' || status === 'contract') && <Icon icon={Check} size={12} />}
      {statusLabels[status]}
    </span>
  );
}