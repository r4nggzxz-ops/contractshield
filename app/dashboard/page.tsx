import type { Metadata } from 'next';
import { KpiCards } from '@/components/dashboard/KpiCards';
import { PaymentStatus } from '@/components/dashboard/PaymentStatus';
import { RiskBreakdown } from '@/components/dashboard/RiskBreakdown';
import { TrendPanel } from '@/components/dashboard/TrendPanel';
import { StickyMorphHeader } from '@/components/motion/ScrollEffects';
import { AppShell } from '@/components/shell/AppShell';
import { SearchTrigger } from '@/components/shell/SearchTrigger';

export const metadata: Metadata = { title: 'Dashboard' };

export default function DashboardPage() {
  return (
    <AppShell>
      <StickyMorphHeader className="border-dash-band-line bg-dash-band text-dash-band-foreground">
        <span className="text-small font-medium">Dashboard</span>
        <SearchTrigger variant="compact" className="border-dash-band-line/40 bg-transparent text-dash-band-foreground/80 hover:text-dash-band-foreground" />
      </StickyMorphHeader>

      {/* Hero KPI Band */}
      <section className="border-b border-dash-band-line bg-dash-band pb-40 pt-12 text-dash-band-foreground md:pt-16">
        <div className="mx-auto max-w-[1200px] px-4 md:px-8">
          <p className="text-small text-dash-gold">November 2026</p>
          <h1 className="mt-3 max-w-[18ch] font-serif text-h1 font-normal tracking-[-0.02em] leading-[1.15] md:text-display">
            Kondisi kontrak Anda bulan ini.
          </h1>
          <p className="mt-6 max-w-[68ch] text-body-lg leading-[1.6] text-dash-band-foreground/70">
            Risiko rata-rata terus turun sementara jumlah kontrak aktif bertambah. Satu milestone jatuh tempo pekan
            ini dan dua pelamar menunggu keputusan.
          </p>
        </div>
      </section>

      <div className="relative mx-auto -mt-28 max-w-[1200px] px-4 md:px-8">
        <KpiCards />
      </div>

      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-4 pb-16 pt-12 md:px-8">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <TrendPanel />
          </div>
          <RiskBreakdown />
        </div>
        <PaymentStatus />
      </div>
    </AppShell>
  );
}