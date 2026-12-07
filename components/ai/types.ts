import type { ContractClause } from '@/lib/mock/ai-contract';

/** Pasal beserta keadaan saat ini (teks bisa sudah diganti oleh perbaikan atau saran AI). */
export interface ViewClause extends ContractClause {
  /** Skor risiko awal, dipakai untuk urutan yang stabil */
  baseRisk: number;
  edited: boolean;
}

export interface ClauseOverride {
  text: string;
  source: 'fix' | 'chat';
}