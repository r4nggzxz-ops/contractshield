import type { RiskLevel } from '@/lib/design-tokens';

export const months = ['Des', 'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov'];

export type MetricKey = 'contracts' | 'risk';

export interface Metric {
  label: string;
  unit: string;
  domain: [number, number];
  ticks: number[];
  values: number[];
}

export const metrics: Record<MetricKey, Metric> = {
  contracts: {
    label: 'Kontrak aktif',
    unit: 'kontrak',
    domain: [0, 40],
    ticks: [0, 10, 20, 30, 40],
    values: [14, 16, 17, 19, 21, 22, 25, 27, 29, 32, 35, 38],
  },
  risk: {
    label: 'Skor risiko rata-rata',
    unit: 'poin',
    domain: [30, 70],
    ticks: [30, 40, 50, 60, 70],
    values: [58, 57, 55, 53, 52, 50, 49, 47, 46, 44, 43, 41],
  },
};

export interface Kpi {
  id: string;
  label: string;
  value: string;
  suffix?: string;
  note: string;
  progress: number;
  progressLabel: string;
  barClass: string;
}

export const kpis: Kpi[] = [
  { id: 'k1', label: 'Total kontrak aktif', value: '38', note: '6 lebih banyak dibanding Oktober', progress: 76, progressLabel: 'Pemakaian kuota 50 kontrak', barClass: 'bg-dash-emerald' },
  { id: 'k2', label: 'Skor risiko rata-rata', value: '41', suffix: '/100', note: 'Turun 17 poin dalam 12 bulan', progress: 41, progressLabel: 'Skor risiko rata-rata', barClass: 'bg-dash-ochre' },
  { id: 'k3', label: 'Pelamar lolos screening AI', value: '27', suffix: 'dari 42', note: '64% memenuhi kriteria posisi', progress: 64, progressLabel: 'Persentase pelamar lolos screening', barClass: 'bg-dash-gold' },
  { id: 'k4', label: 'Milestone dibayar', value: '18', suffix: 'dari 24', note: 'Rp41.500.000 jatuh tempo pekan ini', progress: 75, progressLabel: 'Persentase milestone dibayar', barClass: 'bg-dash-forest' },
];

export interface FindingStat {
  label: string;
  count: number;
  level: RiskLevel;
}

export const findingStats: FindingStat[] = [
  { label: 'Net-30 tanpa batas persetujuan', count: 17, level: 'medium' },
  { label: 'Pengalihan IP terlalu luas', count: 14, level: 'high' },
  { label: 'Non-compete 24 bulan', count: 11, level: 'high' },
  { label: 'Pemutusan sepihak tanpa pembayaran', count: 9, level: 'medium' },
  { label: 'Batas revisi tidak jelas', count: 6, level: 'low' },
];

export interface ProjectPayment {
  id: string;
  project: string;
  freelancer: string;
  paid: number;
  total: number;
  amountPaid: string;
  amountTotal: string;
  status: 'paid' | 'due' | 'pending';
  statusLabel: string;
}

export const payments: ProjectPayment[] = [
  { id: 'm1', project: 'Redesain Aplikasi Mobile', freelancer: 'Rina Kusuma', paid: 3, total: 4, amountPaid: 'Rp36.000.000', amountTotal: 'Rp48.000.000', status: 'due', statusLabel: 'Milestone 4 jatuh tempo 28 Nov' },
  { id: 'm2', project: 'Pengembangan Front-End Portal', freelancer: 'Dimas Pratama', paid: 2, total: 5, amountPaid: 'Rp18.000.000', amountTotal: 'Rp45.000.000', status: 'pending', statusLabel: 'Milestone 3 jatuh tempo 5 Des' },
  { id: 'm3', project: 'Konten Teknis Q4', freelancer: 'Bagas Wibowo', paid: 4, total: 4, amountPaid: 'Rp24.000.000', amountTotal: 'Rp24.000.000', status: 'paid', statusLabel: 'Lunas' },
  { id: 'm4', project: 'Video Kampanye Q4', freelancer: 'Nadia Hartono', paid: 1, total: 3, amountPaid: 'Rp9.000.000', amountTotal: 'Rp27.000.000', status: 'pending', statusLabel: 'Menunggu persetujuan faktur' },
];