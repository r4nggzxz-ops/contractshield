'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FilePlus2, FileSearch } from 'lucide-react';
import { SearchTrigger } from '@/components/shell/SearchTrigger';
import { Tabs } from '@/components/ui';
import { useAiChat } from '@/lib/ai/use-ai-chat';
import type { ChatDocument, ClauseSuggestion } from '@/lib/ai/types';
import { cn } from '@/lib/cn';
import { sampleContract, FIXED_RISK } from '@/lib/mock/ai-contract';
import { useContractShield } from '@/lib/store/ContractShieldContext';
import { AnalysisPanel } from './AnalysisPanel';
import { ChatPanel } from './ChatPanel';
import { ContractPane, clauseDomId } from './ContractPane';
import { GeneratorPanel } from './GeneratorPanel';
import type { ClauseOverride, ViewClause } from './types';

const MODE_TABS = [
  { id: 'analysis', label: 'Analisis dan Chat AI', shortLabel: 'Analisis', icon: FileSearch },
  { id: 'generator', label: 'Smart Contract Generator', shortLabel: 'Generator', icon: FilePlus2 },
] as const;

const PANE_TABS = [
  { id: 'document', label: 'Dokumen' },
  { id: 'assistant', label: 'Asisten AI' },
] as const;

const SUB_TABS = [
  { id: 'risk', label: 'Analisis risiko' },
  { id: 'chat', label: 'Chat AI' },
] as const;

const MAX_FILE_BYTES = 10 * 1024 * 1024;

type Pane = (typeof PANE_TABS)[number]['id'];
type SubTab = (typeof SUB_TABS)[number]['id'];

export function AnalyzerWorkspace() {
  const { clauses: original, fileName: sampleName, title, parties } = sampleContract;
  const { analyzerMode: mode, setAnalyzerMode: setMode } = useContractShield();

  const [pane, setPane] = useState<Pane>('document');
  const [subTab, setSubTab] = useState<SubTab>('risk');

  const [fileName, setFileName] = useState(sampleName);
  const [reading, setReading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadNote, setUploadNote] = useState<string | null>(null);

  const [overrides, setOverrides] = useState<Record<string, ClauseOverride>>({});
  const [activeId, setActiveId] = useState(original[0].id);
  const spyLockUntil = useRef(0);

  const [contextId, setContextId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [focusSignal, setFocusSignal] = useState(0);

  const view: ViewClause[] = useMemo(
    () =>
      original.map((clause) => {
        const override = overrides[clause.id];
        return {
          ...clause,
          text: override ? override.text : clause.text,
          risk: override ? FIXED_RISK : clause.risk,
          baseRisk: clause.risk,
          edited: Boolean(override),
        };
      }),
    [original, overrides],
  );

  const getDocument = useCallback(
    (): ChatDocument => ({
      fileName,
      clauses: view.map(({ id, number, title: t, text }) => ({ id, number, title: t, text })),
    }),
    [fileName, view],
  );
  const chat = useAiChat(getDocument);

  const scrollToClause = useCallback((id: string) => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(clauseDomId(id))?.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
  }, []);

  const selectClause = useCallback(
    (id: string) => {
      spyLockUntil.current = Date.now() + 800;
      setActiveId(id);
      scrollToClause(id);
    },
    [scrollToClause],
  );

  const onSpy = useCallback((id: string) => {
    if (Date.now() < spyLockUntil.current) return;
    setActiveId(id);
  }, []);

  useEffect(() => {
    if (mode === 'analysis' && pane === 'document') {
      const frame = window.requestAnimationFrame(() => scrollToClause(activeId));
      return () => window.cancelAnimationFrame(frame);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pane, mode]);

  const applyOverride = (id: string, text: string, source: ClauseOverride['source']) =>
    setOverrides((o) => ({ ...o, [id]: { text, source } }));

  const applyFix = (id: string) => {
    const fix = original.find((c) => c.id === id)?.finding?.fix;
    if (fix) applyOverride(id, fix, 'fix');
  };

  const undo = (id: string) =>
    setOverrides((o) => {
      const next = { ...o };
      delete next[id];
      return next;
    });

  const insertSuggestion = (suggestion: ClauseSuggestion) => {
    applyOverride(suggestion.clauseId, suggestion.text, 'chat');
    selectClause(suggestion.clauseId);
  };

  const isApplied = (suggestion: ClauseSuggestion) => overrides[suggestion.clauseId]?.text === suggestion.text;

  const ask = (id: string) => {
    const clause = original.find((c) => c.id === id);
    if (!clause) return;
    setContextId(id);
    setDraft(`Jelaskan risiko ${clause.number} (${clause.title}) dan sarankan revisi yang wajar.`);
    setSubTab('chat');
    setPane('assistant');
    setFocusSignal((n) => n + 1);
    selectClause(id);
  };

  const send = (text: string) => {
    chat.send(text, contextId);
    setDraft('');
  };

  const contextClause = original.find((c) => c.id === contextId);

  const handleFile = (file: File) => {
    setUploadError(null);
    if (!(file.type === 'application/pdf' || /\.pdf$/i.test(file.name))) {
      setUploadError('Hanya berkas PDF yang dapat dianalisis.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setUploadError('Ukuran berkas maksimal 10 MB.');
      return;
    }
    setReading(true);
    setUploadNote(null);
    window.setTimeout(() => {
      setFileName(file.name);
      setOverrides({});
      setActiveId(original[0].id);
      setReading(false);
      setUploadNote('Pratinjau: ekstraksi teks PDF berjalan di server pada versi sungguhan. Di sini kontrak contoh dimuat dengan nama berkas Anda.');
    }, 1100);
  };

  return (
    <div className="flex h-[calc(100dvh-5rem)] flex-col md:h-dvh">
      <header className="flex h-16 shrink-0 items-stretch justify-between gap-3 border-b border-line bg-canvas px-4 md:px-8">
        <h1 className="sr-only">Analisis AI dan Smart Contract Generator</h1>
        <Tabs tabs={MODE_TABS} value={mode} onChange={setMode} label="Mode utama" idBase="mode" variant="underline" />
        <SearchTrigger variant="compact" className="self-center" />
      </header>

      {/* Tab 1: Analisis dan Chat AI */}
      <div
        role="tabpanel"
        id="mode-panel-analysis"
        aria-labelledby="mode-tab-analysis"
        className={cn('min-h-0 flex-1 flex-col', mode === 'analysis' ? 'flex' : 'hidden')}
      >
        <div className="border-b border-line p-3 lg:hidden">
          <Tabs tabs={PANE_TABS} value={pane} onChange={setPane} label="Panel" idBase="pane" />
        </div>

        <div className="grid min-h-0 flex-1 lg:grid-cols-[1.15fr_1fr]">
          <div className={cn('min-h-0 flex-col border-line lg:flex lg:border-r', pane === 'document' ? 'flex' : 'hidden')}>
            <ContractPane
              fileName={fileName}
              title={title}
              parties={parties}
              clauses={view}
              activeId={activeId}
              reading={reading}
              uploadError={uploadError}
              uploadNote={uploadNote}
              onSpy={onSpy}
              onSelect={selectClause}
              onAsk={ask}
              onFile={handleFile}
            />
          </div>

          <div className={cn('min-h-0 flex-col bg-surface-muted/40 lg:flex', pane === 'assistant' ? 'flex' : 'hidden')}>
            <div className="border-b border-line p-3 md:px-8">
              <Tabs tabs={SUB_TABS} value={subTab} onChange={setSubTab} label="Asisten AI" idBase="sub" />
            </div>
            <div className="relative min-h-0 flex-1">
              <div
                role="tabpanel"
                id="sub-panel-risk"
                aria-labelledby="sub-tab-risk"
                className={cn('h-full', subTab === 'risk' ? 'block' : 'hidden')}
              >
                <AnalysisPanel
                  clauses={view}
                  activeId={activeId}
                  onSelect={selectClause}
                  onApply={applyFix}
                  onUndo={undo}
                  onAsk={ask}
                />
              </div>
              <div
                role="tabpanel"
                id="sub-panel-chat"
                aria-labelledby="sub-tab-chat"
                className={cn('h-full', subTab === 'chat' ? 'block' : 'hidden')}
              >
                <ChatPanel
                  messages={chat.messages}
                  pending={chat.pending}
                  error={chat.error}
                  draft={draft}
                  onDraftChange={setDraft}
                  onSend={send}
                  onRetry={chat.retry}
                  contextLabel={contextClause ? `${contextClause.number}, ${contextClause.title}` : null}
                  onClearContext={() => setContextId(null)}
                  focusSignal={focusSignal}
                  isApplied={isApplied}
                  onInsert={insertSuggestion}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tab 2: Smart Contract Generator */}
      <div
        role="tabpanel"
        id="mode-panel-generator"
        aria-labelledby="mode-tab-generator"
        className={cn('min-h-0 flex-1 flex-col', mode === 'generator' ? 'flex' : 'hidden')}
      >
        <GeneratorPanel />
      </div>
    </div>
  );
}