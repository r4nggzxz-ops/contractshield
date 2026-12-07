import type { Metadata } from 'next';
import { DrawHairline, MaskReveal, StickyMorphHeader } from '@/components/motion/ScrollEffects';
import { AppShell } from '@/components/shell/AppShell';
import { SearchTrigger } from '@/components/shell/SearchTrigger';
import { NotificationFeed } from '@/components/workspace/NotificationFeed';
import { QuickActions } from '@/components/workspace/QuickActions';
import { RecentDocuments } from '@/components/workspace/RecentDocuments';
import { currentUser, notifications } from '@/lib/mock/workspace';

export const metadata: Metadata = { title: 'Workspace' };

export default function WorkspacePage() {
  return (
    <AppShell>
      <StickyMorphHeader>
        <span className="text-small font-medium text-ink-muted">Workspace</span>
        <SearchTrigger variant="compact" />
      </StickyMorphHeader>

      <div className="mx-auto max-w-[1200px] px-4 pb-16 md:px-8">
        <section className="pb-12 pt-12 md:pt-16">
          <h1 className="font-serif text-display font-normal tracking-[-0.02em] leading-[1.15]">
            <MaskReveal as="span">Selamat datang kembali,</MaskReveal>
            <MaskReveal as="span" delay={0.12}>
              {currentUser.firstName}.
            </MaskReveal>
          </h1>
          <MaskReveal as="p" delay={0.24} className="mt-6 max-w-[68ch] text-body-lg leading-[1.6] text-ink-muted">
            Ada {notifications.length} hal yang perlu perhatian Anda hari ini: lamaran baru, kontrak yang menunggu
            tanda tangan, dan satu pasal berisiko tinggi.
          </MaskReveal>
          <div className="mt-8 max-w-[640px]">
            <SearchTrigger />
          </div>
        </section>

        <DrawHairline />

        <section className="py-12" aria-labelledby="aksi-cepat">
          <h2 id="aksi-cepat" className="mb-6 text-h3 tracking-[-0.02em] leading-[1.2]">
            Akses cepat
          </h2>
          <QuickActions />
        </section>

        <div className="grid gap-12 pb-8 lg:grid-cols-12 lg:gap-8">
          <section className="lg:col-span-7" aria-labelledby="dokumen-terbaru">
            <h2 id="dokumen-terbaru" className="mb-6 text-h3 tracking-[-0.02em] leading-[1.2]">
              Dokumen terbaru
            </h2>
            <RecentDocuments />
          </section>
          <section className="lg:col-span-5" aria-labelledby="perlu-perhatian">
            <h2 id="perlu-perhatian" className="mb-6 text-h3 tracking-[-0.02em] leading-[1.2]">
              Perlu perhatian
            </h2>
            <NotificationFeed />
          </section>
        </div>
      </div>
    </AppShell>
  );
}