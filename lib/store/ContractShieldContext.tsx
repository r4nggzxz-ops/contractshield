'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { formatRupiah, type GeneratorParams, type PaymentTerm } from '@/lib/ai/generator';
import {
  applicants as initialApplicants,
  playbookDefaults,
  type Applicant,
  type ApplicantStatus,
  type Playbook,
} from '@/lib/mock/admin';
import {
  freelancer,
  initialApplications,
  initialVault,
  jobs,
  offerFindings,
  type Application,
  type CheckFinding,
  type VaultContract,
} from '@/lib/mock/freelancer';
import { currentUser } from '@/lib/mock/workspace';

export type UserRole = 'hrd' | 'freelancer';
export type AdminTabId = 'applicants' | 'playbook';
export type FreelancerTabId = 'jobs' | 'applications' | 'vault' | 'check';
export type AnalyzerMode = 'analysis' | 'generator';

export interface AuthSession {
  role: UserRole;
  name: string;
  email: string;
  subtitle: string;
  initials: string;
}

export interface GeneratorSeed {
  nonce: number;
  freelancer: string;
  project: string;
  company: string;
  value?: number;
}

export const ROLE_ALLOWED_ROUTES: Record<UserRole, readonly string[]> = {
  hrd: ['/workspace', '/dashboard', '/ai-analyzer', '/admin'],
  freelancer: ['/freelancer', '/ai-analyzer'],
};

export const ROLE_HOME_ROUTE: Record<UserRole, string> = {
  hrd: '/workspace',
  freelancer: '/freelancer',
};

export function isRouteAllowed(role: UserRole, pathname: string): boolean {
  return ROLE_ALLOWED_ROUTES[role].some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

const DEMO_ACCOUNTS: AuthSession[] = [
  {
    role: 'hrd',
    name: currentUser.name,
    email: 'maya@arunika.co.id',
    subtitle: currentUser.role,
    initials: 'MP',
  },
  {
    role: 'freelancer',
    name: freelancer.name,
    email: 'rina@freelance.id',
    subtitle: `Freelancer · ${freelancer.headline}`,
    initials: 'RK',
  },
];

const STORAGE_KEY = 'contractshield:demo-state:v2';
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const TODAY_SHORT = '28 Nov';
const TODAY_LONG = '28 Nov 2026';

interface PersistedState {
  session: AuthSession | null;
  accounts: AuthSession[];
  applicants: Applicant[];
  applications: Application[];
  vault: VaultContract[];
  playbook: Playbook;
}

interface ContractShieldContextValue {
  hydrated: boolean;
  session: AuthSession | null;
  role: UserRole;
  applicants: Applicant[];
  applications: Application[];
  vault: VaultContract[];
  playbook: Playbook;
  adminTab: AdminTabId;
  setAdminTab: (tab: AdminTabId) => void;
  freelancerTab: FreelancerTabId;
  setFreelancerTab: (tab: FreelancerTabId) => void;
  analyzerMode: AnalyzerMode;
  setAnalyzerMode: (mode: AnalyzerMode) => void;
  generatorSeed: GeneratorSeed | null;
  openGeneratorForApplicant: (applicant: Applicant) => void;
  sendDraftToVault: (params: GeneratorParams, findings?: CheckFinding[]) => string;
  login: (input: { email: string; preferredRole?: UserRole }) => UserRole;
  registerAccount: (input: { role: UserRole; name: string; email: string; subtitle: string }) => UserRole;
  logout: () => void;
  switchRole: (role: UserRole) => void;
  setPlaybook: (updater: Playbook | ((prev: Playbook) => Playbook)) => void;
  applyToJob: (jobId: string) => string | null;
  updateApplicantStatus: (id: string, status: ApplicantStatus) => void;
  uploadToVault: (file: File) => { ok: true; id: string } | { ok: false; error: string };
  signVaultContract: (id: string) => void;
  resetDemoData: () => void;
}

const DEFAULT_STATE: PersistedState = {
  session: null,
  accounts: DEMO_ACCOUNTS,
  applicants: initialApplicants,
  applications: initialApplications,
  vault: initialVault,
  playbook: playbookDefaults,
};

const ContractShieldContext = createContext<ContractShieldContextValue | null>(null);

export function paymentTermFromPlaybook(days: 7 | 14 | 30): PaymentTerm {
  if (days === 7) return 'net7';
  if (days === 30) return 'net30';
  return 'net14';
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function padHistory(history: string[], targetLength: number): string[] {
  const next = [...history];
  while (next.length < targetLength) next.push(TODAY_SHORT);
  return next;
}

function parseBudgetToNumber(budget?: string): number | undefined {
  if (!budget) return undefined;
  const digits = budget.replace(/\D/g, '');
  const n = digits ? parseInt(digits, 10) : 0;
  return n > 0 ? n : undefined;
}

export function ContractShieldProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [session, setSession] = useState<AuthSession | null>(DEFAULT_STATE.session);
  const [accounts, setAccounts] = useState<AuthSession[]>(DEFAULT_STATE.accounts);
  const [applicants, setApplicants] = useState<Applicant[]>(DEFAULT_STATE.applicants);
  const [applications, setApplications] = useState<Application[]>(DEFAULT_STATE.applications);
  const [vault, setVault] = useState<VaultContract[]>(DEFAULT_STATE.vault);
  const [playbook, setPlaybookState] = useState<Playbook>(DEFAULT_STATE.playbook);

  const [adminTab, setAdminTab] = useState<AdminTabId>('applicants');
  const [freelancerTab, setFreelancerTab] = useState<FreelancerTabId>('jobs');
  const [analyzerMode, setAnalyzerMode] = useState<AnalyzerMode>('analysis');
  const [generatorSeed, setGeneratorSeed] = useState<GeneratorSeed | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        if (parsed.session && (parsed.session.role === 'hrd' || parsed.session.role === 'freelancer')) {
          setSession(parsed.session);
        }
        if (Array.isArray(parsed.accounts) && parsed.accounts.length > 0) setAccounts(parsed.accounts);
        if (Array.isArray(parsed.applicants)) setApplicants(parsed.applicants);
        if (Array.isArray(parsed.applications)) setApplications(parsed.applications);
        if (Array.isArray(parsed.vault)) setVault(parsed.vault);
        if (parsed.playbook) setPlaybookState(parsed.playbook);
      }
    } catch {
      /* abaikan bila localStorage tidak tersedia */
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: PersistedState = { session, accounts, applicants, applications, vault, playbook };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      /* abaikan */
    }
  }, [hydrated, session, accounts, applicants, applications, vault, playbook]);

  const login = useCallback(
    ({ email, preferredRole }: { email: string; preferredRole?: UserRole }): UserRole => {
      const normalized = email.trim().toLowerCase();
      const existing = accounts.find((a) => a.email.toLowerCase() === normalized);
      if (existing) {
        setSession(existing);
        return existing.role;
      }

      const nextRole: UserRole = preferredRole ?? 'hrd';
      const fallbackProfile = DEMO_ACCOUNTS.find((a) => a.role === nextRole) ?? DEMO_ACCOUNTS[0];
      const nameFromEmail = normalized.split('@')[0]?.replace(/[._-]+/g, ' ').trim();
      const formattedName = nameFromEmail
        ? nameFromEmail.replace(/\b\w/g, (c) => c.toUpperCase())
        : fallbackProfile.name;

      const nextSession: AuthSession = {
        role: nextRole,
        name: formattedName,
        email: normalized || fallbackProfile.email,
        subtitle: fallbackProfile.subtitle,
        initials: getInitials(formattedName),
      };
      setSession(nextSession);
      return nextRole;
    },
    [accounts],
  );

  const registerAccount = useCallback(
    ({ role: nextRole, name, email, subtitle }: { role: UserRole; name: string; email: string; subtitle: string }): UserRole => {
      const normalized = email.trim().toLowerCase();
      const created: AuthSession = {
        role: nextRole,
        name: name.trim(),
        email: normalized,
        subtitle: subtitle.trim() || (nextRole === 'hrd' ? 'Admin HRD' : 'Freelancer'),
        initials: getInitials(name),
      };
      setAccounts((prev) => [created, ...prev.filter((a) => a.email.toLowerCase() !== normalized)]);
      setSession(created);
      return nextRole;
    },
    [],
  );

  const logout = useCallback(() => {
    setSession(null);
  }, []);

  const switchRole = useCallback((nextRole: UserRole) => {
    const profile = DEMO_ACCOUNTS.find((a) => a.role === nextRole) ?? DEMO_ACCOUNTS[0];
    setSession(profile);
  }, []);

  const setPlaybook = useCallback((updater: Playbook | ((prev: Playbook) => Playbook)) => {
    setPlaybookState((prev) => (typeof updater === 'function' ? updater(prev) : updater));
  }, []);

  const openGeneratorForApplicant = useCallback((applicant: Applicant) => {
    const matchedJob = jobs.find((j) => j.title === applicant.position);
    setGeneratorSeed({
      nonce: Date.now(),
      freelancer: applicant.name,
      project: applicant.position,
      company: matchedJob?.company ?? `PT ${currentUser.company}`,
      value: parseBudgetToNumber(matchedJob?.budget),
    });
    setAnalyzerMode('generator');
  }, []);

  const sendDraftToVault = useCallback((params: GeneratorParams, findings: CheckFinding[] = []): string => {
    const id = `v${Date.now()}`;
    const riskScore = findings.length === 0 ? 18 : Math.min(72, 20 + findings.length * 16);
    const created: VaultContract = {
      id,
      title: `Perjanjian ${params.project.trim() || 'Freelance'}`,
      company: params.company.trim() || `PT ${currentUser.company}`,
      value: formatRupiah(params.value),
      status: 'review',
      added: TODAY_LONG,
      riskScore,
      findings,
    };
    setVault((list) => [created, ...list]);
    return id;
  }, []);

  const applyToJob = useCallback(
    (jobId: string): string | null => {
      if (applications.some((a) => a.jobId === jobId)) return null;
      const job = jobs.find((j) => j.id === jobId);
      const id = `a${Date.now()}`;

      setApplications((list) => [
        ...list,
        { id, jobId, stage: 0, history: [TODAY_SHORT], note: 'Lamaran terkirim. Anda akan diberi tahu saat ada pembaruan dari tim HRD.' },
      ]);

      const fit = job?.fit ?? 85;
      const applicantName = session?.role === 'freelancer' ? session.name : freelancer.name;
      const newApplicant: Applicant = {
        id,
        name: applicantName,
        role: freelancer.headline,
        city: 'Jakarta',
        position: job ? job.title : 'Posisi Freelance',
        match: fit,
        breakdown: { skills: Math.min(98, fit + 3), experience: fit, portfolio: Math.min(98, fit + 2), rate: Math.max(60, fit - 5) },
        rate: 'Rp325.000/jam',
        years: 6,
        portfolioCount: 14,
        skills: job?.skills ?? ['Figma', 'Design system', 'Prototyping'],
        summary: `Lamaran baru masuk dari Portal Freelancer untuk posisi ${job?.title ?? 'ini'}.`,
        strengths: ['Profil dan portofolio terverifikasi di ContractShield', 'Kecocokan tinggi berdasarkan skrining AI awal'],
        concerns: ['Menunggu konfirmasi ketersediaan jadwal oleh HRD'],
        applied: 'Baru saja',
        status: 'new',
      };

      setApplicants((list) => [newApplicant, ...list]);
      return id;
    },
    [applications, session],
  );

  const updateApplicantStatus = useCallback(
    (id: string, status: ApplicantStatus) => {
      const target = applicants.find((a) => a.id === id);
      setApplicants((list) => list.map((a) => (a.id === id ? { ...a, status } : a)));
      if (!target) return;

      const matchedApp = applications.find(
        (app) => app.id === id || (target.name === freelancer.name && jobs.find((j) => j.id === app.jobId)?.title === target.position),
      );
      if (!matchedApp) return;

      if (status === 'shortlisted') {
        setApplications((list) =>
          list.map((app) => {
            if (app.id !== matchedApp.id) return app;
            const nextStage = Math.max(app.stage, 3);
            return { ...app, stage: nextStage, history: padHistory(app.history, nextStage + 1), note: 'Tim HRD memasukkan profil Anda ke shortlist dan menjadwalkan wawancara.' };
          }),
        );
      } else if (status === 'contract') {
        let contractId = matchedApp.contractId;
        if (!contractId) {
          contractId = `v${Date.now()}`;
          const job = jobs.find((j) => j.id === matchedApp.jobId);
          setVault((list) => [
            {
              id: contractId!,
              title: `Perjanjian Freelance ${target.position}`,
              company: job?.company ?? currentUser.company,
              value: job?.budget ?? target.rate,
              status: 'review',
              added: TODAY_LONG,
              riskScore: 48,
              findings: offerFindings,
            },
            ...list,
          ]);
        }
        const finalId = contractId;
        setApplications((list) =>
          list.map((app) =>
            app.id === matchedApp.id
              ? { ...app, stage: 4, history: padHistory(app.history, 5), contractId: finalId, note: 'Kontrak dikirim oleh HRD. Tinjau klausul di Brankas atau Cek Risiko sebelum tanda tangan.' }
              : app,
          ),
        );
      } else if (status === 'rejected') {
        setApplications((list) =>
          list.map((app) => (app.id === matchedApp.id ? { ...app, note: 'Lamaran belum dapat dilanjutkan oleh tim HRD untuk posisi ini.' } : app)),
        );
      }
    },
    [applicants, applications],
  );

  const uploadToVault = useCallback((file: File): { ok: true; id: string } | { ok: false; error: string } => {
    if (!(file.type === 'application/pdf' || /\.pdf$/i.test(file.name))) {
      return { ok: false, error: 'Hanya berkas PDF yang dapat diperiksa.' };
    }
    if (file.size > MAX_FILE_BYTES) {
      return { ok: false, error: 'Ukuran berkas maksimal 10 MB.' };
    }
    const id = `u${Date.now()}`;
    setVault((list) => [
      {
        id,
        title: file.name.replace(/\.pdf$/i, ''),
        company: 'Perusahaan belum dikenali',
        value: 'Belum terbaca',
        status: 'review',
        added: TODAY_LONG,
        riskScore: 56,
        findings: offerFindings,
      },
      ...list,
    ]);
    return { ok: true, id };
  }, []);

  const signVaultContract = useCallback((id: string) => {
    setVault((list) => list.map((c) => (c.id === id ? { ...c, status: 'active' } : c)));
    setApplications((list) =>
      list.map((app) => (app.contractId === id ? { ...app, note: 'Kontrak telah Anda tandatangani dan kini berstatus aktif.' } : app)),
    );
  }, []);

  const resetDemoData = useCallback(() => {
    setApplicants(DEFAULT_STATE.applicants);
    setApplications(DEFAULT_STATE.applications);
    setVault(DEFAULT_STATE.vault);
    setPlaybookState(DEFAULT_STATE.playbook);
    setGeneratorSeed(null);
  }, []);

  return (
    <ContractShieldContext.Provider
      value={{
        hydrated,
        session,
        role: session?.role ?? 'hrd',
        applicants,
        applications,
        vault,
        playbook,
        adminTab,
        setAdminTab,
        freelancerTab,
        setFreelancerTab,
        analyzerMode,
        setAnalyzerMode,
        generatorSeed,
        openGeneratorForApplicant,
        sendDraftToVault,
        login,
        registerAccount,
        logout,
        switchRole,
        setPlaybook,
        applyToJob,
        updateApplicantStatus,
        uploadToVault,
        signVaultContract,
        resetDemoData,
      }}
    >
      {children}
    </ContractShieldContext.Provider>
  );
}

export function useContractShield() {
  const ctx = useContext(ContractShieldContext);
  if (!ctx) throw new Error('useContractShield harus dipakai di dalam ContractShieldProvider');
  return ctx;
}