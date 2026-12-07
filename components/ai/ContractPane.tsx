'use client';

import { useEffect, useRef, useState, type DragEvent } from 'react';
import { FileText, MessageSquare, Upload } from 'lucide-react';
import { useScrollSpy } from '@/components/motion/ScrollEffects';
import { Button, Icon, RiskBadge, buttonStyles, riskLevelFromScore } from '@/components/ui';
import { cn } from '@/lib/cn';
import { focusRing, underlineClass } from './risk-styles';
import type { ViewClause } from './types';

export const clauseDomId = (id: string) => `clause-${id}`;

interface ContractPaneProps {
  fileName: string;
  title: string;
  parties: string;
  clauses: ViewClause[];
  activeId: string;
  reading: boolean;
  uploadError: string | null;
  uploadNote: string | null;
  /** Dipanggil saat scroll membuat pasal lain berada di tengah panel (Style 6) */
  onSpy: (id: string) => void;
  onSelect: (id: string) => void;
  onAsk: (id: string) => void;
  onFile: (file: File) => void;
}

function ClauseText({ clause, onSelect }: { clause: ViewClause; onSelect: (id: string) => void }) {
  const { finding } = clause;
  if (clause.edited || !finding) return <>{clause.text}</>;
  const start = clause.text.indexOf(finding.flag);
  if (start < 0) return <>{clause.text}</>;
  return (
    <>
      {clause.text.slice(0, start)}
      <button
        type="button"
        onClick={() => onSelect(clause.id)}
        className={cn(
          'inline rounded-none text-left underline decoration-[1.5px] underline-offset-4 transition-colors duration-200 ease-luxe hover:bg-surface-muted active:bg-surface-muted',
          underlineClass[riskLevelFromScore(clause.baseRisk)],
          focusRing,
        )}
      >
        {finding.flag}
      </button>
      {clause.text.slice(start + finding.flag.length)}
    </>
  );
}

export function ContractPane({
  fileName,
  title,
  parties,
  clauses,
  activeId,
  reading,
  uploadError,
  uploadNote,
  onSpy,
  onSelect,
  onAsk,
  onFile,
}: ContractPaneProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  const spy = useScrollSpy(reading ? [] : clauses.map((c) => clauseDomId(c.id)), scrollRef);
  useEffect(() => {
    if (spy) onSpy(spy.replace('clause-', ''));
  }, [spy, onSpy]);

  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) onFile(file);
  };

  return (
    <div
      className="relative flex min-h-0 flex-1 flex-col"
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setDragging(false);
      }}
      onDrop={onDrop}
    >
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2 md:px-6">
        <div className="flex min-w-0 items-center gap-2 text-small text-ink-muted">
          <Icon icon={FileText} size={16} className="shrink-0" />
          <span className="truncate">{reading ? `Membaca ${fileName}` : fileName}</span>
        </div>
        <label
          className={cn(
            buttonStyles({ variant: 'secondary', size: 'sm' }),
            'cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus',
          )}
        >
          <Icon icon={Upload} size={16} />
          Ganti berkas
          <input
            type="file"
            accept=".pdf,application/pdf"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onFile(file);
              e.target.value = '';
            }}
          />
        </label>
      </div>

      {(uploadError || uploadNote) && (
        <p
          role={uploadError ? 'alert' : 'status'}
          className={cn(
            'border-b border-line px-4 py-2 text-small leading-[1.55] md:px-6',
            uploadError ? 'text-risk-high' : 'text-ink-muted',
          )}
        >
          {uploadError ?? uploadNote}
        </p>
      )}

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-4 pb-[40vh] pt-8 md:px-8">
        <header className="mb-6 max-w-[68ch]">
          <h2 className="text-h3 tracking-[-0.02em] leading-[1.2]">{title}</h2>
          <p className="mt-1 text-small text-ink-muted">{parties}</p>
        </header>

        {reading ? (
          <div className="flex max-w-[68ch] flex-col gap-3" aria-busy="true">
            {[90, 100, 75, 95, 60, 85].map((w, i) => (
              <div key={i} className="h-3 animate-pulse rounded-full bg-line" style={{ width: `${w}%` }} />
            ))}
          </div>
        ) : (
          <div className="flex max-w-[68ch] flex-col gap-2">
            {clauses.map((clause) => {
              const active = clause.id === activeId;
              return (
                <article
                  key={clause.id}
                  id={clauseDomId(clause.id)}
                  className={cn(
                    'relative rounded-control py-4 pl-6 pr-4 transition-colors duration-200 ease-luxe',
                    active && 'bg-surface-muted',
                  )}
                >
                  {active && <span aria-hidden="true" className="absolute left-0 top-4 h-8 w-0.5 rounded-full bg-focus" />}
                  <div className="mb-1 flex items-start justify-between gap-3">
                    <h3 className="text-small font-semibold text-ink">
                      {clause.number}
                      <span className="ml-2 font-normal text-ink-muted">{clause.title}</span>
                    </h3>
                    <div className="flex shrink-0 items-center gap-2">
                      {clause.edited && <RiskBadge size="sm" level="low" label="Diperbaiki" />}
                      <Button variant="ghost" size="sm" leftIcon={<MessageSquare />} onClick={() => onAsk(clause.id)}>
                        <span className="sr-only sm:not-sr-only">Tanyakan ke AI</span>
                        <span className="sr-only">tentang {clause.number}</span>
                      </Button>
                    </div>
                  </div>
                  <p className="text-document leading-[1.7] text-ink">
                    <ClauseText clause={clause} onSelect={onSelect} />
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {dragging && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 flex items-center justify-center rounded-card border border-dashed border-focus bg-canvas/90 text-small font-medium"
        >
          Lepaskan berkas PDF di sini
        </div>
      )}
    </div>
  );
}