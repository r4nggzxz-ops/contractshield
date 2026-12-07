import { ipText } from '@/lib/ai/generator';
import type { Playbook } from '@/lib/mock/admin';

export type RuleId = keyof Playbook;

export interface RuleView {
  id: RuleId;
  title: string;
  description: string;
  enabled: boolean;
  /** Teks klausul standar yang dipakai AI saat menulis ulang pasal */
  clause: string;
}

export function playbookRules(p: Playbook): RuleView[] {
  return [
    {
      id: 'payment',
      title: 'Termin pembayaran',
      description: 'Tenggat pembayaran paling lama yang diterima perusahaan.',
      enabled: p.payment.enabled,
      clause: `Pembayaran dilakukan paling lambat ${p.payment.maxNetDays} hari setelah faktur diterima. Faktur dianggap disetujui bila tidak ada keberatan tertulis dalam 5 hari kerja.`,
    },
    {
      id: 'ip',
      title: 'Hak kekayaan intelektual',
      description: 'Skema kepemilikan hasil kerja yang menjadi standar perusahaan.',
      enabled: p.ip.enabled,
      clause: ipText(p.ip.model),
    },
    {
      id: 'nonCompete',
      title: 'Larangan bersaing',
      description: 'Batas durasi larangan bekerja untuk pesaing setelah kontrak berakhir.',
      enabled: p.nonCompete.enabled,
      clause:
        p.nonCompete.maxMonthsAfter === 0
          ? 'Larangan bersaing hanya berlaku selama kontrak berjalan dan terbatas pada pesaing langsung yang disebutkan dalam lampiran.'
          : `Larangan bersaing berlaku selama kontrak dan paling lama ${p.nonCompete.maxMonthsAfter} bulan setelahnya, terbatas pada pesaing langsung yang disebutkan dalam lampiran.`,
    },
    {
      id: 'termination',
      title: 'Pemutusan perjanjian',
      description: 'Masa pemberitahuan minimum sebelum perjanjian diakhiri.',
      enabled: p.termination.enabled,
      clause: `Masing-masing pihak dapat mengakhiri perjanjian dengan pemberitahuan tertulis paling singkat ${p.termination.minNoticeDays} hari. Pekerjaan yang telah dikerjakan dibayar secara proporsional.`,
    },
    {
      id: 'revisions',
      title: 'Batas revisi',
      description: 'Jumlah putaran revisi yang termasuk dalam nilai kontrak.',
      enabled: p.revisions.enabled,
      clause: `Revisi dibatasi ${p.revisions.maxRounds} putaran. Revisi tambahan dikenakan biaya sesuai tarif per jam yang disepakati.`,
    },
    {
      id: 'confidentiality',
      title: 'Kerahasiaan',
      description: 'Lama kewajiban menjaga informasi perusahaan setelah kontrak berakhir.',
      enabled: p.confidentiality.enabled,
      clause: `Kewajiban kerahasiaan berlaku selama kontrak dan ${p.confidentiality.yearsAfter} tahun setelahnya.`,
    },
  ];
}

export const activeRuleCount = (p: Playbook): number => playbookRules(p).filter((r) => r.enabled).length;