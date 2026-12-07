import { DrawBar } from '@/components/motion/ScrollEffects';
import { cn } from '@/lib/cn';

/** Nada skor kecocokan. Sengaja tidak memakai warna risiko karena maknanya berbeda. */
export function matchTone(score: number): { label: string; fill: string } {
  if (score >= 80) return { label: 'Sangat cocok', fill: 'bg-accent' };
  if (score >= 60) return { label: 'Cukup cocok', fill: 'bg-focus' };
  return { label: 'Kurang cocok', fill: 'bg-line-strong' };
}

interface MatchScoreProps {
  score: number;
  /** Nama untuk label progress bar */
  name: string;
  className?: string;
}

export function MatchScore({ score, name, className }: MatchScoreProps) {
  const tone = matchTone(score);
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <span className="w-11 text-small font-semibold tabular-nums">{score}%</span>
      <DrawBar
        value={score}
        label={`Kecocokan AI ${name}: ${score} persen, ${tone.label}`}
        className="w-24 flex-1 md:flex-none"
        fillClassName={tone.fill}
      />
    </div>
  );
}