'use client';

import { useState } from 'react';
import { MaskReveal } from '@/components/motion/ScrollEffects';
import { SearchTrigger } from '@/components/shell/SearchTrigger';
import { Tabs } from '@/components/ui';
import { freelancer, jobs } from '@/lib/mock/freelancer';
import { useContractShield } from '@/lib/store/ContractShieldContext';
import { ApplicationTracker } from './ApplicationTracker';
import { ContractVault } from './ContractVault';
import { JobBoard } from './JobBoard';
import { RiskCheck } from './RiskCheck';

const TABS = [
  { id: 'jobs', label: 'Lowongan' },
  { id: 'applications', label: 'Lamaran saya', shortLabel: 'Lamaran' },
  { id: 'vault', label: 'Brankas kontrak', shortLabel: 'Brankas' },
  { id: 'check', label: 'Cek Risiko Kontrak Saya', shortLabel: 'Cek risiko' },
] as const;

export function FreelancerWorkspace() {
  const {
    freelancerTab,
    setFreelancerTab,
    applications,
    vault,
    applyToJob,
    uploadToVault,
    signVaultContract,
  } = useContractShield();
  const [selectedAppId, setSelectedAppId] = useState('a1');
  const [checkId, setCheckId] = useState<string | null>(null);

  const appliedJobIds = new Set(applications.map((a) => a.jobId));
  const toReview = vault.filter((c) => c.status === 'review').length;

  const apply = (jobId: string) => {
    const id = applyToJob(jobId);
    if (id) setSelectedAppId(id);
  };

  const openCheck = (contractId: string) => {
    setCheckId(contractId);
    setFreelancerTab('check');
  };

  const uploadContract = (file: File) => {
    const result = uploadToVault(file);
    if (result.ok) setCheckId(result.id);
    return result;
  };

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 flex h-16 items-stretch justify-between gap-3 border-b border-line bg-canvas px-4 md:px-8">
        <Tabs
          tabs={TABS}
          value={freelancerTab}
          onChange={setFreelancerTab}
          label="Bagian portal freelancer"
          idBase="fl"
          variant="underline"
          className="min-w-0 overflow-x-auto"
        />
        <SearchTrigger variant="compact" className="hidden self-center sm:flex" />
      </header>

      <div className="mx-auto max-w-[1200px] px-4 pb-16 md:px-8">
        <section className="pb-10 pt-12 md:pt-16">
          {/* Style 1: judul muncul dari balik mask */}
          <h1 className="font-serif text-display font-normal tracking-[-0.02em] leading-[1.15]">
            <MaskReveal as="span">Selamat datang,</MaskReveal>
            <MaskReveal as="span" delay={0.12}>
              {freelancer.firstName}.
            </MaskReveal>
          </h1>
          <MaskReveal as="p" delay={0.24} className="mt-6 max-w-[68ch] text-body-lg leading-[1.6] text-ink-muted">
            Anda punya {applications.length} lamaran berjalan dan {toReview} kontrak yang menunggu tinjauan Anda.
          </MaskReveal>
        </section>

        <div role="tabpanel" id={`fl-panel-${freelancerTab}`} aria-labelledby={`fl-tab-${freelancerTab}`}>
          {freelancerTab === 'jobs' && <JobBoard jobs={jobs} appliedJobIds={appliedJobIds} onApply={apply} />}
          {freelancerTab === 'applications' && (
            <ApplicationTracker
              applications={applications}
              jobs={jobs}
              selectedId={selectedAppId}
              onSelect={setSelectedAppId}
              onOpenCheck={openCheck}
            />
          )}
          {freelancerTab === 'vault' && <ContractVault contracts={vault} onCheck={openCheck} />}
          {freelancerTab === 'check' && (
            <RiskCheck
              contracts={vault}
              selectedId={checkId}
              onSelect={setCheckId}
              onUpload={uploadContract}
              onSign={signVaultContract}
            />
          )}
        </div>
      </div>
    </div>
  );
}