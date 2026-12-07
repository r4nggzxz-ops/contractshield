'use client';

import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { motion } from 'framer-motion';
import { DrawPath } from '@/components/motion/ScrollEffects';
import { cn } from '@/lib/cn';

const W = 640;
const H = 280;
const PAD = { left: 40, right: 16, top: 16, bottom: 32 };

interface LineChartProps {
  labels: string[];
  values: number[];
  domain: [number, number];
  ticks: number[];
  /** Nama metrik dan satuan untuk pembaca layar dan keterangan */
  name: string;
  unit: string;
  /** Kelas warna teks untuk garis, mis. "text-dash-emerald" */
  lineClassName: string;
  /** Kelas fill area, mis. "fill-dash-emerald/10" */
  areaClassName: string;
  dotClassName: string;
}

export function LineChart({ labels, values, domain, ticks, name, unit, lineClassName, areaClassName, dotClassName }: LineChartProps) {
  const [active, setActive] = useState(values.length - 1);
  const ref = useRef<SVGSVGElement>(null);

  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (values.length === 1 ? innerW / 2 : (i / (values.length - 1)) * innerW);
  const y = (v: number) => PAD.top + innerH - ((v - domain[0]) / (domain[1] - domain[0])) * innerH;

  const line = values.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  const area = `${line} L${x(values.length - 1).toFixed(1)} ${PAD.top + innerH} L${x(0).toFixed(1)} ${PAD.top + innerH} Z`;

  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const px = ((event.clientX - rect.left) / rect.width) * W;
    const ratio = (px - PAD.left) / innerW;
    setActive(Math.max(0, Math.min(values.length - 1, Math.round(ratio * (values.length - 1)))));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') setActive((i) => Math.max(0, i - 1));
    if (event.key === 'ArrowRight') setActive((i) => Math.min(values.length - 1, i + 1));
  };

  return (
    <div
      tabIndex={0}
      onKeyDown={onKeyDown}
      className="rounded-control focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
    >
      <p className="mb-4 flex items-baseline gap-2" aria-live="polite">
        <span className="text-h2 font-medium tracking-[-0.02em] leading-[1.2] tabular-nums">{values[active]}</span>
        <span className="text-small text-ink-muted">
          {unit}, {labels[active]}
        </span>
      </p>

      <svg
        ref={ref}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Grafik garis ${name}, ${labels[0]} sampai ${labels[labels.length - 1]}: dari ${values[0]} menjadi ${values[values.length - 1]} ${unit}. Gunakan panah kiri dan kanan untuk menelusuri.`}
        className={cn('block h-auto w-full touch-pan-y', lineClassName)}
        onPointerMove={onPointerMove}
        onPointerDown={onPointerMove}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} className="stroke-dash-border" strokeWidth={1} />
            <text x={PAD.left - 8} y={y(t) + 4} textAnchor="end" className="fill-ink-muted text-[11px]">
              {t}
            </text>
          </g>
        ))}
        {labels.map((label, i) => (
          <text key={label} x={x(i)} y={H - 8} textAnchor="middle" className={cn('text-[11px]', i === active ? 'fill-ink' : 'fill-ink-muted')}>
            {label}
          </text>
        ))}

        <motion.path
          d={area}
          className={areaClassName}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.8 }}
        />
        <DrawPath d={line} strokeWidth={2.5} />

        <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={PAD.top + innerH} className="stroke-ink-muted/50" strokeWidth={1} strokeDasharray="3 4" />
        <circle cx={x(active)} cy={y(values[active])} r={5} className={dotClassName} />
        <circle cx={x(active)} cy={y(values[active])} r={2} className="fill-dash-surface" />
      </svg>
    </div>
  );
}