'use client';

import { useCallback, useState } from 'react';
import { BookOpenCheck, Users } from 'lucide-react';
import { SearchTrigger } from '@/components/shell/SearchTrigger';
import { Tabs } from '@/components/ui';
import { cn } from '@/lib/cn';
import { statusLabels, type ApplicantStatus } from '@/lib/mock/admin';
import { useContractShield } from '@/lib/store/ContractShieldContext';
import { ApplicantDrawer } from './ApplicantDrawer';
import { ApplicantsView } from './ApplicantsView';
import { PlaybookView } from './PlaybookView';

const TABS = [
  { id: 'applicants', label: 'Pelamar freelance', shortLabel: 'Pelamar', icon: Users },
  { id: 'playbook', label: 'Company Playbook', shortLabel: 'Playbook', icon: BookOpenCheck },
] as const;

export function AdminWorkspace() {
  const { adminTab, setAdminTab, applicants, updateApplicantStatus } = useContractShield();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');

  const selected = applicants.find((a) => a.id === selectedId) ?? null;
  const closeDrawer = useCallback(() => setSelectedId(null), []);

  const setStatus = (id: string, status: ApplicantStatus) => {
    const target = applicants.find((a) => a.id === id);
    updateApplicantStatus(id, status);
    if (target) setAnnouncement(`Status ${target.name} diubah menjadi ${statusLabels[status]}.`);
  };

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 flex h-16 items-stretch justify-between gap-3 border-b border-line bg-canvas px-4 md:px-8">
        <Tabs tabs={TABS} value={adminTab} onChange={setAdminTab} label="Bagian admin" idBase="admin" variant="underline" />
        <SearchTrigger variant="compact" className="self-center" />
      </header>

      <div className="mx-auto max-w-[1200px] px-4 pb-16 pt-10 md:px-8 md:pt-12">
        <h1 className="sr-only">Admin HRD</h1>

        <div
          role="tabpanel"
          id="admin-panel-applicants"
          aria-labelledby="admin-tab-applicants"
          className={cn(adminTab === 'applicants' ? 'block' : 'hidden')}
        >
          <h2 className="mb-8 font-serif text-h1 font-normal tracking-[-0.02em] leading-[1.15]">Pelamar freelance</h2>
          <ApplicantsView applicants={applicants} selectedId={selectedId} onSelect={setSelectedId} />
        </div>

        <div
          role="tabpanel"
          id="admin-panel-playbook"
          aria-labelledby="admin-tab-playbook"
          className={cn(adminTab === 'playbook' ? 'block' : 'hidden')}
        >
          <h2 className="mb-8 font-serif text-h1 font-normal tracking-[-0.02em] leading-[1.15]">Company Playbook</h2>
          <PlaybookView />
        </div>
      </div>

      <ApplicantDrawer applicant={selected} onClose={closeDrawer} onStatus={setStatus} />
      <p role="status" className="sr-only">{announcement}</p>
    </div>
  );
}