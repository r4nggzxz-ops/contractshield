import type { Metadata } from 'next';
import { RegisterFlow } from '@/components/auth/RegisterFlow';

export const metadata: Metadata = { title: 'Daftar' };

export default function RegisterPage() {
  return <RegisterFlow />;
}
