import { DrawBar, ParallaxDepth } from '@/components/motion/ScrollEffects';
import { kpis } from '@/lib/mock/dashboard';

/** Kedalaman berbeda per kartu memberi efek parallax arsitektural saat scroll. */
const depth = [6, 12, 9, 15];

export function KpiCards() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {kpis.map((kpi, i) => (
        <li key={kpi.id}>
          <ParallaxDepth distance={depth[i]} className="h-full">
            <article className="flex h-full flex-col gap-4 rounded-card border border-dash-border bg-dash-surface p-6 shadow-hairline">
              <p className="text-small font-medium text-ink-muted">{kpi.label}</p>
              <p className="flex items-baseline gap-2">
                <span className="text-h1 font-medium tracking-[-0.02em] leading-[1.15] tabular-nums text-ink">{kpi.value}</span>
                {kpi.suffix && <span className="text-small text-ink-muted">{kpi.suffix}</span>}
              </p>
              <DrawBar value={kpi.progress} label={kpi.progressLabel} trackClassName="bg-dash-border" fillClassName={kpi.barClass} delay={0.1 * i} />
              <p className="max-w-[68ch] text-small leading-[1.55] text-ink-muted">{kpi.note}</p>
            </article>
          </ParallaxDepth>
        </li>
      ))}
    </ul>
  );
}