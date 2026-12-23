import {
  ArrowLeftRight,
  BarChart3,
  FileText,
  HeartHandshake,
  LayoutGrid,
  LogOut,
  Users,
  X,
} from 'lucide-react';
import type { PageId, Role } from '../types';
import { canAccessPage } from '../utils/permissions';

interface SidebarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  role: Role;
  onLogout: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const PRIMARY_NAV: { id: PageId; label: string; icon: typeof LayoutGrid }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  { id: 'siswa', label: 'Siswa & Santri', icon: Users },
  { id: 'transaksi', label: 'Transaksi', icon: ArrowLeftRight },
  { id: 'monitoring', label: 'Monitoring Poin', icon: BarChart3 },
  { id: 'pembinaan', label: 'Pembinaan', icon: HeartHandshake },
];

const SECONDARY_NAV: { id: PageId; label: string; icon: typeof FileText }[] = [
  { id: 'laporan', label: 'Laporan', icon: FileText },
];

export function Sidebar({
  activePage,
  onNavigate,
  role,
  onLogout,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const visiblePrimary = PRIMARY_NAV.filter((item) => canAccessPage(role, item.id));
  const visibleSecondary = SECONDARY_NAV.filter((item) => canAccessPage(role, item.id));

  const handleNav = (page: PageId) => {
    onNavigate(page);
    onCloseMobile();
  };

  const navContent = (
    <div className="h-full flex flex-col justify-between p-5">
      <div className="flex flex-col gap-8">
        {/* Brand mark matching CoachPro simplicity */}
        <div className="flex items-center justify-between px-2 pt-1">
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className="font-display text-[22px] font-bold tracking-tight text-light-on-surface cursor-pointer whitespace-nowrap"
          >
            AmanahPoin
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Tutup menu"
            className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:bg-white/60 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Primary nav list */}
        <nav aria-label="Navigasi Utama" className="flex flex-col gap-1.5">
          {visiblePrimary.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-[14px] font-label text-label-lg transition-all duration-150 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'teal-active-pill'
                    : 'text-[#347177] hover:bg-white/55 hover:text-light-on-surface'
                }`}
              >
                <Icon
                  className={`w-[19px] h-[19px] shrink-0 ${
                    isActive ? 'text-white' : 'text-[#1c7c84]'
                  }`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Subtle divider like CoachPro sidebar */}
        <div className="h-px bg-[#96b8bc]/35 mx-2" />

        {/* Secondary nav list */}
        <nav aria-label="Laporan & Sistem" className="flex flex-col gap-1.5">
          {visibleSecondary.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-[14px] font-label text-label-lg transition-all duration-150 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'teal-active-pill'
                    : 'text-[#347177] hover:bg-white/55 hover:text-light-on-surface'
                }`}
              >
                <Icon
                  className={`w-[19px] h-[19px] shrink-0 ${
                    isActive ? 'text-white' : 'text-[#1c7c84]'
                  }`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom logout trigger */}
      <button
        type="button"
        onClick={onLogout}
        className="w-full flex items-center gap-3 px-4 py-3 rounded-[14px] font-label text-label-lg text-[#4B6B71] hover:bg-white/55 hover:text-light-error transition-colors cursor-pointer whitespace-nowrap"
      >
        <LogOut className="w-[19px] h-[19px] shrink-0" aria-hidden="true" />
        <span>Keluar Sistem</span>
      </button>
    </div>
  );

  return (
    <>
      {/* Desktop fixed glass sidebar */}
      <aside className="hidden lg:block w-[238px] shrink-0 glass-sidebar">
        {navContent}
      </aside>

      {/* Mobile drawer overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#0D2B30]/35 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[260px] max-w-[82vw] h-full bg-[#e3f0f0]/95 backdrop-blur-xl shadow-2xl border-r border-white/80">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
