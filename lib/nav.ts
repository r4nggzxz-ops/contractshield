import { BarChart3, Briefcase, FileSearch, LayoutGrid, Users, type LucideIcon } from 'lucide-react';

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const navItems: NavItem[] = [
  { href: '/workspace', label: 'Workspace', icon: LayoutGrid },
  { href: '/dashboard', label: 'Dashboard', icon: BarChart3 },
  { href: '/ai-analyzer', label: 'Analisis AI', icon: FileSearch },
  { href: '/admin', label: 'Admin HRD', icon: Users },
  { href: '/freelancer', label: 'Freelancer', icon: Briefcase },
];