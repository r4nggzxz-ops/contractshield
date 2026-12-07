'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { BookOpenCheck, Check, Copy, Download, Send } from 'lucide-react';
import { Button, Checkbox, Icon, Input, OptionCard, RiskBadge, Tabs } from '@/components/ui';
import { activeRuleCount } from '@/lib/admin/playbook';
import { cn } from '@/lib/cn';
import {
  buildContractDraft,
  draftToText,
  formatRupiah,
  generatorDefaults,
  ipOptions,
  paymentOptions,
  reviewDraft,
  type GeneratorParams,
  type PaymentTerm,
  type ReviewItem,
} from '@/lib/ai/generator';
import type { Playbook } from '@/lib/mock/admin';
import type { CheckFinding } from '@/lib/mock/freelancer';
import { paymentTermFromPlaybook, useContractShield } from '@/lib/store/ContractShieldContext';

const MOBILE_TABS = [
  { id: 'form', label: 'Parameter' },
  { id: 'preview', label: 'Pratinjau' },
] as const;

const PAYMENT_DAYS: Record<PaymentTerm, number> = {
  net7: 7,
  net14: 14,
  net30: 30,
  milestone: 14,
};

function Fieldset({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-small font-medium">{legend}</legend>
      {children}
    </fieldset>
  );
}

function applyPlaybookToParams(base: GeneratorParams, playbook: Playbook): GeneratorParams {
  return {
    ...base,
    payment: playbook.payment.enabled ? paymentTermFromPlaybook(playbook.payment.maxNetDays) : base.payment,
    ip: playbook.ip.enabled ? playbook.ip.model : base.ip,
    nda: playbook.confidentiality.enabled,
    revisionLimit: playbook.revisions.enabled,
  };
}

export function GeneratorPanel() {
  const { playbook, generatorSeed, sendDraftToVault } = useContractShield();

  const [params, setParams] = useState<GeneratorParams>(() => applyPlaybookToParams(generatorDefaults, playbook));
  const [monthsText, setMonthsText] = useState(String(generatorDefaults.months));
  const [valueText, setValueText] = useState(formatRupiah(generatorDefaults.value).replace('Rp', ''));
  const [mobileTab, setMobileTab] = useState<'form' | 'preview'>('form');
  const [status, setStatus] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    setParams((prev) => applyPlaybookToParams(prev, playbook));
  }, [playbook]);

  useEffect(() => {
    if (!generatorSeed) return;
    setParams((prev) =>
      applyPlaybookToParams(
        {
          ...prev,
          company: generatorSeed.company,
          freelancer: generatorSeed.freelancer,
          project: generatorSeed.project,
          value: generatorSeed.value ?? prev.value,
        },
        playbook,
      ),
    );
    if (generatorSeed.value) {
      setValueText(formatRupiah(generatorSeed.value).replace('Rp', ''));
    }
    setStatus(`Parameter diisi otomatis untuk ${generatorSeed.freelancer} sesuai Company Playbook.`);
  }, [generatorSeed]);

  const set = <K extends keyof GeneratorParams>(key: K, value: GeneratorParams[K]) =>
    setParams((p) => ({ ...p, [key]: value }));

  const errors = {
    company: params.company.trim() ? undefined : 'Masukkan nama perusahaan.',
    freelancer: params.freelancer.trim() ? undefined : 'Masukkan nama freelancer.',
    project: params.project.trim() ? undefined : 'Masukkan nama proyek.',
    months: params.months >= 1 && params.months <= 24 ? undefined : 'Durasi harus 1 sampai 24 bulan.',
    value: params.value > 0 ? undefined : 'Nilai kontrak harus lebih dari nol.',
  };
  const invalid = Object.values(errors).some(Boolean);

  const draft = buildContractDraft(params);
  const activePlaybookRules = activeRuleCount(playbook);

  const review: ReviewItem[] = useMemo(() => {
    const base = reviewDraft(params);
    return base.map((item) => {
      if (item.label === 'Termin pembayaran' && playbook.payment.enabled) {
        if (PAYMENT_DAYS[params.payment] > playbook.payment.maxNetDays) {
          return {
            label: item.label,
            level: 'high',
            note: `Melebihi batas Company Playbook (maksimum Net-${playbook.payment.maxNetDays}).`,
          };
        }
      }
      if (item.label === 'Hak kekayaan intelektual' && playbook.ip.enabled) {
        if (params.ip !== playbook.ip.model) {
          const expected = ipOptions.find((o) => o.id === playbook.ip.model)?.label ?? playbook.ip.model;
          return {
            label: item.label,
            level: 'medium',
            note: `Berbeda dari standar Company Playbook (${expected}).`,
          };
        }
      }
      if (item.label === 'Batas revisi' && playbook.revisions.enabled && !params.revisionLimit) {
        return {
          label: item.label,
          level: 'high',
          note: `Company Playbook mewajibkan batas revisi (maks. ${playbook.revisions.maxRounds} putaran).`,
        };
      }
      if (item.label === 'Kerahasiaan' && playbook.confidentiality.enabled && !params.nda) {
        return {
          label: item.label,
          level: 'high',
          note: `Company Playbook mewajibkan klausul kerahasiaan (${playbook.confidentiality.yearsAfter} tahun).`,
        };
      }
      return item;
    });
  }, [params, playbook]);

  const announce = (message: string) => {
    setStatus(message);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus(null), 3200);
  };

  const syncPlaybookNow = () => {
    setParams((prev) => applyPlaybookToParams(prev, playbook));
    announce('Parameter diselaraskan dengan aturan Company Playbook aktif.');
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(draftToText(params));
      announce('Draf tersalin ke clipboard.');
    } catch {
      announce('Tidak dapat menyalin otomatis. Pilih teks lalu salin secara manual.');
    }
  };

  const download = () => {
    const blob = new Blob([draftToText(params)], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Perjanjian_${params.freelancer.trim().replace(/\s+/g, '_') || 'Freelance'}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    announce('Draf diunduh sebagai berkas teks.');
  };

  const sendToVault = () => {
    const findings: CheckFinding[] = review
      .filter((r) => r.level !== 'low')
      .map((r, i) => ({
        id: `gen-f-${i}`,
        clause: r.label,
        level: r.level,
        headline: r.label,
        meaning: r.note,
        ask: `Sesuaikan ${r.label.toLowerCase()} dengan standar Company Playbook sebelum penandatanganan.`,
      }));
    sendDraftToVault(params, findings);
    announce(`Draf dikirim ke Brankas Freelancer (${params.freelancer.trim()}).`);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-line p-3 lg:hidden">
        <Tabs tabs={MOBILE_TABS} value={mobileTab} onChange={setMobileTab} label="Bagian generator" idBase="gen" />
      </div>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(360px,440px)_1fr]">
        {/* Form parameter */}
        <form
          onSubmit={(e) => e.preventDefault()}
          noValidate
          className={cn(
            'min-h-0 flex-col gap-6 overflow-y-auto border-line p-4 md:p-8 lg:flex lg:border-r',
            mobileTab === 'form' ? 'flex' : 'hidden',
          )}
        >
          <div className="flex flex-col gap-3">
            <div>
              <h2 className="text-h3 tracking-[-0.02em] leading-[1.2]">Parameter proyek</h2>
              <p className="mt-1 max-w-[68ch] text-small leading-[1.6] text-ink-muted">
                Draf di sebelah diperbarui setiap kali Anda mengubah isian.
              </p>
            </div>
            <div className="flex items-center justify-between gap-2 rounded-control border border-line bg-surface-muted/50 px-3 py-2">
              <span className="flex items-center gap-2 text-caption text-ink-muted">
                <Icon icon={BookOpenCheck} size={14} className="shrink-0 text-ink" />
                Tersinkron dengan Playbook ({activePlaybookRules} aturan aktif)
              </span>
              <button
                type="button"
                onClick={syncPlaybookNow}
                className="text-caption font-medium text-ink underline-offset-4 hover:underline"
              >
                Terapkan
              </button>
            </div>
          </div>

          <Input label="Nama perusahaan" value={params.company} onChange={(e) => set('company', e.target.value)} error={errors.company} />
          <Input label="Nama freelancer" value={params.freelancer} onChange={(e) => set('freelancer', e.target.value)} error={errors.freelancer} />
          <Input label="Nama proyek" value={params.project} onChange={(e) => set('project', e.target.value)} error={errors.project} />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Durasi (bulan)"
              type="number"
              inputMode="numeric"
              min={1}
              max={24}
              value={monthsText}
              onChange={(e) => {
                setMonthsText(e.target.value);
                set('months', parseInt(e.target.value, 10) || 0);
              }}
              error={errors.months}
            />
            <Input
              label="Nilai kontrak (Rp)"
              inputMode="numeric"
              value={valueText}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, '');
                const n = digits ? parseInt(digits, 10) : 0;
                setValueText(n ? formatRupiah(n).replace('Rp', '') : '');
                set('value', n);
              }}
              error={errors.value}
            />
          </div>

          <Fieldset legend="Termin pembayaran">
            <div className="grid gap-2 sm:grid-cols-2">
              {paymentOptions.map((o) => (
                <OptionCard key={o.id} name="payment" label={o.label} note={o.note} checked={params.payment === o.id} onChange={() => set('payment', o.id)} />
              ))}
            </div>
          </Fieldset>

          <Fieldset legend="Hak kekayaan intelektual">
            <div className="flex flex-col gap-2">
              {ipOptions.map((o) => (
                <OptionCard key={o.id} name="ip" label={o.label} note={o.note} checked={params.ip === o.id} onChange={() => set('ip', o.id)} />
              ))}
            </div>
          </Fieldset>

          <Fieldset legend="Klausul tambahan">
            <Checkbox checked={params.nda} onChange={(e) => set('nda', e.target.checked)}>
              Sertakan klausul kerahasiaan
            </Checkbox>
            <Checkbox checked={params.revisionLimit} onChange={(e) => set('revisionLimit', e.target.checked)}>
              Batasi revisi pada dua putaran
            </Checkbox>
          </Fieldset>

          <section aria-labelledby="pemeriksaan" className="border-t border-line pt-6">
            <h3 id="pemeriksaan" className="mb-3 text-small font-semibold">
              Pemeriksaan keseimbangan & Playbook
            </h3>
            <ul className="flex flex-col gap-3">
              {review.map((item) => (
                <li key={item.label} className="flex items-start justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block text-small font-medium">{item.label}</span>
                    <span className="block max-w-[68ch] text-caption leading-[1.55] text-ink-muted">{item.note}</span>
                  </span>
                  <RiskBadge size="sm" level={item.level} />
                </li>
              ))}
            </ul>
          </section>
        </form>

        {/* Live preview */}
        <div className={cn('min-h-0 flex-col bg-surface-muted/40 lg:flex', mobileTab === 'preview' ? 'flex' : 'hidden')}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-2 md:px-8">
            <p className="text-small text-ink-muted" role="status">
              {status ?? 'Pratinjau draf kontrak'}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" leftIcon={<Copy />} disabled={invalid} onClick={copy}>
                Salin
              </Button>
              <Button variant="secondary" size="sm" leftIcon={<Download />} disabled={invalid} onClick={download}>
                Unduh
              </Button>
              <Button size="sm" leftIcon={<Send />} disabled={invalid} onClick={sendToVault}>
                Kirim ke Brankas
              </Button>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-4 md:p-8">
            <article className="mx-auto max-w-[720px] rounded-card border border-line bg-surface p-6 md:p-10">
              <h2 className="text-h3 tracking-[-0.02em] leading-[1.2]">Perjanjian Kerja Freelance</h2>
              <p className="mt-1 flex items-center gap-2 text-small text-ink-muted">
                <Icon icon={Check} size={14} />
                {formatRupiah(params.value)}, {params.months} bulan
              </p>
              <div className="mt-8 flex max-w-[68ch] flex-col gap-6">
                {draft.map((clause) => (
                  <section key={clause.number}>
                    <h3 className="text-small font-semibold">
                      {clause.number}
                      <span className="ml-2 font-normal text-ink-muted">{clause.title}</span>
                    </h3>
                    <p className="mt-1 text-document leading-[1.7]">{clause.text}</p>
                  </section>
                ))}
              </div>
              <p className="mt-10 max-w-[68ch] border-t border-line pt-6 text-small leading-[1.7] text-ink-muted">
                Ditandatangani pada tanggal ____________________ oleh Perusahaan dan Freelancer.
              </p>
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}