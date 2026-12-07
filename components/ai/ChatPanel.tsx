'use client';

import { useEffect, useRef, type KeyboardEvent } from 'react';
import { Check, Scale, SendHorizontal, X } from 'lucide-react';
import { FadeSlide } from '@/components/motion/FadeSlide';
import { Button, Icon } from '@/components/ui';
import { cn } from '@/lib/cn';
import type { ChatMessage, ClauseSuggestion } from '@/lib/ai/types';
import { quickPrompts } from '@/lib/mock/ai-contract';
import { focusRing } from './risk-styles';

interface ChatPanelProps {
  messages: ChatMessage[];
  pending: boolean;
  error: string | null;
  draft: string;
  onDraftChange: (value: string) => void;
  onSend: (text: string) => void;
  onRetry: () => void;
  contextLabel: string | null;
  onClearContext: () => void;
  focusSignal: number;
  isApplied: (suggestion: ClauseSuggestion) => boolean;
  onInsert: (suggestion: ClauseSuggestion) => void;
}

function TypingIndicator() {
  return (
    <div role="status" className="flex items-center gap-3 text-small text-ink-muted">
      <span aria-hidden="true" className="flex gap-1">
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            className="h-1.5 w-1.5 animate-pulse rounded-full bg-ink-muted"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </span>
      Menyusun jawaban
    </div>
  );
}

export function ChatPanel({
  messages,
  pending,
  error,
  draft,
  onDraftChange,
  onSend,
  onRetry,
  contextLabel,
  onClearContext,
  focusSignal,
  isApplied,
  onInsert,
}: ChatPanelProps) {
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages, pending, error]);

  useEffect(() => {
    if (focusSignal > 0) inputRef.current?.focus();
  }, [focusSignal]);

  // Kolom chat tumbuh sampai empat baris.
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
  }, [draft]);

  const submit = () => {
    if (!draft.trim() || pending) return;
    onSend(draft);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div ref={logRef} role="log" aria-live="polite" aria-label="Percakapan dengan Legal Co-Pilot" className="min-h-0 flex-1 overflow-y-auto p-4 md:p-8">
        <div className="flex flex-col gap-6">
          {messages.map((message) => {
            const mine = message.role === 'user';
            const suggestion = message.suggestion;
            const applied = suggestion ? isApplied(suggestion) : false;
            return (
              <FadeSlide key={message.id} className={cn('flex flex-col gap-2', mine ? 'items-end' : 'items-start')}>
                <p className="flex items-center gap-2 text-caption text-ink-muted">
                  {!mine && <Icon icon={Scale} size={14} />}
                  {mine ? 'Anda' : 'Legal Co-Pilot'}
                </p>
                <div
                  className={cn(
                    'max-w-[68ch] whitespace-pre-line rounded-card border px-4 py-3 text-small leading-[1.6]',
                    mine ? 'border-line bg-surface-muted' : 'border-line bg-surface',
                  )}
                >
                  {message.content}
                </div>
                {suggestion && (
                  <div className="w-full max-w-[68ch] rounded-card border border-line-strong bg-surface p-4">
                    <p className="text-caption font-medium text-ink-muted">Usulan revisi, {suggestion.clauseNumber}</p>
                    <p className="mt-2 text-small leading-[1.6]">{suggestion.text}</p>
                    <div className="mt-3">
                      {applied ? (
                        <p className="flex min-h-11 items-center gap-2 text-small font-medium text-risk-low">
                          <Icon icon={Check} size={16} />
                          Sudah disisipkan ke {suggestion.clauseNumber}
                        </p>
                      ) : (
                        <Button size="sm" onClick={() => onInsert(suggestion)}>
                          Sisipkan ke Kontrak
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </FadeSlide>
            );
          })}
          {pending && <TypingIndicator />}
          {error && (
            <div role="alert" className="flex flex-wrap items-center gap-3 rounded-control border border-risk-high-line bg-risk-high-soft p-3 text-small text-risk-high">
              <span className="flex-1">{error}</span>
              <Button variant="secondary" size="sm" onClick={onRetry}>
                Coba lagi
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-line bg-canvas p-4 md:px-8">
        <div className="mb-3 flex flex-wrap gap-2">
          {quickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={pending}
              onClick={() => onSend(prompt)}
              className={cn(
                'min-h-11 rounded-full border border-line-strong bg-surface px-4 text-left text-small text-ink-muted transition-colors duration-200 ease-luxe',
                'enabled:hover:text-ink enabled:active:text-ink disabled:cursor-not-allowed disabled:opacity-50',
                focusRing,
              )}
            >
              {prompt}
            </button>
          ))}
        </div>

        {contextLabel && (
          <div className="mb-2 inline-flex min-h-8 items-center gap-2 rounded-full border border-line bg-surface-muted py-1 pl-3 pr-1 text-caption">
            <span>Konteks: {contextLabel}</span>
            <button
              type="button"
              onClick={onClearContext}
              aria-label="Hapus konteks pasal"
              className={cn('flex h-8 w-8 items-center justify-center rounded-full text-ink-muted hover:text-ink active:text-ink', focusRing)}
            >
              <Icon icon={X} size={14} />
            </button>
          </div>
        )}

        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            rows={1}
            value={draft}
            onChange={(e) => onDraftChange(e.target.value)}
            onKeyDown={onKeyDown}
            aria-label="Tulis pertanyaan tentang kontrak"
            placeholder="Tanyakan apa saja tentang kontrak ini"
            className="min-h-11 flex-1 resize-none rounded-control border border-line-strong bg-surface px-4 py-2.5 font-sans text-body leading-[1.6] text-ink placeholder:text-ink-muted/70 transition-colors duration-200 ease-luxe hover:border-ink-muted focus-visible:border-focus focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-focus"
          />
          <Button
            aria-label="Kirim pertanyaan"
            className="w-11 shrink-0 px-0"
            disabled={!draft.trim() || pending}
            onClick={submit}
          >
            <Icon icon={SendHorizontal} />
          </Button>
        </div>
        <p className="mt-2 text-caption leading-[1.55] text-ink-muted">
          Jawaban AI membantu memahami kontrak dan bukan nasihat hukum.
        </p>
      </div>
    </div>
  );
}