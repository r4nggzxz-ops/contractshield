import type { ReactNode } from 'react';
import { Wordmark } from '@/components/brand/Wordmark';
import { FadeSlide } from '@/components/motion/FadeSlide';

interface AuthSplitProps {
  quote: string;
  author: string;
  children: ReactNode;
}

/** Garis lengkung konsentris: visual arsitektural yang tenang, murni SVG. */
const arches = [0, 1, 2, 3, 4, 5].map((i) => {
  const r = 220 - i * 36;
  const x = 300 - r;
  return `M${x} 800V380A${r} ${r} 0 0 1 ${x + 2 * r} 380V800`;
});

export function AuthSplit({ quote, author, children }: AuthSplitProps) {
  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <section className="flex flex-col px-4 py-8 md:px-12">
        <Wordmark />
        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-12">
          {children}
        </div>
        <p className="text-caption text-ink-muted">
          ContractShield bukan pengganti nasihat hukum dari penasihat berlisensi.
        </p>
      </section>

      <aside className="relative hidden flex-col justify-end overflow-hidden border-l border-line bg-surface-muted p-12 lg:flex">
        <svg
          viewBox="0 0 600 800"
          preserveAspectRatio="xMidYMax slice"
          fill="none"
          stroke="currentColor"
          strokeWidth={1}
          className="pointer-events-none absolute inset-0 h-full w-full text-ink-muted/40"
          aria-hidden="true"
        >
          {arches.map((d) => (
            <path key={d} d={d} />
          ))}
        </svg>
        <FadeSlide key={quote} className="relative max-w-[32ch]">
          <figure>
            <blockquote className="text-h3 tracking-[-0.02em] leading-[1.25]">“{quote}”</blockquote>
            <figcaption className="mt-6 text-small text-ink-muted">{author}</figcaption>
          </figure>
        </FadeSlide>
      </aside>
    </main>
  );
}
