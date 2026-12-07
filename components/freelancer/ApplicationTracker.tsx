'use client';

import { useState } from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';
import { ScrubTimeline, type TimelineStep } from '@/components/motion/ScrollEffects';
import { Button, Card } from '@/components/ui';
import { cn } from '@/lib/cn';
import { STAGES, type Application, type Job } from '@/lib/mock/freelancer';

interface ApplicationTrackerProps {
  applications: Application[];
  jobs: Job[];
  selectedId: string;
  onSelect: (id: string) => void;
  onOpenCheck: (contractId: string) => void;
}

export function ApplicationTracker({ applications, jobs, selectedId, onSelect, onOpenCheck }: ApplicationTrackerProps) {
  const [syncing, setSyncing] = useState(false);
  const [syncedAt, setSyncedAt] = useState('baru saja');

  const jobOf = (a: Application) => jobs.find((j) => j.id === a.jobId);
  const selected = applications.find((a) => a.id === selectedId) ?? applications[0];
  const selectedJob = selected ? jobOf(selected) : undefined;

  const refresh = () => {
    setSyncing(true);
    // TODO: ganti dengan langganan real-time (SSE atau WebSocket) ke status lamaran.
    window.setTimeout(() => {
      setSyncing(false);
      setSyncedAt('baru saja');
    }, 700);
  };

  if (!selected || !selectedJob) {
    return (
      <Card padding="lg">
        <p className="max-w-[68ch] text-body leading-[1.6] text-ink-muted">
          Belum ada lamaran. Lamar lowongan di tab Lowongan dan statusnya akan muncul di sini.
        </p>
      </Card>
    );
  }

  const steps: TimelineStep[] = STAGES.map((stage, i) => ({
    id: `${selected.id}-${i}`,
    label: stage.label,
    caption: stage.caption,
    meta: i <= selected.stage ? selected.history[i] ?? '' : 'Belum dimulai',
    state: i < selected.stage ? 'done' : i === selected.stage ? 'current' : 'upcoming',
  }));

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-small text-ink-muted">
          Status tersinkron {syncedAt}
        </p>
        <Button variant="secondary" size="sm" leftIcon={<RefreshCw />} loading={syncing} onClick={refresh}>
          {syncing ? 'Menyegarkan' : 'Segarkan'}
        </Button>
      </div>

      <ul className="grid gap-3 md:grid-cols-2" aria-label="Daftar lamaran">
        {applications.map((a) => {
          const job = jobOf(a);
          if (!job) return null;
          const on = a.id === selected.id;
          return (
            <li key={a.id}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => onSelect(a.id)}
                className={cn(
                  'flex w-full flex-col gap-3 rounded-card border bg-surface p-4 text-left transition-colors duration-200 ease-luxe active:bg-surface-muted',
                  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
                  on ? 'border-accent ring-1 ring-accent' : 'border-line hover:border-line-strong active:border-line-strong',
                )}
              >
                <span>
                  <span className="block text-small font-medium">{job.title}</span>
                  <span className="block text-caption text-ink-muted">{job.company}</span>
                </span>
                <span aria-hidden="true" className="flex gap-1">
                  {STAGES.map((_, i) => (
                    <span key={i} className={cn('h-1 flex-1 rounded-full', i <= a.stage ? 'bg-accent' : 'bg-line')} />
                  ))}
                </span>
                <span className="text-caption text-ink-muted">
                  Tahap {a.stage + 1} dari {STAGES.length}: {STAGES[a.stage].label}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <Card padding="none" className="p-6">
        <p className="text-caption text-ink-muted">{selectedJob.company}</p>
        <h3 className="mt-1 text-h3 tracking-[-0.02em] leading-[1.2]">{selectedJob.title}</h3>
        <p className="mt-3 max-w-[68ch] text-small leading-[1.6]">{selected.note}</p>
        {selected.contractId && (
          <div className="mt-5">
            <Button leftIcon={<ShieldCheck />} onClick={() => onOpenCheck(selected.contractId as string)}>
              Cek risiko kontrak ini
            </Button>
          </div>
        )}
      </Card>

      {/* Style 8: scroll vertikal menggeser linimasa secara horizontal */}
      <ScrubTimeline key={selected.id} steps={steps} label={`Perjalanan lamaran: ${selectedJob.title}`} />
    </div>
  );
}