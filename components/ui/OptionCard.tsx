import { cn } from '@/lib/cn';

interface OptionCardProps {
  name: string;
  label: string;
  note: string;
  checked: boolean;
  onChange: () => void;
}

/** Pilihan tunggal berbentuk kartu. Memakai input radio asli, jadi keyboard dan pembaca layar tetap bekerja. */
export function OptionCard({ name, label, note, checked, onChange }: OptionCardProps) {
  return (
    <label className="block cursor-pointer">
      <input type="radio" name={name} checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        className={cn(
          'block min-h-11 rounded-control border border-line-strong bg-surface p-3 transition-colors duration-200 ease-luxe',
          'hover:border-ink-muted active:border-ink-muted',
          'peer-checked:border-accent peer-checked:ring-1 peer-checked:ring-accent',
          'peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus',
          'peer-disabled:cursor-not-allowed',
        )}
      >
        <span className="block text-small font-medium">{label}</span>
        <span className="block max-w-[68ch] text-caption leading-[1.55] text-ink-muted">{note}</span>
      </span>
    </label>
  );
}