'use client';

import { useMemo, useState } from 'react';
import { Check, MapPin, Search } from 'lucide-react';
import { MatchScore } from '@/components/admin/MatchScore';
import { ScaleFocus } from '@/components/motion/ScrollEffects';
import { Button, Card, Icon, Input, RiskBadge } from '@/components/ui';
import { cn } from '@/lib/cn';
import type { Job } from '@/lib/mock/freelancer';

type ModeFilter = 'all' | Job['mode'];

const FILTERS: { id: ModeFilter; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'Remote', label: 'Remote' },
  { id: 'Hybrid', label: 'Hybrid' },
];

interface JobBoardProps {
  jobs: Job[];
  appliedJobIds: ReadonlySet<string>;
  onApply: (jobId: string) => void;
}

export function JobBoard({ jobs, appliedJobIds, onApply }: JobBoardProps) {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<ModeFilter>('all');

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobs
      .filter((j) => mode === 'all' || j.mode === mode)
      .filter((j) => !q || `${j.title} ${j.company} ${j.skills.join(' ')}`.toLowerCase().includes(q))
      .sort((a, b) => b.fit - a.fit);
  }, [jobs, query, mode]);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="w-full lg:max-w-[360px]">
          <Input
            label="Cari lowongan"
            hideLabel
            leftIcon={<Icon icon={Search} />}
            placeholder="Cari posisi, perusahaan, atau keahlian"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div role="group" aria-label="Filter mode kerja" className="flex gap-2">
          {FILTERS.map((f) => {
            const on = mode === f.id;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={on}
                onClick={() => setMode(f.id)}
                className={cn(
                  'inline-flex h-11 items-center rounded-full border bg-surface px-4 text-small font-medium transition-colors duration-200 ease-luxe',
                  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
                  on ? 'border-accent text-ink ring-1 ring-accent' : 'border-line-strong text-ink-muted hover:text-ink active:text-ink',
                )}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      <p className="max-w-[68ch] text-small leading-[1.6] text-ink-muted">
        Lowongan diurutkan menurut kecocokan dengan profil Anda. Label standar kontrak menilai kebiasaan perusahaan
        dalam menulis kontrak, sehingga Anda tahu apa yang perlu diperiksa sebelum melamar.
      </p>

      {visible.length === 0 ? (
        <Card padding="lg" className="flex flex-col items-start gap-4">
          <p className="max-w-[68ch] text-body leading-[1.6] text-ink-muted">Tidak ada lowongan yang cocok dengan pencarian ini.</p>
          <Button
            variant="secondary"
            onClick={() => {
              setQuery('');
              setMode('all');
            }}
          >
            Atur ulang filter
          </Button>
        </Card>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {visible.map((job) => {
            const applied = appliedJobIds.has(job.id);
            return (
              <li key={job.id}>
                {/* Style 7: kartu membesar halus saat mencapai zona fokus */}
                <ScaleFocus className="h-full">
                  <Card padding="none" className="flex h-full flex-col gap-5 p-6">
                    <div>
                      <h3 className="text-h4 tracking-[-0.02em] leading-[1.2]">{job.title}</h3>
                      <p className="mt-1 text-small text-ink-muted">{job.company}, {job.posted}</p>
                    </div>

                    <dl className="grid grid-cols-3 gap-3 text-small">
                      <div><dt className="text-caption text-ink-muted">Anggaran</dt><dd className="font-medium">{job.budget}</dd></div>
                      <div><dt className="text-caption text-ink-muted">Durasi</dt><dd className="font-medium">{job.duration}</dd></div>
                      <div>
                        <dt className="text-caption text-ink-muted">Lokasi</dt>
                        <dd className="flex items-center gap-1 font-medium"><Icon icon={MapPin} size={14} className="shrink-0" />{job.mode}</dd>
                      </div>
                    </dl>

                    <ul className="flex flex-wrap gap-1">
                      {job.skills.map((skill) => (
                        <li key={skill} className="rounded-full border border-line px-2 py-0.5 text-caption text-ink-muted">{skill}</li>
                      ))}
                    </ul>

                    <div className="mt-auto flex flex-col gap-4">
                      <MatchScore score={job.fit} name={job.title} />
                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                        <RiskBadge
                          size="sm"
                          level={job.fairness}
                          label={job.fairness === 'low' ? 'Standar kontrak adil' : 'Kontrak perlu dicek'}
                        />
                        {applied ? (
                          <span className="inline-flex min-h-11 items-center gap-2 text-small font-medium text-risk-low">
                            <Icon icon={Check} size={16} />
                            Sudah dilamar
                          </span>
                        ) : (
                          <Button size="sm" onClick={() => onApply(job.id)}>
                            Lamar
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card>
                </ScaleFocus>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}