'use client';

import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Building2, Check, CircleAlert, User, type LucideIcon } from 'lucide-react';
import { AuthSplit } from '@/components/auth/AuthSplit';
import { FadeSlide } from '@/components/motion/FadeSlide';
import { Button, Card, Icon, Input, TextLink } from '@/components/ui';
import { cn } from '@/lib/cn';
import { EMAIL_ERROR, MIN_PASSWORD_LENGTH, isEmail } from '@/lib/validators';
import { ROLE_HOME_ROUTE, useContractShield } from '@/lib/store/ContractShieldContext';

type Role = 'hrd' | 'freelancer';

interface RoleOption {
  id: Role;
  icon: LucideIcon;
  title: string;
  text: string;
  quote: string;
  author: string;
}

const ROLES: RoleOption[] = [
  {
    id: 'hrd',
    icon: Building2,
    title: 'Daftar sebagai HRD Perusahaan',
    text: 'Terima lamaran freelancer, saring dengan AI, dan buat kontrak sesuai standar perusahaan.',
    quote: 'Skrining pelamar dan tinjauan kontrak kini berjalan dalam satu alur kerja.',
    author: 'Maya Prasetyo, Head of People, Arunika Kreatif',
  },
  {
    id: 'freelancer',
    icon: User,
    title: 'Daftar sebagai Freelancer',
    text: 'Cari proyek, lacak lamaran, dan periksa kontrak sebelum Anda menandatanganinya.',
    quote: 'Sekarang saya tahu persis apa yang saya tanda tangani.',
    author: 'Rina Kusuma, UI Designer freelance',
  },
];

const SKILLS = ['UI design', 'Front-end', 'Penulisan teknis', 'Video', 'Analisis data'];

interface Form {
  nama: string;
  email: string;
  password: string;
  org: string;
  jabatan: string;
  skills: string[];
  url: string;
}
type Errors = Partial<Record<keyof Form, string>>;
type TextField = Exclude<keyof Form, 'skills'>;

const EMPTY: Form = { nama: '', email: '', password: '', org: '', jabatan: '', skills: [], url: '' };
const LAST_STEP = 2;

export function RegisterFlow() {
  const router = useRouter();
  const { hydrated, session, registerAccount } = useContractShield();

  const [step, setStep] = useState(0);
  const [role, setRole] = useState<Role | null>(null);
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (hydrated && session) {
      router.replace(ROLE_HOME_ROUTE[session.role]);
    }
  }, [hydrated, router, session]);

  const selected = ROLES.find((r) => r.id === role);

  const onChange = (key: TextField) => (event: ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [key]: event.target.value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const toggleSkill = (skill: string) => {
    setForm((f) => ({
      ...f,
      skills: f.skills.includes(skill) ? f.skills.filter((s) => s !== skill) : [...f.skills, skill],
    }));
    setErrors((e) => ({ ...e, skills: undefined }));
  };

  const validate = (): Errors => {
    const next: Errors = {};
    if (step === 1) {
      if (!form.nama.trim()) next.nama = 'Masukkan nama lengkap Anda.';
      if (!isEmail(form.email)) next.email = EMAIL_ERROR;
      if (form.password.length < MIN_PASSWORD_LENGTH) next.password = 'Gunakan minimal 8 karakter.';
    }
    if (step === 2 && role === 'hrd') {
      if (!form.org.trim()) next.org = 'Masukkan nama perusahaan.';
      if (!form.jabatan.trim()) next.jabatan = 'Masukkan jabatan Anda.';
    }
    if (step === 2 && role === 'freelancer' && form.skills.length === 0) {
      next.skills = 'Pilih minimal satu bidang keahlian.';
    }
    return next;
  };

  const next = (event?: FormEvent) => {
    event?.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    if (step < LAST_STEP) {
      setStep(step + 1);
      return;
    }
    if (!role) return;

    setLoading(true);
    window.setTimeout(() => {
      const subtitle =
        role === 'hrd'
          ? `${form.jabatan.trim()} · ${form.org.trim()}`
          : `Freelancer · ${form.skills[0] ?? 'Profesional'}`;
      const resolvedRole = registerAccount({
        role,
        name: form.nama,
        email: form.email,
        subtitle,
      });
      setLoading(false);
      router.replace(ROLE_HOME_ROUTE[resolvedRole]);
    }, 400);
  };

  const back = () => {
    setErrors({});
    setStep((s) => s - 1);
  };

  const titles = ['Pilih peran Anda', 'Buat akun', role === 'hrd' ? 'Data perusahaan' : 'Profil freelancer'];

  return (
    <AuthSplit
      quote={selected ? selected.quote : 'Mulai dari peran Anda, sisanya kami sesuaikan.'}
      author={selected ? selected.author : 'Tim ContractShield'}
    >
      <FadeSlide key={step} className="flex flex-col gap-8">
        <div>
          <div className="mb-4 flex gap-2" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className={cn(
                  'h-1 flex-1 rounded-full transition-colors duration-300 ease-luxe',
                  i <= step ? 'bg-accent' : 'bg-line',
                )}
              />
            ))}
          </div>
          <p className="mb-2 text-small text-ink-muted">Langkah {step + 1} dari 3</p>
          <h1 className="text-h2 tracking-[-0.02em] leading-[1.2]">{titles[step]}</h1>
        </div>

        {step === 0 && (
          <>
            <div className="flex flex-col gap-3" role="group" aria-label="Peran">
              {ROLES.map((option) => (
                <Card
                  key={option.id}
                  as="button"
                  interactive
                  selected={role === option.id}
                  onClick={() => setRole(option.id)}
                  className="relative flex w-full gap-4 text-left"
                >
                  <span className="mt-0.5 text-ink-muted">
                    <Icon icon={option.icon} size={22} />
                  </span>
                  <span className="pr-6">
                    <span className="block text-body font-semibold tracking-[-0.01em]">{option.title}</span>
                    <span className="mt-1 block max-w-[68ch] text-small leading-[1.6] text-ink-muted">
                      {option.text}
                    </span>
                  </span>
                  {role === option.id && (
                    <span className="absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-accent text-accent-foreground">
                      <Icon icon={Check} size={14} />
                    </span>
                  )}
                </Card>
              ))}
              <p className="text-small text-ink-muted">
                {role ? 'Anda dapat mengubah peran sebelum akun dibuat.' : 'Pilih satu peran untuk melanjutkan.'}
              </p>
            </div>
            <Button size="lg" fullWidth disabled={!role} onClick={() => next()}>
              Lanjutkan
            </Button>
          </>
        )}

        {step > 0 && (
          <form onSubmit={next} noValidate className="flex flex-col gap-5">
            {step === 1 && (
              <>
                <Input label="Nama lengkap" autoComplete="name" value={form.nama} onChange={onChange('nama')} error={errors.nama} />
                <Input
                  label={role === 'hrd' ? 'Email kerja' : 'Email'}
                  type="email"
                  autoComplete="email"
                  placeholder="nama@perusahaan.co.id"
                  value={form.email}
                  onChange={onChange('email')}
                  error={errors.email}
                />
                <Input
                  label="Kata sandi"
                  type="password"
                  autoComplete="new-password"
                  value={form.password}
                  onChange={onChange('password')}
                  error={errors.password}
                  hint={form.password.length >= MIN_PASSWORD_LENGTH ? 'Panjang kata sandi sudah cukup.' : 'Minimal 8 karakter.'}
                />
              </>
            )}

            {step === 2 && role === 'hrd' && (
              <>
                <Input label="Nama perusahaan" value={form.org} onChange={onChange('org')} error={errors.org} />
                <Input label="Jabatan Anda" placeholder="Head of People" value={form.jabatan} onChange={onChange('jabatan')} error={errors.jabatan} />
              </>
            )}

            {step === 2 && role === 'freelancer' && (
              <>
                <fieldset className="flex flex-col gap-3">
                  <legend className="mb-3 text-small font-medium">Bidang keahlian</legend>
                  <div className="flex flex-wrap gap-2">
                    {SKILLS.map((skill) => {
                      const on = form.skills.includes(skill);
                      return (
                        <button
                          key={skill}
                          type="button"
                          aria-pressed={on}
                          onClick={() => toggleSkill(skill)}
                          className={cn(
                            'inline-flex h-11 items-center gap-2 rounded-full border bg-surface px-4 text-small font-medium transition-colors duration-200 ease-luxe',
                            'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
                            on
                              ? 'border-accent text-ink ring-1 ring-accent'
                              : 'border-line-strong text-ink-muted hover:text-ink active:text-ink',
                          )}
                        >
                          {on && <Icon icon={Check} size={14} />}
                          {skill}
                        </button>
                      );
                    })}
                  </div>
                  {errors.skills && (
                    <p className="flex items-start gap-2 text-small text-risk-high">
                      <Icon icon={CircleAlert} size={16} className="mt-[3px] shrink-0" />
                      {errors.skills}
                    </p>
                  )}
                </fieldset>
                <Input label="Tautan portofolio" optional placeholder="https://" value={form.url} onChange={onChange('url')} />
              </>
            )}

            <div className="flex gap-3">
              <Button variant="secondary" size="lg" leftIcon={<ArrowLeft />} onClick={back}>
                Kembali
              </Button>
              <Button type="submit" size="lg" className="flex-1" loading={loading}>
                {loading ? 'Memproses…' : step < LAST_STEP ? 'Lanjutkan' : 'Buat akun'}
              </Button>
            </div>
          </form>
        )}

        <p className="text-small text-ink-muted">
          Sudah punya akun? <TextLink href="/login">Masuk</TextLink>
        </p>
      </FadeSlide>
    </AuthSplit>
  );
}