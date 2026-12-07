import type { ReactNode } from 'react';
import { ShieldCheck } from 'lucide-react';
import { FadeSlide } from '@/components/motion/FadeSlide';
import { Icon } from './Icon';

/** Pesan sukses dengan warna semantik "aman". */
export function Notice({ children }: { children: ReactNode }) {
  return (
    <FadeSlide
      role="status"
      className="flex gap-3 rounded-control border border-risk-low-line bg-risk-low-soft p-4 text-small leading-[1.6] text-risk-low"
    >
      <Icon icon={ShieldCheck} className="mt-0.5 shrink-0" />
      <div>{children}</div>
    </FadeSlide>
  );
}
