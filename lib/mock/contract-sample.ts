export interface Finding {
  flag: string;
  headline: string;
  reason: string;
  fix: string;
}

export interface Clause {
  id: string;
  number: string;
  title: string;
  text: string;
  risk: number;
  finding?: Finding;
}

export const clauses: Clause[] = [
  {
    id: 'p3',
    number: 'Pasal 3',
    title: 'Ruang lingkup dan revisi',
    risk: 12,
    text: 'Freelancer menyerahkan hasil kerja dalam tiga tahap. Revisi di luar dua putaran dikenakan biaya tambahan sesuai tarif per jam yang disepakati.',
  },
  {
    id: 'p5',
    number: 'Pasal 5',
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
    id: 'p7',
    number: 'Pasal 7',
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
    id: 'p9',
    number: 'Pasal 9',
    title: 'Larangan bersaing',
    risk: 79,
    text: 'Selama kontrak berlaku dan 24 bulan setelahnya, Freelancer dilarang mengerjakan proyek untuk perusahaan lain di industri yang sama di seluruh Indonesia.',
    finding: {
      flag: '24 bulan setelahnya, Freelancer dilarang mengerjakan proyek untuk perusahaan lain di industri yang sama di seluruh Indonesia',
      headline: 'Non-compete terlalu lama dan luas',
      reason:
        'Larangan 24 bulan di seluruh Indonesia tanpa kompensasi membatasi penghasilan Anda dan sulit ditegakkan. Batasi pada pesaing langsung selama kontrak.',
      fix: 'Selama kontrak berlaku, Freelancer tidak mengerjakan proyek untuk pesaing langsung yang tercantum dalam Lampiran B. Pembatasan berakhir bersamaan dengan kontrak.',
    },
  },
  {
    id: 'p11',
    number: 'Pasal 11',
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
];

export const scanOrder = ['p5', 'p7', 'p9', 'p11'] as const;
export const findingOrder = ['p7', 'p9', 'p11', 'p5'] as const;
