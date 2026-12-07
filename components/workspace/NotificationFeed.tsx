import { FileSignature, ShieldAlert, UserPlus, type LucideIcon } from 'lucide-react';
import { StaggerItem, StaggerList } from '@/components/motion/ScrollEffects';
import { Card, Icon, TextLink } from '@/components/ui';
import { notifications, type Notification } from '@/lib/mock/workspace';

const icons: Record<Notification['kind'], LucideIcon> = {
  application: UserPlus,
  signature: FileSignature,
  risk: ShieldAlert,
};

export function NotificationFeed() {
  return (
    <Card padding="none" className="overflow-hidden">
      <StaggerList as="ul" className="divide-y divide-line">
        {notifications.map((item) => (
          <StaggerItem as="li" key={item.id} className="flex gap-4 px-4 py-4 md:px-6">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control border border-line text-ink-muted">
              <Icon icon={icons[item.kind]} size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-small font-medium">{item.title}</p>
              <p className="max-w-[68ch] text-caption leading-[1.55] text-ink-muted">{item.detail}</p>
              <div className="flex flex-wrap items-center gap-x-4">
                <TextLink href={item.href}>{item.action}</TextLink>
                <span className="text-caption text-ink-muted">{item.time}</span>
              </div>
            </div>
          </StaggerItem>
        ))}
      </StaggerList>
    </Card>
  );
}