'use client';

import { useEffect, useState } from 'react';
import { Check, Copy, Upload } from 'lucide-react';
import { Button, Card, Checkbox, Icon, Notice, OptionCard, RiskBadge, buttonStyles, riskLevelFromScore } from '@/components/ui';
import { buildNegotiationMessage, fairnessScore, negotiable } from '@/lib/freelancer/negotiation';
import { cn } from '@/lib/cn';
import type { RiskLevel } from '@/lib/design-tokens';
import type { VaultContract } from '@/lib/mock/freelancer';

const ANALYSIS_MS = 1000;

const barClass: Record<RiskLevel, string> = {
  high: 'bg-risk-high-underline',
  medium: 'bg-risk-medium-underline',
  low: 'bg-risk-low-underline',
};

const verdict: Record<RiskLevel, string> = {
  high: 'Negosiasikan dulu',
  medium: 'Perlu diklarifikasi',
  low: 'Tidak ada pasal berisiko',
};

type UploadResult = { ok: true; id: string } | { ok: false; error: string };

interface RiskCheckProps {
  contracts: VaultContract[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onUpload: (file: File) => UploadResult;
  onSign: (id: string) => void;
}

export function RiskCheck({ contracts, selectedId, onSelect, onUpload, onSign }: RiskCheckProps) {
  const [phase, setPhase] = useState<'idle' | 'analyzing' | 'done'>('idle');
  const [rerun, setRerun] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [acknowledged, setAcknowledged] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const contract = contracts.find((c) => c.id === selectedId) ?? null;

  // Analisis berjalan otomatis setiap kontrak dipilih (atau diperiksa ulang).
  useEffect(() => {
    setAcknowledged(false);
    setConfirming(false);
    if (!selectedId) {
      setPhase('idle');
      return;
    }
    setPhase('analyzing');
    const timer = window.setTimeout(() => setPhase('done'), ANALYSIS_MS);
    return () => window.clearTimeout(timer);
  }, [selectedId, rerun]);

  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
    } catch {
      setCopied('error');
    }
    window.setTimeout(() => setCopied(null), 2000);
  };

  const handleUpload = (file: File | undefined) => {
    if (!file) return;
    const result = onUpload(file);
    setUploadError(result.ok ? null : result.error);
  };

  const findings = contract?.findings ?? [];
  const topLevel: RiskLevel = findings.some((f) => f.level === 'high') ? 'high' : findings.some((f) => f.level === 'medium') ? 'medium' : 'low';
  const needsAck = contract ? negotiable(contract).length > 0 : false;
  const message = contract ? buildNegotiationMessage(contract) : '';
  const fairness = contract ? fairnessScore(contract) : 0;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,360px)_1fr] lg:items-start">
      {/* Pemilih kontrak */}
      <section aria-labelledby="pilih-kontrak" className="flex flex-col gap-4">
        <div>
          <h3 id="pilih-kontrak" className="text-h4 tracking-[-0.02em] leading-[1.2]">Pilih kontrak</h3>
          <p className="mt-1 max-w-[68ch] text-small leading-[1.6] text-ink-muted">
            Pilih dari brankas atau unggah PDF baru untuk diperiksa sebelum Anda menandatanganinya.
          </p>
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="sr-only">Kontrak di brankas</legend>
          {contracts
            .filter((c) => c.status !== 'archived')
            .map((c) => (
              <OptionCard key={c.id} name="check-contract" label={c.title} note={c.company} checked={c.id === selectedId} onChange={() => onSelect(c.id)} />
            ))}
        </fieldset>

        <label
          className={cn(
            buttonStyles({ variant: 'secondary' }),
            'cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus',
          )}
        >
          <Icon icon={Upload} size={18} />
          Unggah PDF baru
          <input
            type="file"
            accept=".pdf,application/pdf"
            className="sr-only"
            onChange={(e) => {
              handleUpload(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </label>
        {uploadError && (
          <p role="alert" className="text-small text-risk-high">{uploadError}</p>
        )}
        <p className="text-caption leading-[1.55] text-ink-muted">
          Pratinjau: berkas yang diunggah dianalisis dengan data contoh. Ekstraksi teks PDF berjalan di server pada versi sungguhan.
        </p>
      </section>

      {/* Hasil */}
      <section aria-labelledby="hasil-cek" aria-live="polite" className="flex min-w-0 flex-col gap-6">
        <h3 id="hasil-cek" className="sr-only">Hasil pemeriksaan risiko</h3>

        {phase === 'idle' && (
          <Card padding="lg">
            <p className="max-w-[68ch] text-body leading-[1.6] text-ink-muted">
              Pilih satu kontrak di sebelah untuk melihat pasal yang perlu Anda waspadai, arti setiap temuan bagi Anda, dan
              draf pesan negosiasi.
            </p>
          </Card>
        )}

        {phase === 'analyzing' && contract && (
          <Card padding="lg" aria-busy="true">
            <p className="text-small text-ink-muted">Memeriksa {contract.title}</p>
            <div className="mt-4 flex flex-col gap-3">
              {[80, 100, 65, 90].map((w, i) => (
                <div key={i} className="h-3 animate-pulse rounded-full bg-line" style={{ width: `${w}%` }} />
              ))}
            </div>
          </Card>
        )}

        {phase === 'done' && contract && (
          <>
            <Card padding="none" className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-small text-ink-muted">{contract.company}</p>
                  <h3 className="text-h3 tracking-[-0.02em] leading-[1.2]">{contract.title}</h3>
                </div>
                <RiskBadge level={topLevel} label={verdict[topLevel]} />
              </div>
              <div className="mt-5 flex items-baseline gap-2">
                <span className="text-h1 tracking-[-0.02em] leading-[1.15] tabular-nums">{fairness}</span>
                <span className="text-body text-ink-muted">/100 skor keadilan</span>
              </div>
              <div className="mt-3 h-1 rounded-full bg-line">
                <div
                  className={cn('h-1 rounded-full transition-all duration-300 ease-luxe', barClass[riskLevelFromScore(contract.riskScore)])}
                  style={{ width: `${fairness}%` }}
                />
              </div>
              <div className="mt-5">
                <Button variant="ghost" size="sm" onClick={() => setRerun((n) => n + 1)}>
                  Periksa ulang
                </Button>
              </div>
            </Card>

            {findings.length === 0 ? (
              <Card padding="lg">
                <p className="max-w-[68ch] text-body leading-[1.6] text-ink-muted">
                  Tidak ada pasal berisiko pada kontrak ini. Isinya sejalan dengan praktik yang lazim.
                </p>
              </Card>
            ) : (
              <ul className="flex flex-col gap-4">
                {findings.map((f) => (
                  <li key={f.id}>
                    <Card padding="none" className="p-6">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-caption text-ink-muted">{f.clause}</p>
                        <RiskBadge size="sm" level={f.level} />
                      </div>
                      <h4 className="mt-2 text-body font-semibold tracking-[-0.01em]">{f.headline}</h4>
                      <p className="mt-1 max-w-[68ch] text-small leading-[1.6]">{f.meaning}</p>
                      <div className="mt-4">
                        <p className="mb-2 text-caption font-medium text-ink-muted">Yang bisa Anda minta</p>
                        <p className="max-w-[68ch] rounded-control border border-line bg-surface-muted p-3 text-small leading-[1.6]">{f.ask}</p>
                        <div className="mt-3">
                          <Button
                            variant="secondary"
                            size="sm"
                            leftIcon={copied === f.id ? <Check /> : <Copy />}
                            onClick={() => copy(f.id, f.ask)}
                          >
                            {copied === f.id ? 'Tersalin' : 'Salin permintaan'}
                          </Button>
                        </div>
                      </div>
                    </Card>
                  </li>
                ))}
              </ul>
            )}

            {needsAck && (
              <Card padding="none" tone="muted" className="p-6">
                <h4 className="text-body font-semibold tracking-[-0.01em]">Draf pesan negosiasi</h4>
                <p className="mt-1 max-w-[68ch] text-small leading-[1.6] text-ink-muted">
                  Berisi semua temuan berisiko sedang dan tinggi. Ubah sesuai gaya Anda sebelum mengirim.
                </p>
                <pre className="mt-4 max-w-[68ch] whitespace-pre-wrap rounded-control border border-line bg-surface p-4 font-sans text-small leading-[1.7]">{message}</pre>
                <div className="mt-3 flex items-center gap-3">
                  <Button variant="secondary" size="sm" leftIcon={copied === 'message' ? <Check /> : <Copy />} onClick={() => copy('message', message)}>
                    {copied === 'message' ? 'Tersalin' : 'Salin pesan'}
                  </Button>
                  {copied === 'error' && <span role="status" className="text-small text-risk-high">Tidak dapat menyalin otomatis. Pilih teks lalu salin manual.</span>}
                </div>
              </Card>
            )}

            {/* Tanda tangan digital: baru bisa setelah temuan dibaca */}
            <Card padding="none" className="p-6">
              <h4 className="text-body font-semibold tracking-[-0.01em]">Tanda tangan digital</h4>
              {contract.status === 'archived' ? (
                <p className="mt-2 max-w-[68ch] text-small leading-[1.6] text-ink-muted">Kontrak ini sudah diarsipkan dan tidak dapat ditandatangani lagi.</p>
              ) : contract.status === 'active' ? (
                <div className="mt-3">
                  <Notice>Kontrak ini sudah ditandatangani dan tersimpan di Brankas kontrak.</Notice>
                </div>
              ) : (
                <div className="mt-2 flex flex-col gap-3">
                  {needsAck && (
                    <Checkbox checked={acknowledged} onChange={(e) => setAcknowledged(e.target.checked)}>
                      Saya sudah membaca temuan di atas dan memahami risikonya.
                    </Checkbox>
                  )}
                  {!confirming ? (
                    <div>
                      <Button disabled={needsAck && !acknowledged} onClick={() => setConfirming(true)}>
                        Tandatangani secara digital
                      </Button>
                    </div>
                  ) : (
                    <div className="rounded-control border border-line-strong p-4">
                      <p className="max-w-[68ch] text-small leading-[1.6]">
                        Anda akan menandatangani “{contract.title}” bersama {contract.company}. Tanda tangan bersifat mengikat.
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button
                          onClick={() => {
                            onSign(contract.id);
                            setConfirming(false);
                          }}
                        >
                          Konfirmasi tanda tangan
                        </Button>
                        <Button variant="ghost" onClick={() => setConfirming(false)}>
                          Batal
                        </Button>
                      </div>
                    </div>
                  )}
                  <p className="max-w-[68ch] text-caption leading-[1.55] text-ink-muted">
                    Pratinjau: tanda tangan sungguhan memerlukan penyedia tanda tangan elektronik tersertifikasi. Hasil pemeriksaan ini membantu memahami kontrak dan bukan nasihat hukum.
                  </p>
                </div>
              )}
            </Card>
          </>
        )}
      </section>
    </div>
  );
}