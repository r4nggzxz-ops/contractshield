/** Kontrak data antara UI chat dan endpoint /api/ai-chat. */

export interface ClauseSuggestion {
  clauseId: string;
  clauseNumber: string;
  /** Teks pengganti untuk seluruh isi pasal */
  text: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  suggestion?: ClauseSuggestion;
}

export interface ChatDocument {
  fileName: string;
  clauses: { id: string; number: string; title: string; text: string }[];
}

export interface ChatRequest {
  /** Riwayat percakapan, pesan terakhir adalah pertanyaan terbaru */
  messages: Pick<ChatMessage, 'role' | 'content'>[];
  /** Pasal yang sedang dibahas (dari tombol "Tanyakan ke AI"), bila ada */
  contextClauseId: string | null;
  /** Isi kontrak saat ini, termasuk revisi yang sudah diterapkan */
  document: ChatDocument;
}

export interface ChatReply {
  id: string;
  content: string;
  suggestion?: ClauseSuggestion;
}