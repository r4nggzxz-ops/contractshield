'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { Wordmark } from '@/components/brand/Wordmark';
import { Icon } from '@/components/ui';
import { cn } from '@/lib/cn';
import { layout } from '@/lib/design-tokens';
import { navItems } from '@/lib/nav';
import { ROLE_HOME_ROUTE, isRouteAllowed, useContractShield } from '@/lib/store/ContractShieldContext';
import { CommandPaletteProvider } from './CommandPalette';

const STORAGE_KEY = 'contractshield:sidebar-collapsed';
const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { hydrated, session, logout } = useContractShield();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      setCollapsed(window.localStorage.getItem(STORAGE_KEY) === '1');
    } catch {
      /* penyimpanan tidak tersedia: abaikan */
    }
  }, []);

  // Proteksi rute berdasarkan status login dan peran pengguna
  useEffect(() => {
    if (!hydrated) return;
    if (!session) {
      router.replace('/login');
      return;
    }
    if (!isRouteAllowed(session.role, pathname)) {
      router.replace(ROLE_HOME_ROUTE[session.role]);
    }
  }, [hydrated, pathname, router, session]);

  const toggle = () => {
    const next = !collapsed;
    setCollapsed(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? '1' : '0');
    } catch {
      /* abaikan */
    }
  };

  const handleLogout = () => {
    logout();
    router.replace('/login');
  };

  // Tahan tampilan sebelum sesi siap atau saat sedang dialihkan agar halaman peran lain tidak sempat terbuka
  if (!hydrated || !session || !isRouteAllowed(session.role, pathname)) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-canvas px-4 text-small text-ink-muted">
        Memeriksa akses ruang kerja…
      </div>
    );
  }

  const visibleNavItems = navItems.filter((item) => isRouteAllowed(session.role, item.href));
  const homeHref = ROLE_HOME_ROUTE[session.role];
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <CommandPaletteProvider>
      <div className="flex min-h-dvh">
        {/* Sidebar desktop (dapat diciutkan) */}
        <aside
          className="sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-line bg-surface transition-[width] duration-300 ease-luxe md:flex"
          style={{ width: collapsed ? layout.sidebar.collapsed : layout.sidebar.expanded }}
          aria-label="Navigasi utama"
        >
          <div className={cn('flex items-center px-4 py-3', collapsed ? 'justify-center' : 'justify-between')}>
            {collapsed ? <Wordmark href={homeHref} compact /> : <Wordmark href={homeHref} />}
          </div>

          <nav className="flex flex-1 flex-col gap-1 px-3 py-2">
            {visibleNavItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative flex min-h-11 items-center gap-3 rounded-control px-3 text-small font-medium transition-colors duration-200 ease-luxe',
                    collapsed && 'justify-center',
                    active
                      ? 'bg-surface-muted text-ink'
                      : 'text-ink-muted hover:bg-surface-muted hover:text-ink active:bg-surface-muted active:text-ink',
                    focusRing,
                  )}
                >
                  {active && <span aria-hidden="true" className="absolute left-0 top-2 h-7 w-0.5 rounded-full bg-focus" />}
                  <Icon icon={item.icon} size={20} className="shrink-0" />
                  <span className={cn(collapsed && 'sr-only')}>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex flex-col gap-1 border-t border-line p-3">
            <div className={cn('flex items-center gap-3 px-3 py-2', collapsed && 'justify-center px-0')}>
              <span
                aria-hidden="true"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-surface-muted text-caption"
              >
                {session.initials}
              </span>
              {!collapsed && (
                <span className="min-w-0">
                  <span className="block truncate text-small font-medium">{session.name}</span>
                  <span className="block truncate text-caption text-ink-muted">{session.subtitle}</span>
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title={collapsed ? 'Keluar' : undefined}
              className={cn(
                'flex min-h-11 items-center gap-3 rounded-control px-3 text-small text-ink-muted transition-colors duration-200 ease-luxe hover:bg-surface-muted hover:text-ink active:bg-surface-muted',
                collapsed && 'justify-center',
                focusRing,
              )}
            >
              <Icon icon={LogOut} size={20} className="shrink-0" />
              <span className={cn(collapsed && 'sr-only')}>Keluar</span>
            </button>
            <button
              type="button"
              onClick={toggle}
              aria-pressed={collapsed}
              aria-label={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
              className={cn(
                'flex min-h-11 items-center gap-3 rounded-control px-3 text-small text-ink-muted transition-colors duration-200 ease-luxe hover:bg-surface-muted hover:text-ink active:bg-surface-muted',
                collapsed && 'justify-center',
                focusRing,
              )}
            >
              <Icon icon={collapsed ? PanelLeftOpen : PanelLeftClose} size={20} className="shrink-0" />
              <span className={cn(collapsed && 'sr-only')}>Ciutkan</span>
            </button>
          </div>
        </aside>

        <div className="min-w-0 flex-1 pb-20 md:pb-0">{children}</div>

        {/* Bottom navigation mobile (zona ibu jari) */}
        <nav
          aria-label="Navigasi utama"
          className={cn(
            'fixed inset-x-0 bottom-0 z-40 grid border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden',
            visibleNavItems.length === 2 ? 'grid-cols-2' : 'grid-cols-4',
          )}
        >
          {visibleNavItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex min-h-14 flex-col items-center justify-center gap-1 text-caption transition-colors duration-200 ease-luxe',
                  active ? 'text-ink' : 'text-ink-muted active:text-ink',
                  focusRing,
                )}
              >
                {active && <span aria-hidden="true" className="absolute inset-x-4 top-0 h-0.5 rounded-full bg-focus" />}
                <Icon icon={item.icon} size={20} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </CommandPaletteProvider>
  );
}