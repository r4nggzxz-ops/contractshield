import { cn } from '@/lib/cn';

const companies = ['Arunika Kreatif', 'NUSANTARA Logistik', 'Tirtamas Digital', 'Baruna Finance'];

export function SocialProof() {
  return (
    <section className="grid gap-12 border-t border-line py-16 lg:grid-cols-12">
      <figure className="lg:col-span-7">
        <blockquote className="max-w-[40ch] text-h3 tracking-[-0.02em] leading-[1.25]">
          “Dulu satu kontrak butuh dua hari bolak-balik dengan legal. Sekarang pasal berisikonya sudah ditandai
          sebelum sampai ke meja saya.”
        </blockquote>
        <figcaption className="mt-6 text-small text-ink-muted">
          Maya Prasetyo, Head of People, Arunika Kreatif
        </figcaption>
      </figure>
      <ul className="grid grid-cols-2 content-center gap-x-8 gap-y-6 text-h4 text-ink-muted/80 lg:col-span-5">
        {companies.map((name, i) => (
          <li key={name} className={cn('tracking-[-0.02em]', i % 2 ? 'font-semibold' : 'font-serif')}>
            {name}
          </li>
        ))}
      </ul>
    </section>
  );
}
