import { sampleContract } from '@/lib/mock/ai-contract';
import { uid } from './uid';
import type { ChatReply, ChatRequest, ClauseSuggestion } from './types';

/**
 * Responder tiruan. Dipakai oleh app/api/ai-chat/route.ts sampai model AI
 * sungguhan tersambung. Berbasis kata kunci, tanpa jaringan.
 */
export function generateMockReply(request: ChatRequest): ChatReply {
  const question = [...request.messages].reverse().find((m) => m.role === 'user')?.content.toLowerCase() ?? '';
  const context = request.contextClauseId
    ? sampleContract.clauses.find((c) => c.id === request.contextClauseId)
    : undefined;

  const suggestion = (clauseId: string, text: string): ClauseSuggestion => {
    const clause = sampleContract.clauses.find((c) => c.id === clauseId);
    return { clauseId, clauseNumber: clause?.number ?? '', text };
  };
  const reply = (content: string, s?: ClauseSuggestion): ChatReply => ({ id: uid(), content, suggestion: s });

  if (/net-?14/.test(question)) {
    return reply(
      'Net-14 mempercepat arus kas Anda dibanding Net-30. Yang lebih penting, tenggat sebaiknya dihitung dari penerimaan faktur, bukan dari persetujuan sepihak. Usulan di bawah memuat keduanya.',
      suggestion(
        'c4',
        'Pembayaran dilakukan 14 hari (Net-14) setelah faktur diterima. Faktur dianggap disetujui bila Perusahaan tidak mengajukan keberatan tertulis dalam 5 hari kerja.',
      ),
    );
  }

  if (/ringkas|kewajiban/.test(question)) {
    return reply(
      [
        'Kewajiban Anda sebagai Freelancer menurut dokumen ini:',
        '- Menyerahkan hasil kerja dalam tiga tahap, dengan dua putaran revisi (Pasal 3).',
        '- Menjaga kerahasiaan informasi Perusahaan selama kontrak dan dua tahun sesudahnya (Pasal 6).',
        '- Mengalihkan seluruh hak IP, termasuk karya lama dan alat bantu Anda (Pasal 5). Ini perlu dinegosiasikan.',
        '- Tidak mengerjakan proyek untuk perusahaan lain di industri yang sama selama 24 bulan setelah kontrak (Pasal 7). Ini juga perlu dinegosiasikan.',
      ].join('\n'),
    );
  }

  if (/non-?compete|bersaing/.test(question)) {
    const clause = sampleContract.clauses.find((c) => c.id === 'c7');
    return reply(
      'Larangan 24 bulan setelah kontrak di seluruh Indonesia tergolong luas, apalagi tanpa kompensasi. Praktik yang lebih lazim membatasi larangan selama kontrak berjalan dan hanya terhadap pesaing langsung yang disebutkan. Penegakan klausul seluas ini dapat dipertanyakan, tetapi lebih aman menegosiasikannya sebelum Anda menandatangani.\n\nBerikut usulan kalimat pengganti.',
      suggestion('c7', clause?.finding?.fix ?? ''),
    );
  }

  if (context?.finding) {
    return reply(
      `${context.number} (${context.title}): ${context.finding.reason}\n\nUsulan di bawah mempertahankan tujuan Perusahaan sambil membatasi risiko bagi Anda.`,
      suggestion(context.id, context.finding.fix),
    );
  }

  if (context) {
    return reply(
      `${context.number} (${context.title}) tidak menunjukkan temuan risiko dan sejalan dengan praktik yang lazim. Bila ada kalimat yang membuat Anda ragu, tuliskan kalimatnya dan saya bantu menjelaskan.`,
    );
  }

  return reply(
    'Saya bisa menjelaskan risiko suatu pasal, meringkas kewajiban Anda, atau menyusun usulan revisi. Pilih pasal lewat tombol “Tanyakan ke AI”, atau tuliskan pertanyaan yang lebih spesifik.',
  );
}
