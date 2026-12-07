/** Skor risiko sebuah pasal setelah diperbaiki */
export const FIXED_RISK = 10;

export interface Finding {
  /** Frasa persis di dalam teks pasal yang digarisbawahi */
  flag: string;
  headline: string;
  /** Alasan hukum singkat */
  reason: string;
  /** Kalimat pengganti: menggantikan seluruh isi pasal */
  fix: string;
}

export interface ContractClause {
  id: string;
  number: string;
  title: string;
  text: string;
  /** Skor risiko 0 sampai 100 (makin tinggi makin berisiko) */
  risk: number;
  finding?: Finding;
}

export const sampleContract = {
  fileName: 'Perjanjian_Freelance_Desain_UI.pdf',
  title: 'Perjanjian Kerja Freelance',
  parties: 'PT Arunika Kreatif dan Rina Kusuma',
  clauses: [
    {
      id: 'c1',
      number: 'Pasal 1',
      title: 'Para pihak',
      risk: 8,
      text: 'Perjanjian ini dibuat antara PT Arunika Kreatif (“Perusahaan”) dan Rina Kusuma, freelancer di bidang desain antarmuka (“Freelancer”). Kedua pihak bertindak atas kemauan sendiri dan berwenang menandatangani perjanjian ini.',
    },
    {
      id: 'c2',
      number: 'Pasal 2',
      title: 'Jangka waktu',
      risk: 10,
      text: 'Perjanjian berlaku selama tiga bulan sejak tanggal penandatanganan dan dapat diperpanjang melalui addendum tertulis yang disetujui kedua pihak.',
    },
    {
      id: 'c3',
      number: 'Pasal 3',
      title: 'Ruang lingkup dan revisi',
      risk: 12,
      text: 'Freelancer menyerahkan hasil kerja dalam tiga tahap. Revisi di luar dua putaran dikenakan biaya tambahan sesuai tarif per jam yang disepakati.',
    },
    {
      id: 'c4',
      number: 'Pasal 4',
      title: 'Pembayaran',
      risk: 48,
      text: 'Pembayaran dilakukan 30 hari setelah faktur diterima dan disetujui oleh Perusahaan (Net-30). Perusahaan menentukan sendiri batas waktu persetujuan faktur.',
      finding: {
        flag: 'Perusahaan menentukan sendiri batas waktu persetujuan faktur',
        headline: 'Net-30 tanpa batas persetujuan',
        reason:
          'Tenggat 30 hari baru berjalan setelah persetujuan sepihak, sehingga pembayaran bisa tertunda tanpa batas. Tetapkan masa tinjau faktur.',
        fix: 'Pembayaran dilakukan 14 hari setelah faktur diterima. Faktur dianggap disetujui bila Perusahaan tidak mengajukan keberatan tertulis dalam 5 hari kerja.',
      },
    },
    {
      id: 'c5',
      number: 'Pasal 5',
      title: 'Hak kekayaan intelektual',
      risk: 88,
      text: 'Seluruh hak kekayaan intelektual atas hasil kerja, termasuk karya yang dibuat sebelum perjanjian ini dan alat bantu milik Freelancer, dialihkan sepenuhnya kepada Perusahaan tanpa batas waktu dan wilayah, tanpa kompensasi tambahan.',
      finding: {
        flag: 'termasuk karya yang dibuat sebelum perjanjian ini dan alat bantu milik Freelancer',
        headline: 'Pengalihan IP terlalu luas',
        reason:
          'Pengalihan mencakup karya lama dan alat kerja Anda, melampaui lingkup proyek. Praktik yang lazim: hanya hasil kerja yang diserahkan, setelah pembayaran lunas.',
        fix: 'Hak kekayaan intelektual atas hasil kerja yang diserahkan dialihkan kepada Perusahaan setelah pembayaran lunas. Karya yang dibuat sebelum perjanjian ini dan alat bantu tetap menjadi milik Freelancer.',
      },
    },
    {
      id: 'c6',
      number: 'Pasal 6',
      title: 'Kerahasiaan',
      risk: 15,
      text: 'Freelancer menjaga kerahasiaan informasi non-publik Perusahaan yang diterima selama pengerjaan dan hanya menggunakannya untuk kepentingan proyek ini. Kewajiban ini berlaku selama kontrak dan dua tahun setelahnya.',
    },
    {
      id: 'c7',
      number: 'Pasal 7',
      title: 'Larangan bersaing',
      risk: 79,
      text: 'Selama kontrak berlaku dan 24 bulan setelahnya, Freelancer dilarang mengerjakan proyek untuk perusahaan lain di industri yang sama di seluruh Indonesia.',
      finding: {
        flag: '24 bulan setelahnya, Freelancer dilarang mengerjakan proyek untuk perusahaan lain di industri yang sama di seluruh Indonesia',
        headline: 'Non-compete terlalu lama dan luas',
        reason:
          'Larangan 24 bulan di seluruh Indonesia tanpa kompensasi membatasi penghasilan Anda dan penegakannya dapat dipertanyakan. Batasi pada pesaing langsung selama kontrak.',
        fix: 'Selama kontrak berlaku, Freelancer tidak mengerjakan proyek untuk pesaing langsung yang tercantum dalam Lampiran B. Pembatasan berakhir bersamaan dengan kontrak.',
      },
    },
    {
      id: 'c8',
      number: 'Pasal 8',
      title: 'Pemutusan perjanjian',
      risk: 52,
      text: 'Perusahaan dapat mengakhiri perjanjian kapan saja dengan pemberitahuan tertulis 3 hari, tanpa kewajiban membayar pekerjaan yang belum diserahkan.',
      finding: {
        flag: 'tanpa kewajiban membayar pekerjaan yang belum diserahkan',
        headline: 'Pemutusan sepihak tanpa pembayaran',
        reason:
          'Pekerjaan yang sudah berjalan tidak dibayar bila kontrak diputus. Minta pembayaran proporsional dan masa pemberitahuan yang lebih panjang.',
        fix: 'Perusahaan dapat mengakhiri perjanjian dengan pemberitahuan tertulis 14 hari dan membayar pekerjaan yang telah dikerjakan secara proporsional.',
      },
    },
    {
      id: 'c9',
      number: 'Pasal 9',
      title: 'Penyelesaian sengketa',
      risk: 14,
      text: 'Sengketa diselesaikan lebih dulu melalui musyawarah. Bila tidak tercapai dalam 30 hari, para pihak menyelesaikannya melalui mediasi atau pengadilan negeri yang disepakati bersama.',
    },
  ] satisfies ContractClause[] as ContractClause[],
};

export const quickPrompts = [
  'Apakah klausul Non-Compete ini wajar?',
  'Ubah termin jadi Net-14',
  'Ringkas kewajiban saya',
] as const;