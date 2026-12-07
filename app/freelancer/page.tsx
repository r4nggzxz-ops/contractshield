import type { Metadata } from 'next';
import { FreelancerWorkspace } from '@/components/freelancer/FreelancerWorkspace';
import { AppShell } from '@/components/shell/AppShell';

export const metadata: Metadata = { title: 'Portal Freelancer' };

export default function FreelancerPage() {
  return (
    <AppShell>
      <FreelancerWorkspace />
    </AppShell>
  );
}
