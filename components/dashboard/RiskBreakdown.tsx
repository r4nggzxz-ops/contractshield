import { DrawBar, DrawHairline } from '@/components/motion/ScrollEffects';
import { Card } from '@/components/ui';
import type { RiskLevel } from '@/lib/design-tokens';
import { findingStats } from '@/lib/mock/dashboard';

/** Class ditulis utuh supaya terdeteksi Tailwind. */
const fill: Record<RiskLevel, string> = {
  high: 'bg-dash-crimson',
  medium: 'bg-dash-ochre',
  low: 'bg-dash-emerald',
};
const levelLabel: Record<RiskLevel, string> = { high: 'Risiko tinggi', medium: 'Peringatan', low: 'Aman' };
const levels: RiskLevel[] = ['high', 'medium', 'low'];

export function RiskBreakdown() {
  const total = findingStats.reduce((sum, f) => sum + f.count, 0);
  const max = Math.max(...findingStats.map((f) => f.count));
  const byLevel = levels.map((level) => ({
    level,
    count: findingStats.filter((f) => f.level === level).reduce((sum, f) => sum + f.count, 0),
  }));

  return (
    <Card padding="none" className="h-full border-dash-border bg-dash-surface p-6 shadow-hairline md:p-8">
      <h2 className="text-h3 tracking-[-0.02em] leading-[1.2]">Rincian risiko</h2>
      <p className="mt-1 text-small text-ink-muted">{total} temuan di seluruh kontrak aktif</p>

      <DrawHairline className="mt-6 flex h-3 gap-0.5 overflow-hidden rounded-full bg-transparent">
        {byLevel.map(({ level, count }) => (
          <div key={level} className={fill[level]} style={{ width: `${(count / total) * 100}%` }} title={`${levelLabel[level]}: ${count}`} />
        ))}
      </DrawHairline>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-caption text-ink-muted">
        {byLevel.map(({ level, count }) => (
          <li key={level} className="flex items-center gap-2">
            <span aria-hidden="true" className={`h-2 w-2 rounded-full ${fill[level]}`} />
            {levelLabel[level]} {count}
          </li>
        ))}
      </ul>

      <ul className="mt-8 flex flex-col gap-5">
        {findingStats.map((finding, i) => (
          <li key={finding.label}>
            <div className="mb-2 flex items-baseline justify-between gap-3 text-small">
              <span className="font-medium">{finding.label}</span>
              <span className="tabular-nums text-ink-muted">{finding.count}</span>
            </div>
            <DrawBar value={(finding.count / max) * 100} label={`${finding.label}: ${finding.count} temuan`} trackClassName="bg-dash-border" fillClassName={fill[finding.level]} delay={0.08 * i} />
          </li>
        ))}
      </ul>
    </Card>
  );
}