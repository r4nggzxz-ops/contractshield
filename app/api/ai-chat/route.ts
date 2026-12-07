import { NextResponse } from 'next/server';
import { generateMockReply } from '@/lib/ai/mock-responder';
import type { ChatReply, ChatRequest, ClauseSuggestion } from '@/lib/ai/types';

interface GeminiParsedResponse {
  content?: string;
  suggestion?: {
    clauseId?: string;
    clauseNumber?: string;
    text?: string;
  } | null;
}

function buildSystemPrompt(payload: ChatRequest): string {
  const contractText = payload.document.clauses
    .map((c) => `[id: ${c.id}] ${c.number} - ${c.title}\n${c.text}`)
    .join('\n\n');

  const focusedClause = payload.contextClauseId
    ? payload.document.clauses.find((c) => c.id === payload.contextClauseId)
    : null;

  return [
    'Kamu adalah asisten hukum kontrak AI dari ContractShield untuk freelancer dan HRD di Indonesia.',
    'Jawab dalam bahasa Indonesia yang jelas, praktis, dan langsung ke inti (maksimal 3-4 kalimat singkat, tanpa basa-basi).',
    'Selalu rujuk nomor pasal yang relevan dari kontrak di bawah ini.',
    '',
    `Nama dokumen: ${payload.document.fileName}`,
    focusedClause
      ? `Pasal yang sedang difokuskan pengguna: [id: ${focusedClause.id}] ${focusedClause.number} (${focusedClause.title})`
      : 'Pengguna bertanya tentang kontrak secara umum.',
    '',
    'Isi kontrak saat ini:',
    contractText,
    '',
    'Aturan output JSON:',
    '- "content": penjelasan/jawaban singkat untuk pengguna.',
    '- "suggestion": isi HANYA jika pengguna meminta revisi, perbaikan, atau redaksi baru untuk satu pasal spesifik. Jika tidak, isi null.',
    '- Jika "suggestion" diisi, "clauseId" dan "clauseNumber" HARUS persis sama dengan salah satu pasal di atas, dan "text" berisi teks lengkap pengganti pasal tersebut tanpa nomor/judul pasal.',
  ].join('\n');
}

function sanitizeSuggestion(
  raw: GeminiParsedResponse['suggestion'],
  clauses: ChatRequest['document']['clauses'],
): ClauseSuggestion | undefined {
  if (!raw?.clauseId || !raw.text?.trim()) return undefined;
  const matched = clauses.find((c) => c.id === raw.clauseId);
  if (!matched) return undefined;
  return {
    clauseId: matched.id,
    clauseNumber: matched.number,
    text: raw.text.trim(),
  };
}

export async function POST(request: Request) {
  let payload: ChatRequest;
  try {
    payload = (await request.json()) as ChatRequest;
  } catch {
    return NextResponse.json({ error: 'Permintaan tidak valid.' }, { status: 400 });
  }

  if (!Array.isArray(payload.messages) || payload.messages.length === 0) {
    return NextResponse.json({ error: 'Pesan tidak boleh kosong.' }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-flash-latest';

  if (!apiKey) {
    console.warn('[ai-chat] GEMINI_API_KEY belum diatur, memakai mock responder.');
    return NextResponse.json(generateMockReply(payload));
  }

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: buildSystemPrompt(payload) }],
        },
        contents: payload.messages.map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        })),
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 1200,
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              content: { type: 'STRING' },
              suggestion: {
                type: 'OBJECT',
                nullable: true,
                properties: {
                  clauseId: { type: 'STRING' },
                  clauseNumber: { type: 'STRING' },
                  text: { type: 'STRING' },
                },
                required: ['clauseId', 'clauseNumber', 'text'],
              },
            },
            required: ['content'],
          },
        },
      }),
    });

    if (!response.ok) {
      const detail = await response.text();
      console.error(`[ai-chat] Gemini error ${response.status}:`, detail);
      return NextResponse.json(generateMockReply(payload));
    }

    const data = await response.json();
    const rawText: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      console.error('[ai-chat] Respons Gemini kosong, fallback ke mock.');
      return NextResponse.json(generateMockReply(payload));
    }

    const parsed = JSON.parse(rawText) as GeminiParsedResponse;
    const content = parsed.content?.trim();
    if (!content) {
      return NextResponse.json(generateMockReply(payload));
    }

    const reply: ChatReply = {
      id: `ai-${Date.now()}`,
      content,
      suggestion: sanitizeSuggestion(parsed.suggestion, payload.document.clauses),
    };

    return NextResponse.json(reply);
  } catch (error) {
    console.error('[ai-chat] Gagal menghubungi Gemini, fallback ke mock:', error);
    return NextResponse.json(generateMockReply(payload));
  }
}