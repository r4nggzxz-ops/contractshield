'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Archive,
  BookOpenCheck,
  Briefcase,
  ClipboardList,
  FileText,
  LogOut,
  RotateCcw,
  Search,
  ShieldCheck,
  User,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Icon } from '@/components/ui';
import { cn } from '@/lib/cn';
import { motion as tokens } from '@/lib/design-tokens';
import { navItems } from '@/lib/nav';
import { recentDocuments } from '@/lib/mock/workspace';
import { isRouteAllowed, useContractShield } from '@/lib/store/ContractShieldContext';

interface Command {
  id: string;
  label: string;
  hint: string;
  group: 'Halaman' | 'Pintasan' | 'Dokumen' | 'Pelamar' | 'Aksi';
  icon: LucideIcon;
  action: () => void;
}

const PaletteContext = createContext<{ open: () => void } | null>(null);

export function useCommandPalette() {
  const ctx = useContext(PaletteContext);
  if (!ctx) throw new Error('useCommandPalette harus dipakai di dalam CommandPaletteProvider');
  return ctx;
}

export function CommandPaletteProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <PaletteContext.Provider value={{ open }}>
      {children}
      <AnimatePresence>{isOpen && <Palette onClose={close} />}</AnimatePresence>
    </PaletteContext.Provider>
  );
}

function Palette({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const {
    session,
    applicants,
    vault,
    logout,
    setAdminTab,
    setFreelancerTab,
    resetDemoData,
  } = useContractShield();
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const activeRole = session?.role ?? 'hrd';

  const commands = useMemo<Command[]>(() => {
    const pages: Command[] = navItems
      .filter((n) => isRouteAllowed(activeRole, n.href))
      .map((n) => ({
        id: `nav-${n.href}`,
        label: n.label,
        hint: 'Buka halaman',
        group: 'Halaman',
        icon: n.icon,
        action: () => router.push(n.href),
      }));

    const shortcuts: Command[] =
      activeRole === 'hrd'
        ? [
            {
              id: 'go-playbook',
              label: 'Company Playbook',
              hint: 'Atur standar klausul perusahaan',
              group: 'Pintasan',
              icon: BookOpenCheck,
              action: () => {
                setAdminTab('playbook');
                router.push('/admin');
              },
            },
          ]
        : [
            {
              id: 'go-jobs',
              label: 'Lowongan Freelance',
              hint: 'Cari dan lamar proyek baru',
              group: 'Pintasan',
              icon: Briefcase,
              action: () => {
                setFreelancerTab('jobs');
                router.push('/freelancer');
              },
            },
            {
              id: 'go-apps',
              label: 'Lamaran Saya',
              hint: 'Pantau progres skrining & penawaran',
              group: 'Pintasan',
              icon: ClipboardList,
              action: () => {
                setFreelancerTab('applications');
                router.push('/freelancer');
              },
            },
            {
              id: 'go-vault',
              label: 'Brankas Kontrak',
              hint: 'Daftar kontrak aktif dan perlu ditinjau',
              group: 'Pintasan',
              icon: Archive,
              action: () => {
                setFreelancerTab('vault');
                router.push('/freelancer');
              },
            },
            {
              id: 'go-risk-check',
              label: 'Cek Risiko Kontrak Saya',
              hint: 'Periksa pasal berisiko sebelum tanda tangan',
              group: 'Pintasan',
              icon: ShieldCheck,
              action: () => {
                setFreelancerTab('check');
                router.push('/freelancer');
              },
            },
          ];

    const docs: Command[] =
      activeRole === 'hrd'
        ? recentDocuments.map((d) => ({
            id: d.id,
            label: d.title,
            hint: d.counterparty,
            group: 'Dokumen' as const,
            icon: FileText,
            action: () => router.push('/ai-analyzer'),
          }))
        : vault.map((v) => ({
            id: `vault-${v.id}`,
            label: v.title,
            hint: `${v.company} · Skor risiko ${v.riskScore}`,
            group: 'Dokumen' as const,
            icon: ShieldCheck,
            action: () => {
              setFreelancerTab('check');
              router.push('/freelancer');
            },
          }));

    const people: Command[] =
      activeRole === 'hrd'
        ? applicants.map((a) => ({
            id: `app-${a.id}`,
            label: a.name,
            hint: `${a.position}, kecocokan ${a.match}%`,
            group: 'Pelamar',
            icon: User,
            action: () => {
              setAdminTab('applicants');
              router.push('/admin');
            },
          }))
        : [];

    const quickActions: Command[] = [
      {
        id: 'reset-demo',
        label: 'Reset Data Demo',
        hint: 'Kembalikan lamaran, brankas, dan playbook ke awal',
        group: 'Aksi',
        icon: RotateCcw,
        action: () => resetDemoData(),
      },
      {
        id: 'logout',
        label: 'Keluar dari akun',
        hint: 'Kembali ke halaman masuk',
        group: 'Aksi',
        icon: LogOut,
        action: () => {
          logout();
          router.replace('/login');
        },
      },
    ];

    return [...pages, ...shortcuts, ...docs, ...people, ...quickActions];
  }, [activeRole, applicants, logout, resetDemoData, router, setAdminTab, setFreelancerTab, vault]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? commands.filter((c) => `${c.label} ${c.hint} ${c.group}`.toLowerCase().includes(q))
      : commands.slice(0, 11);
  }, [commands, query]);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    inputRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, []);

  const go = (command: Command | undefined) => {
    if (!command) return;
    onClose();
    command.action();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') onClose();
    else if (event.key === 'ArrowDown') {
      event.preventDefault();
      setIndex((i) => Math.min(i + 1, Math.max(results.length - 1, 0)));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setIndex((i) => Math.max(i - 1, 0));
    } else if (event.key === 'Enter') go(results[index]);
    else if (event.key === 'Tab') event.preventDefault();
  };

  const transition = { duration: tokens.duration.fast, ease: tokens.ease };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={transition}
    >
      <div className="absolute inset-0 bg-ink/40" onClick={onClose} aria-hidden="true" />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Pencarian cepat"
        className="relative w-full max-w-[560px] overflow-hidden rounded-card border border-line bg-surface shadow-hairline"
        initial={{ y: tokens.offsetY }}
        animate={{ y: 0 }}
        exit={{ y: tokens.offsetY }}
        transition={transition}
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Icon icon={Search} className="shrink-0 text-ink-muted" />
          <input
            ref={inputRef}
            role="combobox"
            aria-expanded="true"
            aria-controls="cmdk-list"
            aria-activedescendant={results[index] ? `cmdk-${results[index].id}` : undefined}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIndex(0);
            }}
            onKeyDown={onKeyDown}
            placeholder={
              activeRole === 'hrd'
                ? 'Cari halaman, playbook, dokumen, atau pelamar'
                : 'Cari halaman, lowongan, atau kontrak di brankas'
            }
            className="h-14 flex-1 bg-transparent text-body text-ink outline-none placeholder:text-ink-muted/70"
          />
          <kbd className="rounded-control border border-line px-2 py-1 text-caption text-ink-muted">Esc</kbd>
        </div>

        <ul id="cmdk-list" role="listbox" aria-label="Hasil pencarian" className="max-h-[340px] overflow-y-auto p-2">
          {results.length === 0 && (
            <li className="px-3 py-6 text-center text-small text-ink-muted">Tidak ada hasil untuk “{query}”.</li>
          )}
          {results.map((command, i) => (
            <li
              key={command.id}
              id={`cmdk-${command.id}`}
              role="option"
              aria-selected={i === index}
              onMouseMove={() => setIndex(i)}
              onClick={() => go(command)}
              className={cn(
                'flex min-h-11 cursor-pointer items-center gap-3 rounded-control px-3 py-2 transition-colors duration-200 ease-luxe',
                i === index ? 'bg-surface-muted' : 'active:bg-surface-muted',
              )}
            >
              <Icon icon={command.icon} className="shrink-0 text-ink-muted" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-small font-medium">{command.label}</span>
                <span className="block truncate text-caption text-ink-muted">{command.hint}</span>
              </span>
              <span className="text-caption text-ink-muted">{command.group}</span>
            </li>
          ))}
        </ul>

        <p className="border-t border-line px-4 py-2 text-caption text-ink-muted">
          Panah atas dan bawah untuk memilih, Enter untuk membuka.
        </p>
      </motion.div>
    </motion.div>
  );
}