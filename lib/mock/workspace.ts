export const currentUser = {
  name: 'Maya Prasetyo',
  firstName: 'Maya',
  role: 'Head of People',
  company: 'Arunika Kreatif',
};

export interface RecentDocument {
  id: string;
  title: string;
  counterparty: string;
  kind: 'Kontrak' | 'Draf' | 'Analisis';
  updated: string;
  /** Skor risiko 0 sampai 100 */
  risk: number;
}

export const recentDocuments: RecentDocument[] = [
  { id: 'd1', title: 'Perjanjian Freelance Desain UI', counterparty: 'Rina Kusuma', kind: 'Kontrak', updated: '2 jam lalu', risk: 56 },
  { id: 'd2', title: 'Kontrak Pengembangan Front-End Portal', counterparty: 'Dimas Pratama', kind: 'Draf', updated: 'Kemarin', risk: 34 },
  { id: 'd3', title: 'NDA Proyek Aplikasi Mobile', counterparty: 'Salsabila Nur', kind: 'Kontrak', updated: '2 hari lalu', risk: 18 },
  { id: 'd4', title: 'Perjanjian Penulisan Konten Teknis', counterparty: 'Bagas Wibowo', kind: 'Analisis', updated: '3 hari lalu', risk: 72 },
  { id: 'd5', title: 'Kontrak Video Kampanye Q4', counterparty: 'Nadia Hartono', kind: 'Kontrak', updated: '5 hari lalu', risk: 27 },
  { id: 'd6', title: 'Addendum Perpanjangan Durasi', counterparty: 'Rina Kusuma', kind: 'Draf', updated: '1 minggu lalu', risk: 41 },
];

export interface Notification {
  id: string;
  kind: 'application' | 'signature' | 'risk';
  title: string;
  detail: string;
  time: string;
  href: string;
  action: string;
}

export const notifications: Notification[] = [
  { id: 'n1', kind: 'application', title: '3 lamaran baru untuk UI Designer', detail: 'Kecocokan tertinggi 92% (Rina Kusuma)', time: '20 menit lalu', href: '/admin', action: 'Tinjau pelamar' },
  { id: 'n2', kind: 'signature', title: 'Kontrak menunggu tanda tangan Anda', detail: 'Perjanjian Freelance Desain UI, Rina Kusuma', time: '2 jam lalu', href: '/ai-analyzer', action: 'Buka kontrak' },
  { id: 'n3', kind: 'risk', title: 'Pasal non-compete berisiko tinggi', detail: 'Perjanjian Penulisan Konten Teknis, Pasal 9', time: 'Kemarin', href: '/ai-analyzer', action: 'Lihat temuan' },
  { id: 'n4', kind: 'application', title: '2 pelamar lolos skrining AI', detail: 'Front-End Developer, kecocokan di atas 85%', time: 'Kemarin', href: '/admin', action: 'Tinjau pelamar' },
  { id: 'n5', kind: 'signature', title: 'Addendum menunggu persetujuan', detail: 'Addendum Perpanjangan Durasi, Rina Kusuma', time: '2 hari lalu', href: '/ai-analyzer', action: 'Buka draf' },
];

/** Entri tambahan untuk pencarian cepat (Cmd+K), selain halaman dan dokumen. */
export const searchablePeople = [
  { id: 'p1', label: 'Rina Kusuma', hint: 'UI Designer, kecocokan 92%', href: '/admin' },
  { id: 'p2', label: 'Dimas Pratama', hint: 'Front-End Developer, kecocokan 87%', href: '/admin' },
  { id: 'p3', label: 'Salsabila Nur', hint: 'Penulis Teknis, kecocokan 74%', href: '/admin' },
  { id: 'p4', label: 'Bagas Wibowo', hint: 'Content Writer, kecocokan 81%', href: '/admin' },
];