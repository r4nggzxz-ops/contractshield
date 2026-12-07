import type { RiskLevel } from '@/lib/design-tokens';

export type PaymentTerm = 'net7' | 'net14' | 'net30' | 'milestone';
export type IpOption = 'transfer' | 'exclusive' | 'freelancer';

export interface GeneratorParams {
  company: string;
  freelancer: string;
  project: string;
  months: number;
  value: number;
  payment: PaymentTerm;
  ip: IpOption;
  nda: boolean;
  revisionLimit: boolean;
}

export const generatorDefaults: GeneratorParams = {
  company: 'PT Arunika Kreatif',
  freelancer: 'Rina Kusuma',
  project: 'Redesain Aplikasi Mobile',
  months: 3,
  value: 48_000_000,
  payment: 'net14',
  ip: 'transfer',
  nda: true,
  revisionLimit: true,
};

export const paymentOptions: { id: PaymentTerm; label: string; note: string }[] = [
  { id: 'net7', label: 'Net-7', note: '7 hari setelah faktur' },
  { id: 'net14', label: 'Net-14', note: '14 hari setelah faktur' },
  { id: 'net30', label: 'Net-30', note: '30 hari setelah faktur' },
  { id: 'milestone', label: 'Milestone', note: '4 termin masing-masing 25%' },
];

export const ipOptions: { id: IpOption; label: string; note: string }[] = [
  { id: 'transfer', label: 'Dialihkan setelah lunas', note: 'Hak atas hasil kerja pindah ke Perusahaan setelah pembayaran lunas.' },
  { id: 'exclusive', label: 'Lisensi eksklusif', note: 'Freelancer tetap pemilik, Perusahaan memegang lisensi eksklusif.' },
  { id: 'freelancer', label: 'Freelancer pemilik', note: 'Perusahaan menerima lisensi non-eksklusif untuk kegiatan usahanya.' },
];

export const formatRupiah = (n: number): string => `Rp${Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;

export interface DraftClause {
  number: string;
  title: string;
  text: string;
}

function paymentText(p: GeneratorParams): string {
  if (p.payment === 'milestone') {
    return `Pembayaran dibagi dalam empat termin masing-masing 25% (${formatRupiah(p.value / 4)}): saat penandatanganan, setelah tahap pertama, setelah tahap kedua, dan setelah serah terima akhir. Setiap termin dibayar paling lambat 14 hari setelah faktur diterima.`;
  }
  const days = { net7: 7, net14: 14, net30: 30 }[p.payment];
  return `Pembayaran dilakukan paling lambat ${days} hari setelah faktur diterima (Net-${days}). Faktur dianggap disetujui bila Perusahaan tidak mengajukan keberatan tertulis dalam 5 hari kerja.`;
}

export function ipText(ip: IpOption): string {
  if (ip === 'transfer') {
    return 'Hak kekayaan intelektual atas hasil kerja yang diserahkan dialihkan kepada Perusahaan setelah pembayaran lunas. Karya yang dibuat sebelum perjanjian ini dan alat bantu milik Freelancer tetap menjadi milik Freelancer.';
  }
  if (ip === 'exclusive') {
    return 'Freelancer tetap menjadi pemilik hak cipta atas hasil kerja dan memberikan lisensi eksklusif kepada Perusahaan untuk penggunaan komersial di seluruh wilayah, berlaku setelah pembayaran lunas.';
  }
  return 'Freelancer tetap menjadi pemilik hak kekayaan intelektual atas hasil kerja. Perusahaan menerima lisensi non-eksklusif untuk menggunakan hasil kerja dalam kegiatan usahanya.';
}

export function buildContractDraft(p: GeneratorParams): DraftClause[] {
  const company = p.company.trim() || '[nama perusahaan]';
  const freelancer = p.freelancer.trim() || '[nama freelancer]';
  const project = p.project.trim() || '[nama proyek]';

  const items: Omit<DraftClause, 'number'>[] = [
    {
      title: 'Para pihak',
      text: `Perjanjian ini dibuat antara ${company} (“Perusahaan”) dan ${freelancer} (“Freelancer”) untuk pengerjaan proyek ${project}.`,
    },
    {
      title: 'Jangka waktu',
      text: `Perjanjian berlaku selama ${p.months} bulan sejak tanggal penandatanganan dan dapat diperpanjang melalui addendum tertulis yang disetujui kedua pihak.`,
    },
    {
      title: 'Ruang lingkup',
      text: `Freelancer mengerjakan dan menyerahkan hasil kerja proyek ${project} sesuai brief yang disepakati. ${
        p.revisionLimit
          ? 'Revisi di luar dua putaran dikenakan biaya tambahan sesuai tarif per jam yang disepakati.'
          : 'Jumlah putaran revisi disepakati secara tertulis sebelum pengerjaan dimulai.'
      }`,
    },
    { title: 'Nilai kontrak dan pembayaran', text: `Nilai kontrak sebesar ${formatRupiah(p.value)}. ${paymentText(p)}` },
    { title: 'Hak kekayaan intelektual', text: ipText(p.ip) },
  ];
  if (p.nda) {
    items.push({
      title: 'Kerahasiaan',
      text: 'Freelancer menjaga kerahasiaan informasi non-publik Perusahaan yang diterima selama pengerjaan dan hanya menggunakannya untuk kepentingan proyek ini. Kewajiban ini berlaku selama kontrak dan dua tahun setelahnya.',
    });
  }
  items.push(
    {
      title: 'Pemutusan',
      text: 'Masing-masing pihak dapat mengakhiri perjanjian dengan pemberitahuan tertulis 14 hari. Perusahaan membayar pekerjaan yang telah dikerjakan secara proporsional sampai tanggal pemutusan.',
    },
    {
      title: 'Penyelesaian sengketa',
      text: 'Sengketa diselesaikan lebih dulu melalui musyawarah. Bila tidak tercapai dalam 30 hari, para pihak menyelesaikannya melalui mediasi atau pengadilan negeri yang disepakati bersama.',
    },
  );
  return items.map((item, i) => ({ number: `Pasal ${i + 1}`, ...item }));
}

export function draftToText(p: GeneratorParams): string {
  const body = buildContractDraft(p)
    .map((c) => `${c.number}. ${c.title}\n${c.text}`)
    .join('\n\n');
  return `PERJANJIAN KERJA FREELANCE\n\n${body}\n\nDitandatangani pada tanggal ____________________\n\nPerusahaan: ____________________\nFreelancer: ____________________\n`;
}

export interface ReviewItem {
  label: string;
  level: RiskLevel;
  note: string;
}

/** Pemeriksaan keseimbangan cepat atas parameter yang dipilih. */
export function reviewDraft(p: GeneratorParams): ReviewItem[] {
  return [
    p.payment === 'net30'
      ? { label: 'Termin pembayaran', level: 'medium', note: 'Net-30 menunda arus kas freelancer. Pertimbangkan Net-14.' }
      : { label: 'Termin pembayaran', level: 'low', note: 'Tenggat jelas dan dihitung dari penerimaan faktur.' },
    p.ip === 'transfer'
      ? { label: 'Hak kekayaan intelektual', level: 'low', note: 'Pengalihan terbatas pada hasil kerja dan setelah lunas.' }
      : { label: 'Hak kekayaan intelektual', level: 'medium', note: 'Skema lisensi perlu disetujui kedua pihak sebelum ditandatangani.' },
    p.revisionLimit
      ? { label: 'Batas revisi', level: 'low', note: 'Dua putaran revisi, sisanya berbiaya.' }
      : { label: 'Batas revisi', level: 'medium', note: 'Jumlah revisi belum dibatasi. Sepakati secara tertulis.' },
    p.nda
      ? { label: 'Kerahasiaan', level: 'low', note: 'Klausul kerahasiaan disertakan.' }
      : { label: 'Kerahasiaan', level: 'medium', note: 'Tanpa klausul kerahasiaan, informasi Perusahaan kurang terlindungi.' },
  ];
}