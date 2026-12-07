import type { RiskLevel } from '@/lib/design-tokens';
import { sampleContract } from '@/lib/mock/ai-contract';

export const freelancer = { name: 'Rina Kusuma', firstName: 'Rina', headline: 'UI Designer' };

/* ------------------------------------------------------------------ */
/* Lowongan                                                             */
/* ------------------------------------------------------------------ */

export type WorkMode = 'Remote' | 'Hybrid';

export interface Job {
  id: string;
  title: string;
  company: string;
  mode: WorkMode;
  location: string;
  duration: string;
  budget: string;
  skills: string[];
  posted: string;
  /** Kecocokan profil freelancer dengan lowongan, 0 sampai 100 */
  fit: number;
  /** Penilaian standar kontrak perusahaan */
  fairness: 'low' | 'medium';
}

export const jobs: Job[] = [
  { id: 'j1', title: 'UI Designer, Aplikasi Mobile', company: 'PT Arunika Kreatif', mode: 'Remote', location: 'Seluruh Indonesia', duration: '3 bulan', budget: 'Rp48.000.000', skills: ['Figma', 'Design system', 'Prototyping'], posted: '9 hari lalu', fit: 92, fairness: 'medium' },
  { id: 'j2', title: 'Product Designer, Dasbor Keuangan', company: 'Baruna Finance', mode: 'Hybrid', location: 'Jakarta', duration: '4 bulan', budget: 'Rp60.000.000', skills: ['Dasbor', 'Riset pengguna', 'Figma'], posted: '1 minggu lalu', fit: 88, fairness: 'low' },
  { id: 'j3', title: 'Content Designer, Onboarding', company: 'Tirtamas Digital', mode: 'Remote', location: 'Seluruh Indonesia', duration: '2 bulan', budget: 'Rp28.000.000', skills: ['UX writing', 'Alur pengguna'], posted: '2 minggu lalu', fit: 74, fairness: 'low' },
  { id: 'j4', title: 'Desainer Antarmuka, Portal Logistik', company: 'Nusantara Logistik', mode: 'Remote', location: 'Seluruh Indonesia', duration: '6 bulan', budget: 'Rp84.000.000', skills: ['Figma', 'Tabel data', 'Aksesibilitas'], posted: '3 hari lalu', fit: 85, fairness: 'medium' },
  { id: 'j5', title: 'Ilustrator Produk, Kampanye Q1', company: 'Kopi Senja Digital', mode: 'Remote', location: 'Seluruh Indonesia', duration: '6 minggu', budget: 'Rp18.000.000', skills: ['Ilustrasi', 'Branding'], posted: '5 hari lalu', fit: 62, fairness: 'low' },
  { id: 'j6', title: 'Design Lead Freelance, Aplikasi Kesehatan', company: 'Medika Nusa', mode: 'Hybrid', location: 'Surabaya', duration: '5 bulan', budget: 'Rp95.000.000', skills: ['Kepemimpinan desain', 'Design system'], posted: 'Kemarin', fit: 66, fairness: 'medium' },
];

/* ------------------------------------------------------------------ */
/* Lamaran                                                              */
/* ------------------------------------------------------------------ */

export const STAGES = [
  { label: 'Terkirim', caption: 'Lamaran dan portofolio Anda diterima perusahaan.' },
  { label: 'Skrining AI', caption: 'Kecocokan dengan kriteria posisi dihitung otomatis.' },
  { label: 'Tinjauan HRD', caption: 'Tim HRD meninjau profil, skor kecocokan, dan portofolio.' },
  { label: 'Wawancara', caption: 'HRD mengatur jadwal dan format wawancara.' },
  { label: 'Penawaran kontrak', caption: 'Kontrak dikirim agar Anda tinjau sebelum menandatangani.' },
] as const;

export interface Application {
  id: string;
  jobId: string;
  /** Indeks tahap saat ini pada STAGES */
  stage: number;
  /** Tanggal masuk tiap tahap yang sudah dicapai */
  history: string[];
  note: string;
  /** Kontrak di brankas yang terkait dengan lamaran ini */
  contractId?: string;
}

export const initialApplications: Application[] = [
  { id: 'a1', jobId: 'j1', stage: 4, history: ['19 Nov', '19 Nov', '21 Nov', '24 Nov', '26 Nov'], note: 'Kontrak dikirim 26 Nov. HRD meminta tanggapan Anda sebelum Jumat, 4 Des.', contractId: 'v1' },
  { id: 'a2', jobId: 'j2', stage: 2, history: ['23 Nov', '23 Nov', '26 Nov'], note: 'Profil Anda sedang ditinjau tim HRD.' },
  { id: 'a3', jobId: 'j3', stage: 3, history: ['16 Nov', '16 Nov', '19 Nov', '25 Nov'], note: 'Wawancara video dijadwalkan Selasa, 1 Des pukul 10.00 WIB.' },
  { id: 'a4', jobId: 'j4', stage: 1, history: ['27 Nov', '27 Nov'], note: 'Kecocokan Anda sedang dihitung otomatis.' },
];

/* ------------------------------------------------------------------ */
/* Brankas kontrak dan Cek Risiko                                       */
/* ------------------------------------------------------------------ */

export type ContractStatus = 'review' | 'active' | 'archived';

export const contractStatusLabels: Record<ContractStatus, string> = {
  review: 'Perlu ditinjau',
  active: 'Aktif',
  archived: 'Arsip',
};

export interface CheckFinding {
  id: string;
  clause: string;
  level: RiskLevel;
  headline: string;
  /** Arti temuan bagi freelancer, dalam bahasa sehari-hari */
  meaning: string;
  /** Kalimat yang dapat diminta freelancer kepada HRD */
  ask: string;
}

export interface VaultContract {
  id: string;
  title: string;
  company: string;
  value: string;
  status: ContractStatus;
  added: string;
  /** Skor risiko 0 sampai 100 (makin tinggi makin berisiko) */
  riskScore: number;
  findings: CheckFinding[];
}

/** Mengambil kalimat perbaikan dari kontrak contoh Halaman 6 agar konsisten. */
const fixOf = (clauseId: string): string => sampleContract.clauses.find((c) => c.id === clauseId)?.finding?.fix ?? '';

export const offerFindings: CheckFinding[] = [
  {
    id: 'f-ip', clause: 'Pasal 5, Hak kekayaan intelektual', level: 'high',
    headline: 'Karya lama dan alat kerja ikut dialihkan',
    meaning: 'Hasil kerja Anda sebelum proyek ini, termasuk template dan alat bantu, bisa menjadi milik perusahaan tanpa bayaran tambahan.',
    ask: fixOf('c5'),
  },
  {
    id: 'f-nc', clause: 'Pasal 7, Larangan bersaing', level: 'high',
    headline: 'Dilarang bekerja untuk pihak lain selama 24 bulan',
    meaning: 'Setelah proyek selesai, Anda bisa kehilangan klien di industri yang sama selama dua tahun tanpa kompensasi.',
    ask: fixOf('c7'),
  },
  {
    id: 'f-term', clause: 'Pasal 8, Pemutusan perjanjian', level: 'medium',
    headline: 'Kontrak bisa diputus tanpa membayar pekerjaan berjalan',
    meaning: 'Bila perusahaan mengakhiri kontrak dalam 3 hari, pekerjaan yang belum diserahkan tidak dibayar.',
    ask: fixOf('c8'),
  },
  {
    id: 'f-pay', clause: 'Pasal 4, Pembayaran', level: 'medium',
    headline: 'Pembayaran bisa tertunda tanpa batas',
    meaning: 'Tenggat 30 hari baru dihitung setelah perusahaan menyetujui faktur, dan batas persetujuannya tidak ditentukan.',
    ask: fixOf('c4'),
  },
];

export const initialVault: VaultContract[] = [
  { id: 'v1', title: 'Perjanjian Freelance Desain UI', company: 'PT Arunika Kreatif', value: 'Rp48.000.000', status: 'review', added: '26 Nov 2026', riskScore: 56, findings: offerFindings },
  {
    id: 'v5', title: 'Addendum Perpanjangan Durasi', company: 'PT Arunika Kreatif', value: 'Rp48.000.000', status: 'review', added: '24 Nov 2026', riskScore: 41,
    findings: [{
      id: 'f-ext', clause: 'Pasal 2, Jangka waktu', level: 'medium',
      headline: 'Perpanjangan dua bulan tanpa kenaikan nilai',
      meaning: 'Waktu kerja bertambah, tetapi nilai kontrak tetap sehingga tarif efektif per jam Anda turun.',
      ask: 'Perpanjangan dua bulan disertai penyesuaian nilai kontrak secara proporsional, tertuang dalam addendum tertulis.',
    }],
  },
  {
    id: 'v2', title: 'Kontrak Konten Teknis Q4', company: 'Baruna Finance', value: 'Rp24.000.000', status: 'active', added: '2 Okt 2026', riskScore: 34,
    findings: [{
      id: 'f-rev', clause: 'Pasal 3, Revisi', level: 'medium',
      headline: 'Jumlah revisi tidak dibatasi',
      meaning: 'Tanpa batas, jumlah revisi bisa terus bertambah tanpa tambahan bayaran.',
      ask: 'Revisi dibatasi dua putaran. Revisi tambahan dikenakan biaya sesuai tarif per jam yang disepakati.',
    }],
  },
  { id: 'v3', title: 'NDA Proyek Portal', company: 'Tirtamas Digital', value: 'Tanpa nilai', status: 'active', added: '14 Sep 2026', riskScore: 15, findings: [] },
  { id: 'v4', title: 'Kontrak Video Kampanye 2025', company: 'Nusantara Logistik', value: 'Rp27.000.000', status: 'archived', added: '8 Mar 2026', riskScore: 20, findings: [] },
];