import Link from 'next/link';
import { BentoGrid } from '@/components/home/BentoGrid';
import { ContractPreview } from '@/components/home/ContractPreview';
import { CtaSection } from '@/components/home/CtaSection';
import { IntroSplash } from '@/components/home/IntroSplash';
import { SiteFooter } from '@/components/home/SiteFooter';
import { SiteHeader } from '@/components/home/SiteHeader';
import { SocialProof } from '@/components/home/SocialProof';
import { buttonStyles } from '@/components/ui';

export default function HomePage() {
  return (
    <>
      <IntroSplash />
      <SiteHeader />
      <main className="mx-auto max-w-[1200px] px-4 md:px-8">
        <section className="grid gap-8 pb-12 pt-12 md:pt-20 lg:grid-cols-12 lg:items-end lg:gap-12">
          <h1 className="font-serif text-display tracking-[-0.02em] leading-[1.15] lg:col-span-7">
            Pahami setiap pasal sebelum Anda menandatangani.
          </h1>
          <div className="flex flex-col items-start gap-6 lg:col-span-5">
            <p className="max-w-[68ch] text-body-lg leading-[1.6] text-ink-muted">
              ContractShield membaca kontrak kerja freelance, menandai pasal yang merugikan, lalu menulis ulang
              klausulnya dalam satu klik. HRD menyaring pelamar lebih cepat, freelancer menandatangani dengan tenang.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/register" className={buttonStyles({ size: 'lg' })}>
                Mulai analisis kontrak
              </Link>
              <Link href="/login" className={buttonStyles({ variant: 'secondary', size: 'lg' })}>
                Masuk
              </Link>
            </div>
          </div>
        </section>

        <section aria-label="Pratinjau analisis kontrak" className="pb-24">
          <ContractPreview />
        </section>

        <BentoGrid />
        <SocialProof />
        <CtaSection />
      </main>
      <SiteFooter />
    </>
  );
}