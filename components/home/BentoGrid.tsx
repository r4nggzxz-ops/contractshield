import type { ReactNode } from 'react';
import { Card, RiskBadge } from '@/components/ui';
import { cn } from '@/lib/cn';

const applicants = [
  { name: 'Rina Kusuma', role: 'UI Designer', match: 92 },
  { name: 'Dimas Pratama', role: 'Front-End Developer', match: 87 },
  { name: 'Salsabila Nur', role: 'Penulis Teknis', match: 74 },
];

const parameters = [
  { label: 'Durasi', value: '3 bulan' },
  { label: 'Nilai kontrak', value: 'Rp48.000.000' },
  { label: 'Hak kekayaan intelektual', value: 'Dialihkan setelah lunas' },
];

function BentoCard({ title, className, children }: { title: string; className?: string; children: ReactNode }) {
  return (
    <Card padding="none" className={cn('p-6 md:p-8', className)}>
      <h3 className="mb-2 text-h4 tracking-[-0.02em] leading-[1.2]">{title}</h3>
      {children}
    </Card>
  );
}

export function BentoGrid() {
  return (
    <section aria-labelledby="fitur" className="pb-24">
      <h2
        id="fitur"
        className="mb-8 max-w-[24ch] text-h2 tracking-[-0.02em] leading-[1.2] md:text-h1 md:leading-[1.15]"
      >
        Satu ruang kerja untuk HRD dan freelancer.
      </h2>
      <div className="grid gap-4 lg:grid-cols-6">
        <BentoCard title="Analisis risiko per pasal" className="lg:col-span-4">
          <p className="mb-6 max-w-[68ch] text-small leading-[1.6] text-ink-muted">
            Setiap klausul diberi tingkat risiko beserta alasan singkat dan usulan kalimat pengganti, jadi Anda tahu
            apa yang perlu dinegosiasikan.
          </p>
          <div className="flex flex-wrap gap-2">
            <RiskBadge level="high" label="Pengalihan IP" />
            <RiskBadge level="high" label="Non-compete 24 bulan" />
            <RiskBadge level="medium" label="Net-30" />
            <RiskBadge level="low" label="Batas revisi" />
          </div>
        </BentoCard>

        <BentoCard title="Skrining pelamar" className="lg:col-span-2">
          <ul className="mt-4 flex flex-col gap-4">
            {applicants.map((a) => (
              <li key={a.name}>
                <div className="flex items-baseline justify-between text-small">
                  <span className="font-medium">{a.name}</span>
                  <span className="tabular-nums text-ink-muted">{a.match}%</span>
                </div>
                <p className="text-caption text-ink-muted">{a.role}</p>
                <div className="mt-2 h-1 rounded-full bg-line">
                  <div className="h-1 rounded-full bg-accent" style={{ width: `${a.match}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </BentoCard>

        <BentoCard title="Kontrak pintar dari parameter proyek" className="lg:col-span-6">
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {parameters.map((p) => (
              <div key={p.label} className="rounded-control border border-line bg-surface-muted p-4">
                <p className="text-caption text-ink-muted">{p.label}</p>
                <p className="text-body font-medium">{p.value}</p>
              </div>
            ))}
          </div>
        </BentoCard>
      </div>
    </section>
  );
}
