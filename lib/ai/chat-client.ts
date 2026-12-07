import type { ChatReply, ChatRequest } from './types';

/** Satu-satunya tempat UI berbicara dengan backend AI. */
export async function requestAiReply(payload: ChatRequest, signal?: AbortSignal): Promise<ChatReply> {
  const response = await fetch('/api/ai-chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal,
  });
  if (!response.ok) {
    throw new Error('Layanan AI sedang tidak dapat dihubungi. Coba lagi sebentar lagi.');
  }
  return (await response.json()) as ChatReply;
}