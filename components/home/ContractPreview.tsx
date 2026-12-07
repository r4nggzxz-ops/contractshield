'use client';

import { useEffect, useState } from 'react';
import { FileText, Pencil, RotateCcw } from 'lucide-react';
import { FadeSlide } from '@/components/motion/FadeSlide';
import { Button, Card, Icon, RiskBadge, riskLevelFromScore } from '@/components/ui';
import { cn } from '@/lib/cn';
import type { RiskLevel } from '@/lib/design-tokens';
import { clauses, findingOrder, scanOrder, type Clause } from '@/lib/mock/contract-sample';

const FIXED_RISK = 10;

/** Class ditulis utuh supaya terdeteksi Tailwind JIT. */
const underlineClass: Record<RiskLevel, string> = {
  high: 'decoration-risk-high-underline',
  medium: 'decoration-risk-medium-underline',
  low: 'decoration-risk-low-underline',
};
const barClass: Record<RiskLevel, string> = {
  high: 'bg-risk-high-underline',
  medium: 'bg-risk-medium-underline',
  low: 'bg-risk-low-underline',
};
const verdict: Record<RiskLevel, string> = {
  high: 'Banyak risiko',
  medium: 'Perlu ditinjau',
  low: 'Aman ditandatangani',
};

function ClauseText({ clause, highlighted, fixed }: { clause: Clause; highlighted: boolean; fixed: boolean }) {
  const { finding } = clause;
  if (fixed && finding) return <FadeSlide>{finding.fix}</FadeSlide>;
  if (!highlighted || !finding) return <>{clause.text}</>;

  const start = clause.text.indexOf(finding.flag);
  return (
    <>
      {clause.text.slice(0, start)}
      <span className={cn('underline decoration-[1.5px] underline-offset-4', underlineClass[riskLevelFromScore(clause.risk)])}>
        {finding.flag}
      </span>
      {clause.text.slice(start + finding.flag.length)}
    </>
  );
}

export function ContractPreview() {
  const [run, setRun] = useState(0);
  const [shown, setShown] = useState<string[]>([]);
  const [fixed, setFixed] = useState<Record<string, boolean>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Analisis berjalan otomatis: pasal berisiko ditandai satu per satu.
  useEffect(() => {
    setShown([]);
    setFixed({});
    setSelectedId(null);
    const timers = scanOrder.map((id, i) =>
      window.setTimeout(() => {
        setShown((s) => [...s, id]);
        if (i === scanOrder.length - 1) setSelectedId('p7');
      }, 900 + i * 650),
    );
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [run]);

  const done = shown.length === scanOrder.length;
  const riskOf = (c: Clause) => (fixed[c.id] ? FIXED_RISK : c.risk);
  const averageRisk = Math.round(clauses.reduce((sum, c) => sum + riskOf(c), 0) / clauses.length);
  const safety = 100 - averageRisk;
  const overall = riskLevelFromScore(averageRisk);
  const selected = clauses.find((c) => c.id === selectedId);

  return (
    <Card padding="none" className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2 md:px-6">
        <div className="flex min-w-0 items-center gap-2 text-small text-ink-muted">
          <Icon icon={FileText} size={16} className="shrink-0" />
          <span className="truncate">Perjanjian_Freelance_Desain_UI.pdf</span>
        </div>
        <Button variant="ghost" size="sm" leftIcon={<RotateCcw />} onClick={() => setRun((r) => r + 1)}>
          Ulangi analisis
        </Button>
      </div>

      <div className="grid lg:grid-cols-[1.35fr_1fr]">
        <div className="border-b border-line p-4 md:p-8 lg:border-b-0 lg:border-r">
          <p className="mb-6 text-small text-ink-muted">
            Perjanjian Kerja Freelance antara PT Arunika Kreatif dan Rina Kusuma
          </p>
          <div className="flex max-w-[68ch] flex-col gap-2">
            {clauses.map((clause) => {
              const flagged = Boolean(clause.finding) && shown.includes(clause.id);
              return (
                <button
                  key={clause.id}
                  type="button"
                  disabled={!flagged}
                  onClick={() => setSelectedId(clause.id)}
                  className={cn(
                    'block w-full rounded-control p-4 text-left transition-colors duration-200 ease-luxe disabled:cursor-default',
                    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus',
                    selectedId === clause.id
                      ? 'bg-surface-muted'
                      : flagged && 'hover:bg-surface-muted active:bg-surface-muted',
                  )}
                >
                  <span className="mb-1 block text-small font-semibold text-ink">
                    {clause.number}
                    <span className="ml-2 font-normal text-ink-muted">{clause.title}</span>
                  </span>
                  <span className="block text-document leading-[1.7] text-ink">
                    <ClauseText clause={clause} highlighted={flagged} fixed={Boolean(fixed[clause.id])} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-6 bg-surface-muted/50 p-4 md:p-8" aria-live="polite">
          <h3 className="text-h4 tracking-[-0.02em] leading-[1.2]">Analisis kontrak</h3>

          {!done ? (
            <div className="flex flex-col gap-3" aria-busy="true">
              <p className="text-small text-ink-muted">
                Membaca {clauses.length} pasal, {shown.length} temuan sejauh ini
              </p>
              {[70, 100, 85, 60].map((width) => (
                <div key={width} className="h-3 animate-pulse rounded-full bg-line" style={{ width: `${width}%` }} />
              ))}
            </div>
          ) : (
            <FadeSlide className="flex flex-col gap-6">
              <div>
                <p className="text-small text-ink-muted">Skor keamanan kontrak</p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-h1 tracking-[-0.02em] tabular-nums">{safety}</span>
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
              </div>

              <ul className="flex flex-col gap-2">
                {findingOrder.map((id) => {
                  const clause = clauses.find((c) => c.id === id);
                  if (!clause?.finding) return null;
                  return (
                    <li key={id}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(id)}
                        className={cn(
                          'flex min-h-11 w-full items-center justify-between gap-3 rounded-control border bg-surface px-3 py-2 text-left text-small transition-colors duration-200 ease-luxe',
                          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus',
                          selectedId === id ? 'border-accent' : 'border-line hover:border-line-strong active:border-line-strong',
                        )}
                      >
                        <span className="min-w-0">
                          <span className="block font-medium">{clause.finding.headline}</span>
                          <span className="text-caption text-ink-muted">{clause.number}</span>
                        </span>
                        <RiskBadge size="sm" level={fixed[id] ? 'low' : riskLevelFromScore(clause.risk)} />
                      </button>
                    </li>
                  );
                })}
              </ul>

              {selected?.finding && (
                <FadeSlide key={selected.id} className="flex flex-col gap-4 border-t border-line pt-6">
                  <p className="max-w-[68ch] text-small leading-[1.6]">{selected.finding.reason}</p>
                  {fixed[selected.id] ? (
                    <Button variant="secondary" size="sm" onClick={() => setFixed((f) => ({ ...f, [selected.id]: false }))}>
                      Urungkan perbaikan
                    </Button>
                  ) : (
                    <>
                      <p className="max-w-[68ch] rounded-control border border-line bg-surface p-3 text-small leading-[1.6] text-ink-muted">
                        {selected.finding.fix}
                      </p>
                      <Button leftIcon={<Pencil />} onClick={() => setFixed((f) => ({ ...f, [selected.id]: true }))}>
                        Terapkan perbaikan cerdas
                      </Button>
                    </>
                  )}
                </FadeSlide>
              )}
            </FadeSlide>
          )}
        </div>
      </div>
    </Card>
  );
}
