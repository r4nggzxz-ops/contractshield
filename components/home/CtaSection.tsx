'use client';

import { useState, type FormEvent } from 'react';
import { Mail } from 'lucide-react';
import { Button, Card, Icon, Input } from '@/components/ui';
import { EMAIL_ERROR, isEmail } from '@/lib/validators';

type Status = 'idle' | 'error' | 'ok';

export function CtaSection() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setStatus(isEmail(email) ? 'ok' : 'error');
  };

  return (
    <section className="pb-24">
      <Card tone="muted" padding="none" className="grid gap-8 p-6 md:p-12 lg:grid-cols-2 lg:items-end">
        <h2 className="max-w-[20ch] text-h2 tracking-[-0.02em] leading-[1.2]">Periksa kontrak pertama Anda hari ini.</h2>
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="flex-1">
            <Input
              label="Email kerja"
              type="email"
              leftIcon={<Icon icon={Mail} />}
              placeholder="nama@perusahaan.co.id"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setStatus('idle');
              }}
              error={status === 'error' ? EMAIL_ERROR : undefined}
              hint={status === 'ok' ? 'Pratinjau: langkah berikutnya adalah halaman Registrasi.' : undefined}
            />
          </div>
          <Button type="submit" className="sm:mt-7">
            Buat akun
          </Button>
        </form>
      </Card>
    </section>
  );
}
