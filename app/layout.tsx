import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { fontVariables } from '@/lib/fonts';
import { ContractShieldProvider } from '@/lib/store/ContractShieldContext';

export const metadata: Metadata = {
  title: { default: 'ContractShield', template: '%s | ContractShield' },
  description:
    'Analisis risiko kontrak dan pembuatan kontrak pintar untuk freelancer dan HRD perusahaan.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={fontVariables} suppressHydrationWarning>
      <body>
        <ContractShieldProvider>{children}</ContractShieldProvider>
      </body>
    </html>
  );
}