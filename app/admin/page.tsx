import type { Metadata } from 'next';
import { AdminWorkspace } from '@/components/admin/AdminWorkspace';
import { AppShell } from '@/components/shell/AppShell';

export const metadata: Metadata = { title: 'Admin HRD' };

export default function AdminPage() {
  return (
    <AppShell>
      <AdminWorkspace />
    </AppShell>
  );
}