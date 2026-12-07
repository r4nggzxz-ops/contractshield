'use client';

import { useState } from 'react';
import { Card } from '@/components/ui';
import { cn } from '@/lib/cn';
import { metrics, months, type MetricKey } from '@/lib/mock/dashboard';
import { LineChart } from './LineChart';

const metricStyles: Record<MetricKey, { line: string; area: string; dot: string }> = {
  contracts: { line: 'text-dash-emerald', area: 'fill-dash-emerald/10', dot: 'fill-dash-emerald' },
  risk: { line: 'text-dash-ochre', area: 'fill-dash-ochre/10', dot: 'fill-dash-ochre' },
};

const ranges = [
  { id: 6, label: '6 bulan' },
  { id: 12, label: '12 bulan' },
] as const;

function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-1 rounded-control border border-dash-border bg-surface-muted p-1">
      {options.map((option) => {
        const on = option.id === value;
        return (
          <button
            key={String(option.id)}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(option.id)}
            className={cn(
              'h-9 rounded-control border px-3 text-small font-medium transition-colors duration-200 ease-luxe coarse:h-11',
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus',
              on ? 'border-dash-border bg-dash-surface text-ink' : 'border-transparent text-ink-muted hover:text-ink active:text-ink',
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function TrendPanel() {
  const [metricKey, setMetricKey] = useState<MetricKey>('contracts');
  const [range, setRange] = useState<6 | 12>(12);
  const metric = metrics[metricKey];
  const style = metricStyles[metricKey];

  return (
    <Card padding="none" className="border-dash-border bg-dash-surface p-6 shadow-hairline md:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-h3 tracking-[-0.02em] leading-[1.2]">Tren portofolio</h2>
        <div className="flex flex-wrap gap-2">
          <Segmented
            label="Metrik"
            value={metricKey}
            onChange={setMetricKey}
            options={[
              { id: 'contracts', label: 'Kontrak aktif' },
              { id: 'risk', label: 'Skor risiko' },
            ]}
          />
          <Segmented label="Rentang" value={range} onChange={setRange} options={ranges} />
        </div>
      </div>
      <LineChart
        key={`${metricKey}-${range}`}
        labels={months.slice(-range)}
        values={metric.values.slice(-range)}
        domain={metric.domain}
        ticks={metric.ticks}
        name={metric.label}
        unit={metric.unit}
        lineClassName={style.line}
        areaClassName={style.area}
        dotClassName={style.dot}
      />
    </Card>
  );
}