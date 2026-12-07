import type { IpOption } from '@/lib/ai/generator';

export type ApplicantStatus = 'new' | 'shortlisted' | 'rejected' | 'contract';

export const statusLabels: Record<ApplicantStatus, string> = {
  new: 'Baru',
  shortlisted: 'Shortlist',
  rejected: 'Ditolak',
  contract: 'Kontrak dibuat',
};

export interface MatchBreakdown {
  skills: number;
  experience: number;
  portfolio: number;
  rate: number;
}

export interface Applicant {
  id: string;
  name: string;
  role: string;
  city: string;
  /** Lowongan yang dilamar */
  position: string;
  /** AI Match Score 0 sampai 100 */
  match: number;
  breakdown: MatchBreakdown;
  rate: string;
  years: number;
  portfolioCount: number;
  skills: string[];
  summary: string;
  strengths: string[];
  concerns: string[];
  applied: string;
  status: ApplicantStatus;
}

export const applicants: Applicant[] = [
  {
    id: 'a1', name: 'Rina Kusuma', role: 'UI Designer', city: 'Jakarta', position: 'UI Designer, Aplikasi Mobile',
    match: 92, breakdown: { skills: 95, experience: 93, portfolio: 94, rate: 78 },
    rate: 'Rp325.000/jam', years: 6, portfolioCount: 14, skills: ['Figma', 'Design system', 'Prototyping', 'Riset pengguna'],
    summary: 'Portofolio produk mobile yang kuat dan pengalaman membangun design system. Tarif sedikit di atas anggaran posisi.',
    strengths: ['6 tahun mengerjakan produk mobile dan design system', '14 proyek di portofolio, lengkap dengan studi kasus'],
    concerns: ['Tarif di atas median anggaran posisi', 'Ketersediaan penuh baru mulai Januari'],
    applied: '20 menit lalu', status: 'new',
  },
  {
    id: 'a2', name: 'Dimas Pratama', role: 'Front-End Developer', city: 'Bandung', position: 'Front-End Developer, Portal Klien',
    match: 87, breakdown: { skills: 90, experience: 85, portfolio: 84, rate: 90 },
    rate: 'Rp300.000/jam', years: 5, portfolioCount: 9, skills: ['React', 'TypeScript', 'Next.js', 'Tailwind'],
    summary: 'Menguasai tumpukan teknologi yang dibutuhkan dan pernah menangani portal berpengguna besar.',
    strengths: ['Mahir React, TypeScript, dan Next.js', 'Pernah menangani portal dengan 200 ribu pengguna'],
    concerns: ['Belum ada pengalaman proyek legal-tech', 'Studi kasus tertulis di portofolio masih sedikit'],
    applied: '2 jam lalu', status: 'shortlisted',
  },
  {
    id: 'a3', name: 'Bagas Wibowo', role: 'Penulis Teknis', city: 'Yogyakarta', position: 'Penulis Konten Teknis',
    match: 81, breakdown: { skills: 84, experience: 78, portfolio: 82, rate: 80 },
    rate: 'Rp180.000/jam', years: 3, portfolioCount: 11, skills: ['Dokumentasi API', 'Panduan pengguna', 'Editing', 'SEO'],
    summary: 'Terbiasa menulis dokumentasi teknis dan menerima revisi cepat. Pengalaman profesionalnya masih tergolong singkat.',
    strengths: ['Menulis dokumentasi API dan panduan pengguna', 'Terbiasa dengan siklus revisi cepat'],
    concerns: ['Baru 3 tahun pengalaman profesional', 'Belum pernah menulis untuk audiens hukum'],
    applied: 'Kemarin', status: 'new',
  },
  {
    id: 'a4', name: 'Salsabila Nur', role: 'Penulis Teknis', city: 'Surabaya', position: 'Penulis Konten Teknis',
    match: 74, breakdown: { skills: 76, experience: 70, portfolio: 72, rate: 78 },
    rate: 'Rp200.000/jam', years: 4, portfolioCount: 4, skills: ['Hukum bisnis', 'Penulisan populer', 'Riset'],
    summary: 'Latar belakang hukum bisnis memberi nilai tambah, tetapi portofolio digitalnya masih baru.',
    strengths: ['Latar belakang hukum bisnis', 'Gaya tulisan jernih dan ringkas'],
    concerns: ['Portofolio digital baru berisi 4 proyek', 'Belum familier dengan alur kerja dokumentasi produk'],
    applied: 'Kemarin', status: 'new',
  },
  {
    id: 'a5', name: 'Nadia Hartono', role: 'Video Editor', city: 'Jakarta', position: 'Video Editor, Kampanye Q4',
    match: 69, breakdown: { skills: 72, experience: 70, portfolio: 66, rate: 68 },
    rate: 'Rp250.000/jam', years: 5, portfolioCount: 18, skills: ['Premiere Pro', 'Motion graphics', 'Color grading'],
    summary: 'Pengalaman editing kampanye merek yang solid. Sedikit di bawah kriteria motion graphics.',
    strengths: ['18 karya kampanye merek', 'Alur kerja yang rapi dan tepat waktu'],
    concerns: ['Motion graphics masih tingkat menengah', 'Tarif di atas anggaran posisi'],
    applied: '2 hari lalu', status: 'shortlisted',
  },
  {
    id: 'a6', name: 'Fajar Ramadhan', role: 'Data Analyst', city: 'Malang', position: 'Data Analyst, Laporan Kinerja',
    match: 64, breakdown: { skills: 68, experience: 62, portfolio: 60, rate: 70 },
    rate: 'Rp220.000/jam', years: 3, portfolioCount: 6, skills: ['SQL', 'Python', 'Looker'],
    summary: 'Dasar analitik kuat, namun belum ada pengalaman membangun dasbor untuk manajemen.',
    strengths: ['Mahir SQL dan Python', 'Pernah mengotomatiskan laporan bulanan'],
    concerns: ['Belum pernah membuat dasbor eksekutif', 'Portofolio minim visualisasi'],
    applied: '3 hari lalu', status: 'new',
  },
  {
    id: 'a7', name: 'Citra Anggraini', role: 'UX Researcher', city: 'Denpasar', position: 'UX Researcher, Riset Pengguna',
    match: 58, breakdown: { skills: 60, experience: 55, portfolio: 58, rate: 62 },
    rate: 'Rp240.000/jam', years: 2, portfolioCount: 5, skills: ['Wawancara pengguna', 'Usability testing'],
    summary: 'Metodologi riset sudah baik, tetapi pengalaman kerja masih di bawah kriteria minimum posisi.',
    strengths: ['Metodologi riset yang terstruktur', 'Laporan temuan yang mudah dibaca'],
    concerns: ['Pengalaman 2 tahun, kriteria minimal 4 tahun', 'Belum pernah memimpin studi lintas tim'],
    applied: '4 hari lalu', status: 'rejected',
  },
  {
    id: 'a8', name: 'Rizky Maulana', role: 'Front-End Developer', city: 'Medan', position: 'Front-End Developer, Portal Klien',
    match: 46, breakdown: { skills: 50, experience: 42, portfolio: 44, rate: 52 },
    rate: 'Rp150.000/jam', years: 1, portfolioCount: 3, skills: ['HTML', 'CSS', 'JavaScript'],
    summary: 'Masih di tahap awal karier dan belum menguasai React maupun TypeScript.',
    strengths: ['Tarif paling terjangkau', 'Cepat belajar menurut rujukan'],
    concerns: ['Belum menguasai React dan TypeScript', 'Portofolio berisi 3 proyek latihan'],
    applied: '5 hari lalu', status: 'new',
  },
];

/* ------------------------------------------------------------------ */
/* Company Playbook                                                     */
/* ------------------------------------------------------------------ */

export interface Playbook {
  payment: { enabled: boolean; maxNetDays: 7 | 14 | 30 };
  ip: { enabled: boolean; model: IpOption };
  nonCompete: { enabled: boolean; maxMonthsAfter: number };
  termination: { enabled: boolean; minNoticeDays: number };
  revisions: { enabled: boolean; maxRounds: number };
  confidentiality: { enabled: boolean; yearsAfter: number };
}

export const playbookDefaults: Playbook = {
  payment: { enabled: true, maxNetDays: 14 },
  ip: { enabled: true, model: 'transfer' },
  nonCompete: { enabled: true, maxMonthsAfter: 0 },
  termination: { enabled: true, minNoticeDays: 14 },
  revisions: { enabled: true, maxRounds: 2 },
  confidentiality: { enabled: true, yearsAfter: 2 },
};