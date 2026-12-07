import { freelancer, type CheckFinding, type VaultContract } from '@/lib/mock/freelancer';

/** Skor keadilan kontrak: kebalikan dari skor risiko. */
export const fairnessScore = (contract: VaultContract): number => 100 - contract.riskScore;

/** Temuan yang layak dinegosiasikan (risiko sedang dan tinggi). */
export const negotiable = (contract: VaultContract): CheckFinding[] =>
  contract.findings.filter((f) => f.level !== 'low');

/** Draf pesan kepada HRD berisi permintaan penyesuaian. */
export function buildNegotiationMessage(contract: VaultContract): string {
  const items = negotiable(contract);
  const list = items
    .map((f, i) => `${i + 1}. ${f.clause}: ${f.headline}.\nUsulan: ${f.ask}`)
    .join('\n\n');
  return [
    `Yth. Tim HRD ${contract.company},`,
    `Terima kasih atas penawaran "${contract.title}". Sebelum menandatangani, saya mengajukan penyesuaian berikut:`,
    list,
    'Saya terbuka untuk berdiskusi agar kedua pihak sepakat. Terima kasih.',
    `Salam,\n${freelancer.name}`,
  ].join('\n\n');
}