import { DrawBar, DrawHairline } from '@/components/motion/ScrollEffects';
import { Card } from '@/components/ui';
import { cn } from '@/lib/cn';
import { payments, type ProjectPayment } from '@/lib/mock/dashboard';

const statusStyle: Record<ProjectPayment['status'], string> = {
  paid: 'border-dash-emerald text-dash-forest',
  due: 'border-dash-ochre text-dash-ochre',
  pending: 'border-dash-border text-ink-muted',
};
const barFill: Record<ProjectPayment['status'], string> = {
  paid: 'bg-dash-emerald',
  due: 'bg-dash-ochre',
  pending: 'bg-dash-gold',
};

export function PaymentStatus() {
  return (
    <Card padding="none" className="border-dash-border bg-dash-surface p-6 shadow-hairline md:p-8">
      <h2 className="text-h3 tracking-[-0.02em] leading-[1.2]">Status pembayaran dan milestone</h2>
      <ul className="mt-6">
        {payments.map((p, i) => (
          <li key={p.id}>
            {i > 0 && <DrawHairline className="h-px bg-dash-border" delay={0.05 * i} />}
            <div className="grid gap-4 py-5 md:grid-cols-12 md:items-center md:gap-6">
              <div className="md:col-span-4">
                <p className="text-small font-medium">{p.project}</p>
                <p className="text-caption text-ink-muted">{p.freelancer}</p>
              </div>
              <div className="md:col-span-4">
                <div className="mb-2 flex justify-between text-caption tabular-nums text-ink-muted">
                  <span>
                    {p.paid} dari {p.total} milestone
                  </span>
                  <span>
                    {p.amountPaid} / {p.amountTotal}
                  </span>
                </div>
                <DrawBar value={(p.paid / p.total) * 100} label={`${p.project}: ${p.paid} dari ${p.total} milestone dibayar`} trackClassName="bg-dash-border" fillClassName={barFill[p.status]} />
              </div>
              <div className="md:col-span-4 md:justify-self-end">
                <span className={cn('inline-flex h-7 items-center whitespace-nowrap rounded-full border px-3 text-small font-medium', statusStyle[p.status])}>
                  {p.statusLabel}
                </span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}