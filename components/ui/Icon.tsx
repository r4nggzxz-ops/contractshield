import type { LucideIcon } from 'lucide-react';
import { icon } from '@/lib/design-tokens';

interface IconProps {
  icon: LucideIcon;
  size?: number;
  className?: string;
}

/** Pembungkus ikon lucide: strokeWidth 1.5 selalu diterapkan dan ikon disembunyikan dari pembaca layar. */
export function Icon({ icon: Glyph, size = 18, className }: IconProps) {
  return <Glyph size={size} strokeWidth={icon.strokeWidth} aria-hidden="true" className={className} />;
}
