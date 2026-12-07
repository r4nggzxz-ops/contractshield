import Link from 'next/link';
import { FileText } from 'lucide-react';
import { StaggerItem, StaggerList } from '@/components/motion/ScrollEffects';
import { Card, Icon, RiskBadge, riskLevelFromScore } from '@/components/ui';
import { recentDocuments } from '@/lib/mock/workspace';

export function RecentDocuments() {
  return (
    <Card padding="none" className="overflow-hidden">
      <StaggerList as="ul" className="divide-y divide-line">
        {recentDocuments.map((doc) => (
          <StaggerItem as="li" key={doc.id}>
            <Link
              href="/ai-analyzer"
              className="flex min-h-[72px] items-center gap-4 px-4 py-3 transition-colors duration-200 ease-luxe hover:bg-surface-muted active:bg-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus md:px-6"
            >
              <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-control border border-line text-ink-muted sm:flex">
                <Icon icon={FileText} size={20} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-small font-medium">{doc.title}</span>
                <span className="block truncate text-caption text-ink-muted">
                  {doc.counterparty}, {doc.kind}, {doc.updated}
                </span>
              </span>
              <RiskBadge size="sm" level={riskLevelFromScore(doc.risk)} />
            </Link>
          </StaggerItem>
        ))}
      </StaggerList>
    </Card>
  );
}