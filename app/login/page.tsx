import type { Metadata } from 'next';
import { AuthSplit } from '@/components/auth/AuthSplit';
import { LoginForm } from '@/components/auth/LoginForm';

export const metadata: Metadata = { title: 'Masuk' };

export default function LoginPage() {
  return (
    <AuthSplit
      quote="Kontrak yang jelas membuat kerja sama dimulai dengan rasa percaya."
      author="Maya Prasetyo, Head of People, Arunika Kreatif"
    >
      <LoginForm />
    </AuthSplit>
  );
}
