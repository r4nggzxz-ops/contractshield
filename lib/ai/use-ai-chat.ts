'use client';

import { useCallback, useRef, useState } from 'react';
import { requestAiReply } from './chat-client';
import type { ChatDocument, ChatMessage, ChatRequest } from './types';
import { uid } from './uid';

const WELCOME: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Saya sudah membaca kontrak ini. Pilih pasal lewat tombol “Tanyakan ke AI”, atau mulai dari salah satu pertanyaan di bawah.',
};

type History = ChatRequest['messages'];

/** Hook percakapan. `getDocument` harus stabil (useCallback) dan mengembalikan isi kontrak terkini. */
export function useAiChat(getDocument: () => ChatDocument) {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesRef = useRef(messages);
  messagesRef.current = messages;
  const lastRequest = useRef<{ history: History; contextClauseId: string | null } | null>(null);

  const run = useCallback(
    async (history: History, contextClauseId: string | null) => {
      lastRequest.current = { history, contextClauseId };
      setPending(true);
      setError(null);
      try {
        const reply = await requestAiReply({ messages: history, contextClauseId, document: getDocument() });
        setMessages((m) => [...m, { id: reply.id, role: 'assistant', content: reply.content, suggestion: reply.suggestion }]);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Terjadi kesalahan. Coba lagi.');
      } finally {
        setPending(false);
      }
    },
    [getDocument],
  );

  const send = useCallback(
    (text: string, contextClauseId: string | null) => {
      const content = text.trim();
      if (!content || pending) return;
      const userMessage: ChatMessage = { id: uid(), role: 'user', content };
      const history: History = [...messagesRef.current.filter((m) => m.id !== WELCOME.id), userMessage].map(
        ({ role, content: c }) => ({ role, content: c }),
      );
      setMessages((m) => [...m, userMessage]);
      void run(history, contextClauseId);
    },
    [pending, run],
  );

  const retry = useCallback(() => {
    if (lastRequest.current && !pending) void run(lastRequest.current.history, lastRequest.current.contextClauseId);
  }, [pending, run]);

  return { messages, pending, error, send, retry };
}