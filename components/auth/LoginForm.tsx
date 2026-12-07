'use client';

import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, User } from 'lucide-react';
import { Button, Checkbox, Icon, Input, TextLink } from '@/components/ui';
import { FadeSlide } from '@/components/motion/FadeSlide';
import { cn } from '@/lib/cn';
import { EMAIL_ERROR, isEmail } from '@/lib/validators';
import { ROLE_HOME_ROUTE, useContractShield, type UserRole } from '@/lib/store/ContractShieldContext';

interface LoginValues {
  email: string;
  password: string;
  remember: boolean;
}
type LoginErrors = Partial<Record<'email' | 'password', string>>;

const DEMO_EMAILS: Record<UserRole, string> = {
  hrd: 'maya@arunika.co.id',
  freelancer: 'rina@freelance.id',
};

export function LoginForm() {
  const router = useRouter();
  const { hydrated, session, login } = useContractShield();

  const [role, setRole] = useState<UserRole>('hrd');
  const [values, setValues] = useState<LoginValues>({
    email: DEMO_EMAILS.hrd,
    password: '••••••••',
    remember: true,
  });
  const [errors, setErrors] = useState<LoginErrors>({});
  const [loading, setLoading] = useState(false);

  // Jika sudah login, langsung arahkan ke halaman utama sesuai peran
  useEffect(() => {
    if (hydrated && session) {
      router.replace(ROLE_HOME_ROUTE[session.role]);
    }
  }, [hydrated, router, session]);

  const selectRole = (nextRole: UserRole) => {
    setRole(nextRole);
    setValues((v) => ({
      ...v,
      email:
        v.email === '' || v.email === DEMO_EMAILS.hrd || v.email === DEMO_EMAILS.freelancer
          ? DEMO_EMAILS[nextRole]
          : v.email,
    }));
    setErrors({});
  };

  const onChange =
    (key: keyof LoginValues) =>
    (event: ChangeEvent<HTMLInputElement>) => {
      const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
      setValues((v) => ({ ...v, [key]: value }));
      setErrors((e) => ({ ...e, [key]: undefined }));
    };

  const finishLogin = (email: string, preferredRole: UserRole) => {
    setLoading(true);
    window.setTimeout(() => {
      const resolvedRole = login({ email, preferredRole });
      setLoading(false);
      router.replace(ROLE_HOME_ROUTE[resolvedRole]);
    }, 350);
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const next: LoginErrors = {};
    if (!isEmail(values.email)) next.email = EMAIL_ERROR;
    if (!values.password) next.password = 'Masukkan kata sandi Anda.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    finishLogin(values.email, role);
  };

  return (
    <FadeSlide className="flex flex-col gap-8">
      <div>
        <h1 className="text-h2 tracking-[-0.02em] leading-[1.2]">Masuk ke ContractShield</h1>
        <p className="mt-2 max-w-[68ch] text-body leading-[1.6] text-ink-muted">
          Pilih peran Anda untuk melanjutkan meninjau kontrak atau lamaran.
        </p>
      </div>

      {/* Pilihan peran masuk */}
      <div className="grid grid-cols-2 gap-2" role="group" aria-label="Pilih peran akun">
        {(
          [
            { id: 'hrd', label: 'Admin HRD', icon: Building2 },
            { id: 'freelancer', label: 'Freelancer', icon: User },
          ] as const
        ).map((item) => {
          const active = role === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => selectRole(item.id)}
              className={cn(
                'flex min-h-11 items-center justify-center gap-2 rounded-control border px-3 text-small font-medium transition-colors duration-200 ease-luxe',
                active
                  ? 'border-accent bg-surface text-ink ring-1 ring-accent'
                  : 'border-line bg-surface-muted/40 text-ink-muted hover:text-ink',
              )}
            >
              <Icon icon={item.icon} size={16} />
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Button
          variant="secondary"
          fullWidth
          disabled={loading}
          onClick={() => finishLogin(DEMO_EMAILS[role], role)}
        >
          Lanjutkan dengan Google
        </Button>
        <Button
          variant="secondary"
          fullWidth
          disabled={loading}
          onClick={() => finishLogin(DEMO_EMAILS[role], role)}
        >
          Lanjutkan dengan LinkedIn
        </Button>
      </div>

      <div className="flex items-center gap-4 text-small text-ink-muted">
        <span className="h-px flex-1 bg-line" />
        atau dengan email
        <span className="h-px flex-1 bg-line" />
      </div>

      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder={DEMO_EMAILS[role]}
          value={values.email}
          onChange={onChange('email')}
          error={errors.email}
        />
        <Input
          label="Kata sandi"
          type="password"
          autoComplete="current-password"
          labelAction={<TextLink href="#">Lupa kata sandi?</TextLink>}
          value={values.password}
          onChange={onChange('password')}
          error={errors.password}
        />
        <Checkbox checked={values.remember} onChange={onChange('remember')}>
          Ingat saya di perangkat ini
        </Checkbox>
        <Button type="submit" size="lg" fullWidth loading={loading}>
          {loading ? 'Memproses…' : `Masuk sebagai ${role === 'hrd' ? 'Admin HRD' : 'Freelancer'}`}
        </Button>
      </form>

      <p className="text-small text-ink-muted">
        Belum punya akun? <TextLink href="/register">Daftar sekarang</TextLink>
      </p>
    </FadeSlide>
  );
}