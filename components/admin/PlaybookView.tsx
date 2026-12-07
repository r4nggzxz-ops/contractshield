'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';
import { ScaleFocus } from '@/components/motion/ScrollEffects';
import { Button, Card, Input, OptionCard, Switch } from '@/components/ui';
import { activeRuleCount, playbookRules, type RuleId } from '@/lib/admin/playbook';
import { ipOptions } from '@/lib/ai/generator';
import { cn } from '@/lib/cn';
import type { Playbook } from '@/lib/mock/admin';
import { useContractShield } from '@/lib/store/ContractShieldContext';

/** Input angka yang mengizinkan kolom dikosongkan sementara; nilai dirapikan saat blur. */
function NumberField({
  label,
  hint,
  value,
  min,
  max,
  onCommit,
}: {
  label: string;
  hint: string;
  value: number;
  min: number;
  max: number;
  onCommit: (value: number) => void;
}) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);

  const clamp = (n: number) => Math.min(max, Math.max(min, n));

  return (
    <Input
      label={label}
      hint={hint}
      type="number"
      inputMode="numeric"
      min={min}
      max={max}
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        const n = parseInt(e.target.value, 10);
        if (!Number.isNaN(n)) onCommit(clamp(n));
      }}
      onBlur={() => setText(String(value))}
    />
  );
}

function RuleCard({
  title,
  description,
  enabled,
  onToggle,
  children,
}: {
  title: string;
  description: string;
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
  children: ReactNode;
}) {
  return (
    <ScaleFocus>
      <Card padding="none" className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-h4 tracking-[-0.02em] leading-[1.2]">{title}</h3>
            <p className="mt-1 max-w-[68ch] text-small leading-[1.6] text-ink-muted">{description}</p>
          </div>
          <Switch checked={enabled} onChange={onToggle} label={`Aktifkan aturan ${title.toLowerCase()}`} />
        </div>
        <fieldset
          disabled={!enabled}
          className={cn('mt-5 min-w-0 border-0 p-0 transition-opacity duration-200 ease-luxe', !enabled && 'opacity-50')}
        >
          <legend className="sr-only">{title}</legend>
          {children}
        </fieldset>
      </Card>
    </ScaleFocus>
  );
}

export function PlaybookView() {
  const { playbook: saved, setPlaybook } = useContractShield();
  const [draft, setDraft] = useState<Playbook>(saved);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    setDraft(saved);
  }, [saved]);

  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const rules = playbookRules(draft);
  const active = activeRuleCount(draft);

  /** Perbarui satu aturan tanpa mengubah aturan lain. */
  const update = <K extends RuleId>(id: K, patch: Partial<Playbook[K]>) => {
    setDraft((d) => ({ ...d, [id]: { ...d[id], ...patch } }) as Playbook);
    setMessage(null);
  };

  const save = () => {
    setSaving(true);
    window.setTimeout(() => {
      setPlaybook(draft);
      setSaving(false);
      setMessage('Playbook tersimpan dan otomatis disinkronkan ke Smart Contract Generator.');
    }, 450);
  };

  const reset = () => {
    setDraft(saved);
    setMessage(null);
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <p className="max-w-[68ch] text-body leading-[1.6] text-ink-muted">
          Playbook adalah standar klausul perusahaan Anda. AI memeriksa setiap kontrak terhadap aturan yang aktif dan
          memakai teks standar di sebelah kanan saat menulis ulang pasal.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" leftIcon={<RotateCcw />} disabled={!dirty || saving} onClick={reset}>
            Batalkan perubahan
          </Button>
          <Button loading={saving} disabled={!dirty} onClick={save}>
            {saving ? 'Menyimpan' : 'Simpan playbook'}
          </Button>
        </div>
      </div>

      <p role="status" className="min-h-6 text-small text-ink-muted">
        {message ?? (dirty ? 'Ada perubahan yang belum disimpan.' : `${active} dari ${rules.length} aturan aktif.`)}
      </p>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <div className="flex flex-col gap-4">
          <RuleCard
            title="Termin pembayaran"
            description="Tenggat pembayaran paling lama yang diterima perusahaan. Pasal yang melebihinya ditandai."
            enabled={draft.payment.enabled}
            onToggle={(enabled) => update('payment', { enabled })}
          >
            <div className="grid gap-2 sm:grid-cols-3">
              {([7, 14, 30] as const).map((days) => (
                <OptionCard
                  key={days}
                  name="payment"
                  label={`Maksimum Net-${days}`}
                  note={`Paling lambat ${days} hari setelah faktur`}
                  checked={draft.payment.maxNetDays === days}
                  onChange={() => update('payment', { maxNetDays: days })}
                />
              ))}
            </div>
          </RuleCard>

          <RuleCard
            title="Hak kekayaan intelektual"
            description="Skema kepemilikan hasil kerja yang menjadi standar perusahaan."
            enabled={draft.ip.enabled}
            onToggle={(enabled) => update('ip', { enabled })}
          >
            <div className="flex flex-col gap-2">
              {ipOptions.map((o) => (
                <OptionCard key={o.id} name="ip" label={o.label} note={o.note} checked={draft.ip.model === o.id} onChange={() => update('ip', { model: o.id })} />
              ))}
            </div>
          </RuleCard>

          <RuleCard
            title="Larangan bersaing"
            description="Batas durasi larangan bekerja untuk pesaing setelah kontrak berakhir."
            enabled={draft.nonCompete.enabled}
            onToggle={(enabled) => update('nonCompete', { enabled })}
          >
            <NumberField
              label="Durasi maksimum setelah kontrak (bulan)"
              hint="Isi 0 bila larangan hanya berlaku selama kontrak berjalan."
              value={draft.nonCompete.maxMonthsAfter}
              min={0}
              max={24}
              onCommit={(maxMonthsAfter) => update('nonCompete', { maxMonthsAfter })}
            />
          </RuleCard>

          <RuleCard
            title="Pemutusan perjanjian"
            description="Masa pemberitahuan minimum sebelum perjanjian diakhiri."
            enabled={draft.termination.enabled}
            onToggle={(enabled) => update('termination', { enabled })}
          >
            <NumberField
              label="Pemberitahuan minimum (hari)"
              hint="Pemutusan dengan masa pemberitahuan lebih singkat akan ditandai."
              value={draft.termination.minNoticeDays}
              min={1}
              max={90}
              onCommit={(minNoticeDays) => update('termination', { minNoticeDays })}
            />
          </RuleCard>

          <RuleCard
            title="Batas revisi"
            description="Jumlah putaran revisi yang termasuk dalam nilai kontrak."
            enabled={draft.revisions.enabled}
            onToggle={(enabled) => update('revisions', { enabled })}
          >
            <NumberField
              label="Putaran revisi maksimum"
              hint="Revisi berikutnya dikenakan biaya tambahan."
              value={draft.revisions.maxRounds}
              min={1}
              max={10}
              onCommit={(maxRounds) => update('revisions', { maxRounds })}
            />
          </RuleCard>

          <RuleCard
            title="Kerahasiaan"
            description="Lama kewajiban menjaga informasi perusahaan setelah kontrak berakhir."
            enabled={draft.confidentiality.enabled}
            onToggle={(enabled) => update('confidentiality', { enabled })}
          >
            <NumberField
              label="Berlaku setelah kontrak (tahun)"
              hint="Isi 0 bila kewajiban hanya berlaku selama kontrak."
              value={draft.confidentiality.yearsAfter}
              min={0}
              max={5}
              onCommit={(yearsAfter) => update('confidentiality', { yearsAfter })}
            />
          </RuleCard>
        </div>

        <aside aria-labelledby="preview-heading" className="lg:sticky lg:top-24">
          <Card tone="muted" padding="none" className="p-6">
            <h3 id="preview-heading" className="text-h4 tracking-[-0.02em] leading-[1.2]">Klausul standar</h3>
            <p className="mt-1 text-small text-ink-muted">Diperbarui langsung dari aturan aktif.</p>
            {rules.some((r) => r.enabled) ? (
              <ol className="mt-5 flex flex-col gap-5">
                {rules.filter((r) => r.enabled).map((rule) => (
                  <li key={rule.id}>
                    <p className="text-small font-semibold">{rule.title}</p>
                    <p className="mt-1 max-w-[68ch] text-document leading-[1.7]">{rule.clause}</p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-5 max-w-[68ch] text-small leading-[1.6] text-ink-muted">
                Semua aturan nonaktif. AI hanya memeriksa kontrak berdasarkan praktik umum.
              </p>
            )}
          </Card>
        </aside>
      </div>
    </div>
  );
}