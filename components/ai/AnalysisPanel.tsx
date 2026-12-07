'use client';

import { MessageSquare, PenLine, Undo2 } from 'lucide-react';
import { FadeSlide } from '@/components/motion/FadeSlide';
import { Button, Icon, RiskBadge, riskLevelFromScore } from '@/components/ui';
import { cn } from '@/lib/cn';
import { barClass, focusRing, verdict } from './risk-styles';
import type { ViewClause } from './types';

interface AnalysisPanelProps {
  clauses: ViewClause[];
  activeId: string;
  onSelect: (id: string) => void;
  onApply: (id: string) => void;
  onUndo: (id: string) => void;
  onAsk: (id: string) => void;
}

export function AnalysisPanel({ clauses, activeId, onSelect, onApply, onUndo, onAsk }: AnalysisPanelProps) {
  const averageRisk = Math.round(clauses.reduce((sum, c) => sum + c.risk, 0) / clauses.length);
  const safety = 100 - averageRisk;
  const overall = riskLevelFromScore(averageRisk);

  const findings = clauses.filter((c) => c.finding).sort((a, b) => b.baseRisk - a.baseRisk);
  const resolved = findings.filter((c) => c.edited).length;
  const active = clauses.find((c) => c.id === activeId) ?? clauses[0];
  const finding = active.finding;

  return (
    <div className="flex h-full flex-col gap-8 overflow-y-auto p-4 md:p-8">
      <div>
        <p className="text-small text-ink-muted">Skor keamanan kontrak</p>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-h1 tracking-[-0.02em] leading-[1.15] tabular-nums">{safety}</span>
          <span className="text-body text-ink-muted">/100</span>
          <span className="ml-auto">
            <RiskBadge level={overall} label={verdict[overall]} />
          </span>
        </div>
        <div className="mt-3 h-1 rounded-full bg-line">
          <div
            className={cn('h-1 rounded-full transition-all duration-300 ease-luxe', barClass[overall])}
            style={{ width: `${safety}%` }}
          />
        </div>
        <p className="mt-3 text-small text-ink-muted">
          {resolved} dari {findings.length} temuan sudah diperbaiki
        </p>
      </div>

      <section aria-labelledby="temuan">
        <h3 id="temuan" className="mb-3 text-small font-semibold">
          Temuan risiko
        </h3>
        <ul className="flex flex-col gap-2">
          {findings.map((clause) => (
            <li key={clause.id} className="flex gap-2">
              <button
                type="button"
                onClick={() => onSelect(clause.id)}
                aria-current={clause.id === activeId ? 'true' : undefined}
                className={cn(
                  'flex min-h-11 flex-1 items-center justify-between gap-3 rounded-control border bg-surface px-3 py-2 text-left text-small transition-colors duration-200 ease-luxe',
                  focusRing,
                  clause.id === activeId ? 'border-accent' : 'border-line hover:border-line-strong active:border-line-strong',
                )}
              >
                <span className="min-w-0">
                  <span className="block font-medium">{clause.finding?.headline}</span>
                  <span className="text-caption text-ink-muted">{clause.number}</span>
                </span>
                <RiskBadge size="sm" level={clause.edited ? 'low' : riskLevelFromScore(clause.baseRisk)} />
              </button>
              <button
                type="button"
                onClick={() => onAsk(clause.id)}
                aria-label={`Tanyakan ke AI tentang ${clause.number}`}
                title="Tanyakan ke AI"
                className={cn(
                  'flex h-11 w-11 shrink-0 items-center justify-center self-center rounded-control border border-line bg-surface text-ink-muted transition-colors duration-200 ease-luxe hover:border-line-strong hover:text-ink active:border-line-strong active:text-ink',
                  focusRing,
                )}
              >
                <Icon icon={MessageSquare} />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <FadeSlide key={active.id} className="flex flex-col gap-4 border-t border-line pt-6">
        <div>
          <p className="text-caption text-ink-muted">
            {active.number}, {active.title}
          </p>
          <h3 className="mt-1 text-h4 tracking-[-0.02em] leading-[1.2]">
            {finding ? finding.headline : 'Tidak ada temuan pada pasal ini'}
          </h3>
        </div>

        <p className="max-w-[68ch] text-small leading-[1.6]">
          {finding
            ? finding.reason
            : 'Isi pasal ini sejalan dengan praktik yang lazim. Anda tetap dapat menanyakannya ke AI bila ada kalimat yang membuat ragu.'}
        </p>

        {finding && !active.edited && (
          <div>
            <p className="mb-2 text-caption font-medium text-ink-muted">Usulan perbaikan</p>
            <p className="max-w-[68ch] rounded-control border border-line bg-surface p-3 text-small leading-[1.6] text-ink-muted">
              {finding.fix}
            </p>
          </div>
        )}

        {active.edited && (
          <p className="max-w-[68ch] rounded-control border border-risk-low-line bg-risk-low-soft p-3 text-small leading-[1.6] text-risk-low">
            Teks {active.number} di dokumen sudah diganti. Anda dapat mengurungkannya kapan saja.
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          {finding && !active.edited && (
            <Button leftIcon={<PenLine />} onClick={() => onApply(active.id)}>
              Terapkan Perbaikan Cerdas
            </Button>
          )}
          {active.edited && (
            <Button variant="secondary" leftIcon={<Undo2 />} onClick={() => onUndo(active.id)}>
              Urungkan perbaikan
            </Button>
          )}
          <Button variant="ghost" leftIcon={<MessageSquare />} onClick={() => onAsk(active.id)}>
            Tanyakan ke AI
          </Button>
        </div>
      </FadeSlide>
    </div>
  );
}