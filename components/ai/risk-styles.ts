import type { RiskLevel } from '@/lib/design-tokens';

/** Class ditulis utuh supaya terdeteksi Tailwind. */
export const underlineClass: Record<RiskLevel, string> = {
  high: 'decoration-risk-high-underline',
  medium: 'decoration-risk-medium-underline',
  low: 'decoration-risk-low-underline',
};

export const barClass: Record<RiskLevel, string> = {
  high: 'bg-risk-high-underline',
  medium: 'bg-risk-medium-underline',
  low: 'bg-risk-low-underline',
};

export const verdict: Record<RiskLevel, string> = {
  high: 'Banyak risiko',
  medium: 'Perlu ditinjau',
  low: 'Aman ditandatangani',
};

export const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';