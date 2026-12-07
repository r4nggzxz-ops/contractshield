'use client';

import { useEffect, useRef, type KeyboardEvent } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Bookmark, Check, CircleAlert, FileSignature, UserX, X } from 'lucide-react';
import { DrawBar, ScaleFocus } from '@/components/motion/ScrollEffects';
import { Button, Icon } from '@/components/ui';
import { motion as tokens } from '@/lib/design-tokens';
import type { Applicant, ApplicantStatus, MatchBreakdown } from '@/lib/mock/admin';
import { useContractShield } from '@/lib/store/ContractShieldContext';
import { MatchScore, matchTone } from './MatchScore';
import { StatusBadge } from './StatusBadge';

const BREAKDOWN_LABELS: Record<keyof MatchBreakdown, string> = {
  skills: 'Keahlian',
  experience: 'Pengalaman',
  portfolio: 'Portofolio',
  rate: 'Kesesuaian tarif',
};

/** Menjaga Tab tetap berputar di dalam drawer. */
function trapTab(event: KeyboardEvent<HTMLElement>) {
  if (event.key !== 'Tab') return;
  const nodes = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'),
  );
  if (nodes.length === 0) return;
  const first = nodes[0];
  const last = nodes[nodes.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

interface DrawerPanelProps {
  applicant: Applicant;
  onClose: () => void;
  onStatus: (id: string, status: ApplicantStatus) => void;
}

function DrawerPanel({ applicant: a, onClose, onStatus }: DrawerPanelProps) {
  const router = useRouter();
  const { openGeneratorForApplicant } = useContractShield();
  const closeRef = useRef<HTMLButtonElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
  }, [a.id]);

  const handleOpenGenerator = () => {
    openGeneratorForApplicant(a);
    onClose();
    router.push('/ai-analyzer');
  };

  const transition = { duration: tokens.duration.base, ease: tokens.ease };
  const tone = matchTone(a.match);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end justify-center md:items-stretch md:justify-end"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={transition}
    >
      <div className="absolute inset-0 bg-ink/40" onClick={onClose} aria-hidden="true" />

      <motion.section
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        onKeyDown={trapTab}
        className="relative flex max-h-[88dvh] w-full flex-col rounded-t-sheet border border-line bg-surface md:h-full md:max-h-none md:w-[480px] md:rounded-none md:border-y-0 md:border-r-0"
        initial={{ y: 12 }}
        animate={{ y: 0 }}
        exit={{ y: 12 }}
        transition={transition}
      >
        <header className="flex items-start justify-between gap-4 border-b border-line p-4 md:p-6">
          <div className="min-w-0">
            <h2 id="drawer-title" className="text-h3 tracking-[-0.02em] leading-[1.2]">{a.name}</h2>
            <p className="mt-1 text-small text-ink-muted">{a.role}, {a.city}</p>
            <p className="text-caption text-ink-muted">Melamar: {a.position}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup detail pelamar"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control text-ink-muted transition-colors duration-200 ease-luxe hover:bg-surface-muted hover:text-ink active:bg-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus"
          >
            <Icon icon={X} size={20} />
          </button>
        </header>

        <div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto p-4 md:p-6">
          <div key={a.id} className="flex flex-col gap-4">
            <ScaleFocus>
              <section className="rounded-card border border-line bg-surface p-5" aria-labelledby="match-heading">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 id="match-heading" className="text-small font-semibold">AI Match Score</h3>
                    <p className="text-caption text-ink-muted">{tone.label}</p>
                  </div>
                  <StatusBadge status={a.status} />
                </div>
                <MatchScore score={a.match} name={a.name} className="mt-3" />
                <ul className="mt-5 flex flex-col gap-3">
                  {(Object.keys(BREAKDOWN_LABELS) as (keyof MatchBreakdown)[]).map((key) => (
                    <li key={key}>
                      <div className="mb-1 flex justify-between text-caption text-ink-muted">
                        <span>{BREAKDOWN_LABELS[key]}</span>
                        <span className="tabular-nums">{a.breakdown[key]}%</span>
                      </div>
                      <DrawBar value={a.breakdown[key]} label={`${BREAKDOWN_LABELS[key]}: ${a.breakdown[key]} persen`} fillClassName={matchTone(a.breakdown[key]).fill} />
                    </li>
                  ))}
                </ul>
                <p className="mt-5 max-w-[68ch] text-small leading-[1.6] text-ink-muted">{a.summary}</p>
              </section>
            </ScaleFocus>

            <ScaleFocus>
              <section className="rounded-card border border-line bg-surface p-5" aria-labelledby="pros-heading">
                <h3 id="pros-heading" className="mb-3 text-small font-semibold">Kelebihan</h3>
                <ul className="flex flex-col gap-3">
                  {a.strengths.map((text) => (
                    <li key={text} className="flex gap-3 text-small leading-[1.6]">
                      <Icon icon={Check} size={16} className="mt-1 shrink-0 text-risk-low" />
                      <span className="max-w-[68ch]">{text}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </ScaleFocus>

            <ScaleFocus>
              <section className="rounded-card border border-line bg-surface p-5" aria-labelledby="cons-heading">
                <h3 id="cons-heading" className="mb-3 text-small font-semibold">Kekurangan</h3>
                <ul className="flex flex-col gap-3">
                  {a.concerns.map((text) => (
                    <li key={text} className="flex gap-3 text-small leading-[1.6]">
                      <Icon icon={CircleAlert} size={16} className="mt-1 shrink-0 text-risk-medium" />
                      <span className="max-w-[68ch]">{text}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </ScaleFocus>

            <ScaleFocus>
              <section className="rounded-card border border-line bg-surface p-5" aria-labelledby="detail-heading">
                <h3 id="detail-heading" className="mb-3 text-small font-semibold">Ringkasan profil</h3>
                <dl className="grid grid-cols-3 gap-3 text-small">
                  <div><dt className="text-caption text-ink-muted">Pengalaman</dt><dd className="font-medium">{a.years} tahun</dd></div>
                  <div><dt className="text-caption text-ink-muted">Portofolio</dt><dd className="font-medium">{a.portfolioCount} proyek</dd></div>
                  <div><dt className="text-caption text-ink-muted">Tarif</dt><dd className="font-medium">{a.rate}</dd></div>
                </dl>
                <ul className="mt-4 flex flex-wrap gap-1">
                  {a.skills.map((skill) => (
                    <li key={skill} className="rounded-full border border-line px-2 py-0.5 text-caption text-ink-muted">{skill}</li>
                  ))}
                </ul>
              </section>
            </ScaleFocus>
          </div>
        </div>

        <footer className="border-t border-line p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] md:p-6">
          {a.status === 'contract' ? (
            <div className="flex flex-col gap-3">
              <p role="status" className="max-w-[68ch] text-small leading-[1.6] text-risk-low">
                Kontrak untuk {a.name} sudah dibuat. Lengkapi parameternya di Smart Contract Generator.
              </p>
              <Button size="lg" fullWidth leftIcon={<FileSignature />} onClick={handleOpenGenerator}>
                Buka Smart Contract Generator
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <Button size="lg" fullWidth leftIcon={<FileSignature />} onClick={() => onStatus(a.id, 'contract')}>
                Buat Kontrak Langsung
              </Button>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="secondary"
                  leftIcon={<Bookmark />}
                  onClick={() => onStatus(a.id, a.status === 'shortlisted' ? 'new' : 'shortlisted')}
                >
                  {a.status === 'shortlisted' ? 'Batalkan shortlist' : 'Shortlist'}
                </Button>
                <Button
                  variant="destructive"
                  leftIcon={<UserX />}
                  disabled={a.status === 'rejected'}
                  onClick={() => onStatus(a.id, 'rejected')}
                >
                  Tolak
                </Button>
              </div>
            </div>
          )}
        </footer>
      </motion.section>
    </motion.div>
  );
}

interface ApplicantDrawerProps {
  applicant: Applicant | null;
  onClose: () => void;
  onStatus: (id: string, status: ApplicantStatus) => void;
}

/** Quick-drawer: panel samping di desktop, bottom sheet di mobile. */
export function ApplicantDrawer({ applicant, onClose, onStatus }: ApplicantDrawerProps) {
  return (
    <AnimatePresence>
      {applicant && <DrawerPanel key="drawer" applicant={applicant} onClose={onClose} onStatus={onStatus} />}
    </AnimatePresence>
  );
}