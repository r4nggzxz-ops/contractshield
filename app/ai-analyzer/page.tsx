import type { Metadata } from 'next';
import { AnalyzerWorkspace } from '@/components/ai/AnalyzerWorkspace';
import { AppShell } from '@/components/shell/AppShell';

export const metadata: Metadata = { title: 'Analisis AI' };

export default function AiAnalyzerPage() {
  return (
    <AppShell>
      <AnalyzerWorkspace />
    </AppShell>
  );
}