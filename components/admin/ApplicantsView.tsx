'use client';

import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Search } from 'lucide-react';
import { StaggerItem, StaggerList } from '@/components/motion/ScrollEffects';
import { Button, Card, Icon, Input } from '@/components/ui';
import { cn } from '@/lib/cn';
import type { Applicant, ApplicantStatus } from '@/lib/mock/admin';
import { MatchScore } from './MatchScore';
import { StatusBadge } from './StatusBadge';

type Filter = 'all' | ApplicantStatus;

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'new', label: 'Baru' },
  { id: 'shortlisted', label: 'Shortlist' },
  { id: 'contract', label: 'Kontrak' },
  { id: 'rejected', label: 'Ditolak' },
];

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

interface ApplicantsViewProps {
  applicants: Applicant[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function ApplicantsView({ applicants, selectedId, onSelect }: ApplicantsViewProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [descending, setDescending] = useState(true);

  const counts = useMemo(() => {
    const byStatus = (s: ApplicantStatus) => applicants.filter((a) => a.status === s).length;
    return { all: applicants.length, new: byStatus('new'), shortlisted: byStatus('shortlisted'), contract: byStatus('contract'), rejected: byStatus('rejected') };
  }, [applicants]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return applicants
      .filter((a) => (filter === 'all' || a.status === filter) && (!q || `${a.name} ${a.role} ${a.skills.join(' ')}`.toLowerCase().includes(q)))
      .sort((a, b) => (descending ? b.match - a.match : a.match - b.match));
  }, [applicants, query, filter, descending]);

  const resetFilters = () => {
    setQuery('');
    setFilter('all');
  };

  return (
    <div className="flex flex-col gap-8">
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          ['Total pelamar', counts.all],
          ['Belum ditinjau', counts.new],
          ['Shortlist', counts.shortlisted],
          ['Kontrak dibuat', counts.contract],
        ].map(([label, value]) => (
          <Card key={label} padding="sm">
            <dt className="text-small text-ink-muted">{label}</dt>
            <dd className="mt-1 text-h2 font-medium tracking-[-0.02em] leading-[1.2] tabular-nums">{value}</dd>
          </Card>
        ))}
      </dl>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="w-full lg:max-w-[360px]">
          <Input
            label="Cari pelamar"
            hideLabel
            leftIcon={<Icon icon={Search} />}
            placeholder="Cari nama, posisi, atau keahlian"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div role="group" aria-label="Filter status" className="flex flex-wrap gap-2">
          {FILTERS.map((f) => {
            const on = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={on}
                onClick={() => setFilter(f.id)}
                className={cn(
                  'inline-flex h-11 items-center gap-2 rounded-full border bg-surface px-4 text-small font-medium transition-colors duration-200 ease-luxe',
                  focusRing,
                  on ? 'border-accent text-ink ring-1 ring-accent' : 'border-line-strong text-ink-muted hover:text-ink active:text-ink',
                )}
              >
                {f.label}
                <span className="tabular-nums text-ink-muted">{counts[f.id]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {visible.length === 0 ? (
        <Card padding="lg" className="flex flex-col items-start gap-4">
          <p className="max-w-[68ch] text-body leading-[1.6] text-ink-muted">Tidak ada pelamar yang cocok dengan pencarian atau filter ini.</p>
          <Button variant="secondary" onClick={resetFilters}>
            Atur ulang filter
          </Button>
        </Card>
      ) : (
        <>
          {/* Tabel (desktop). Style 3: baris masuk bergantian. */}
          <Card padding="none" className="hidden overflow-hidden md:block">
            <table className="w-full text-left">
              <caption className="sr-only">Daftar pelamar freelance, diurutkan menurut AI Match Score</caption>
              <thead>
                <tr className="border-b border-line text-caption text-ink-muted">
                  <th scope="col" className="py-3 pl-6 pr-4 font-medium">Pelamar</th>
                  <th scope="col" className="px-4 py-3 font-medium" aria-sort={descending ? 'descending' : 'ascending'}>
                    <button
                      type="button"
                      onClick={() => setDescending((d) => !d)}
                      className={cn('inline-flex min-h-11 items-center gap-1 rounded-control font-medium hover:text-ink active:text-ink', focusRing)}
                    >
                      AI Match
                      <Icon icon={descending ? ArrowDown : ArrowUp} size={14} />
                    </button>
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">Keahlian</th>
                  <th scope="col" className="px-4 py-3 font-medium">Tarif</th>
                  <th scope="col" className="py-3 pl-4 pr-6 font-medium">Status</th>
                </tr>
              </thead>
              <StaggerList as="tbody" className="divide-y divide-line">
                {visible.map((a) => (
                  <StaggerItem
                    as="tr"
                    key={a.id}
                    onClick={() => onSelect(a.id)}
                    className={cn(
                      'cursor-pointer transition-colors duration-200 ease-luxe hover:bg-surface-muted active:bg-surface-muted',
                      a.id === selectedId && 'bg-surface-muted',
                    )}
                  >
                    <td className="py-4 pl-6 pr-4">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelect(a.id);
                        }}
                        aria-haspopup="dialog"
                        className={cn('rounded-control text-left', focusRing)}
                      >
                        <span className="block text-small font-medium">{a.name}</span>
                        <span className="block text-caption text-ink-muted">{a.role}, {a.city}</span>
                      </button>
                    </td>
                    <td className="px-4 py-4">
                      <MatchScore score={a.match} name={a.name} />
                    </td>
                    <td className="px-4 py-4">
                      <ul className="flex max-w-[260px] flex-wrap gap-1">
                        {a.skills.slice(0, 3).map((skill) => (
                          <li key={skill} className="rounded-full border border-line px-2 py-0.5 text-caption text-ink-muted">{skill}</li>
                        ))}
                      </ul>
                    </td>
                    <td className="px-4 py-4 text-small tabular-nums text-ink-muted">{a.rate}</td>
                    <td className="py-4 pl-4 pr-6"><StatusBadge status={a.status} /></td>
                  </StaggerItem>
                ))}
              </StaggerList>
            </table>
          </Card>

          {/* Kartu (mobile) */}
          <StaggerList as="ul" className="flex flex-col gap-3 md:hidden">
            {visible.map((a) => (
              <StaggerItem as="li" key={a.id}>
                <button
                  type="button"
                  onClick={() => onSelect(a.id)}
                  aria-haspopup="dialog"
                  className={cn(
                    'flex w-full flex-col gap-3 rounded-card border bg-surface p-4 text-left transition-colors duration-200 ease-luxe active:bg-surface-muted',
                    focusRing,
                    a.id === selectedId ? 'border-accent' : 'border-line',
                  )}
                >
                  <span className="flex items-start justify-between gap-3">
                    <span>
                      <span className="block text-small font-medium">{a.name}</span>
                      <span className="block text-caption text-ink-muted">{a.role}, {a.city}</span>
                    </span>
                    <StatusBadge status={a.status} />
                  </span>
                  <MatchScore score={a.match} name={a.name} />
                  <span className="text-caption text-ink-muted">{a.rate}, melamar {a.applied.toLowerCase()}</span>
                </button>
              </StaggerItem>
            ))}
          </StaggerList>
        </>
      )}
    </div>
  );
}