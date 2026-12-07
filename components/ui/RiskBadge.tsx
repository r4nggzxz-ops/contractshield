import type { HTMLAttributes } from 'react';
import { AlertTriangle, ShieldAlert, ShieldCheck, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';
import { icon, type RiskLevel } from '@/lib/design-tokens';

export type { RiskLevel };


export function riskLevelFromScore(score: number): RiskLevel {
  if (score >= 67) return 'high';
  if (score >= 34) return 'medium';
  return 'low';
}

export const riskMeta: Record<RiskLevel, { label: string; Icon: LucideIcon }> = {
  high: { label: 'Risiko tinggi', Icon: ShieldAlert },
  medium: { label: 'Peringatan', Icon: AlertTriangle },
  low: { label: 'Aman', Icon: ShieldCheck },
};

const appearanceStyles: Record<'soft' | 'outline' | 'dot', Record<RiskLevel, string>> = {
  soft: {
    high: 'border border-risk-high-line bg-risk-high-soft text-risk-high',
    medium: 'border border-risk-medium-line bg-risk-medium-soft text-risk-medium',
    low: 'border border-risk-low-line bg-risk-low-soft text-risk-low',
  },
  outline: {
    high: 'border border-risk-high-line bg-transparent text-risk-high',
    medium: 'border border-risk-medium-line bg-transparent text-risk-medium',
    low: 'border border-risk-low-line bg-transparent text-risk-low',
  },
  dot: {
    high: 'border border-transparent bg-transparent px-0 text-ink',
    medium: 'border border-transparent bg-transparent px-0 text-ink',
    low: 'border border-transparent bg-transparent px-0 text-ink',
  },
};

const dotStyles: Record<RiskLevel, string> = {
  high: 'bg-risk-high-underline',
  medium: 'bg-risk-medium-underline',
  low: 'bg-risk-low-underline',
};

const sizeStyles = {
  sm: { box: 'h-6 gap-1 px-2 text-caption', icon: 14 },
  md: { box: 'h-7 gap-1.5 px-3 text-small', icon: 16 },
} as const;

type RiskBadgeBase = {
  /** soft: latar tint. outline: hanya border. dot: titik kecil untuk baris tabel padat. */
  appearance?: 'soft' | 'outline' | 'dot';
  size?: 'sm' | 'md';
  /** Ikon mendampingi warna agar level tidak bergantung pada warna saja. */
  showIcon?: boolean;
  /** Mengganti label bawaan. */
  label?: string;
};

export type RiskBadgeProps = RiskBadgeBase &
  (
    | { level: RiskLevel; score?: number }
    | { level?: undefined; score: number }
  ) &
  Omit<HTMLAttributes<HTMLSpanElement>, 'children'>;

export function RiskBadge({
  level,
  score,
  appearance = 'soft',
  size = 'md',
  showIcon = true,
  label,
  className,
  ...props
}: RiskBadgeProps) {
  const resolved: RiskLevel = level !== undefined ? level : riskLevelFromScore(score as number);
  const { label: defaultLabel, Icon } = riskMeta[resolved];
  const dims = sizeStyles[size];

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center whitespace-nowrap rounded-full font-sans font-medium',
        dims.box,
        appearanceStyles[appearance][resolved],
        className,
      )}
      {...props}
    >
      {appearance === 'dot' ? (
        <span aria-hidden="true" className={cn('h-2 w-2 rounded-full', dotStyles[resolved])} />
      ) : showIcon ? (
        <Icon aria-hidden="true" size={dims.icon} strokeWidth={icon.strokeWidth} />
      ) : null}

      <span>{label ?? defaultLabel}</span>

      {score !== undefined ? (
        <>
          <span aria-hidden="true" className="mx-0.5 h-3 w-px bg-current opacity-30" />
          <span className="tabular-nums" aria-hidden="true">
            {score}
          </span>
          <span className="sr-only">, skor risiko {score} dari 100</span>
        </>
      ) : null}
    </span>
  );
}
