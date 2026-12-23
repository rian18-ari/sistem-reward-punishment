import { useEffect, useRef, useState } from 'react';
import { Bell, ChevronDown, Menu, Search, X } from 'lucide-react';
import type { PageId, Role, Transaction } from '../types';
import { ROLE_OPTIONS } from '../data/seedData';
import { getRoleInfo } from '../utils/permissions';
import { formatSignedPoints } from '../utils/formatters';

interface TopBarProps {
  activePage: PageId;
  role: Role;
  onRoleChange: (role: Role) => void;
  pendingTransactions: Transaction[];
  onOpenValidateModal: (tx: Transaction) => void;
  onOpenMobileMenu: () => void;
  onSearchSubmit: (query: string) => void;
  onLogout: () => void;
}

const PAGE_TITLES: Record<PageId, string> = {
  dashboard: 'Dashboard',
  siswa: 'Siswa & Santri',
  transaksi: 'Transaksi',
  monitoring: 'Monitoring Poin',
  pembinaan: 'Pembinaan',
  laporan: 'Laporan',
};

const ROLE_AVATARS: Record<Role, { initials: string; bg: string; shortName: string }> = {
  admin: { initials: 'AD', bg: 'from-[#0e7c86] to-[#1aa2a8]', shortName: 'Admin Sistem' },
  guru: { initials: 'BS', bg: 'from-[#6c63d9] to-[#8f87f5]', shortName: 'Budi Santoso' },
  musyrif: { initials: 'UH', bg: 'from-[#186a60] to-[#26a69a]', shortName: 'Ust. Hasan' },
  kesiswaan: { initials: 'TK', bg: 'from-[#0e7c86] to-[#3a6ea5]', shortName: 'Tim Kesiswaan' },
  pimpinan: { initials: 'MP', bg: 'from-[#c75b7a] to-[#e68a6a]', shortName: 'Mudir / Kepsek' },
};

export function TopBar({
  activePage,
  role,
  onRoleChange,
  pendingTransactions,
  onOpenValidateModal,
  onOpenMobileMenu,
  onSearchSubmit,
  onLogout,
}: TopBarProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const roleInfo = getRoleInfo(role);
  const avatar = ROLE_AVATARS[role];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchValue.trim()) {
      onSearchSubmit(searchValue.trim());
      setSearchOpen(false);
      setSearchValue('');
    } else if (e.key === 'Escape') {
      setSearchOpen(false);
    }
  };

  return (
    <header className="px-5 sm:px-7 pt-5 pb-3 flex items-start justify-between gap-4 no-print">
      {/* Left: Mobile toggle + greeting kicker + crisp display title */}
      <div className="flex items-start gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Buka menu navigasi"
          className="lg:hidden mt-1 inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/65 border border-white/80 text-light-on-surface hover:bg-white/85 shrink-0 cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <p className="font-label text-label-sm text-[#1a8289] truncate">
            Selamat datang kembali, {avatar.shortName}
          </p>
          <h1 className="font-display text-[28px] sm:text-[32px] leading-[1.15] font-bold tracking-tight text-light-on-surface">
            {PAGE_TITLES[activePage]}
          </h1>
        </div>
      </div>

      {/* Right: Search, Bell notifications, User avatar + role switcher */}
      <div className="flex items-center gap-2 sm:gap-3 pt-1 shrink-0">
        {/* Search toggle / inline box */}
        {searchOpen ? (
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 border border-white/95 shadow-sm">
            <Search className="w-4 h-4 text-[#1c7c84] shrink-0" aria-hidden="true" />
            <input
              type="text"
              autoFocus
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder="Cari siswa / NIS..."
              className="w-36 bg-transparent text-body-sm text-light-on-surface placeholder:text-[#6e8f94] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Tutup pencarian"
              className="text-[#4B6B71] hover:text-light-on-surface cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Cari siswa atau santri"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full text-[#276f75] hover:bg-white/65 transition-colors cursor-pointer"
          >
            <Search className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        )}

        {/* Notification bell */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label="Notifikasi validasi"
            className="relative inline-flex items-center justify-center w-9 h-9 rounded-full text-[#132A2E] hover:bg-white/65 transition-colors cursor-pointer"
          >
            <Bell className="w-[18px] h-[18px] fill-[#132A2E]/90" aria-hidden="true" />
            {pendingTransactions.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#e65573] ring-2 ring-[#e4eff0]" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-[18px] glass-card-strong p-4 z-40">
              <div className="flex items-center justify-between pb-2.5 border-b border-[#132A2E]/10">
                <p className="font-title text-title-md text-light-on-surface">
                  Menunggu Validasi
                </p>
                <span className="font-mono text-label-sm text-[#0e7c86] tabular-nums">
                  {pendingTransactions.length} catatan
                </span>
              </div>
              <div className="mt-2 flex flex-col gap-2 max-h-60 overflow-y-auto">
                {pendingTransactions.length > 0 ? (
                  pendingTransactions.slice(0, 5).map((tx) => (
                    <button
                      key={tx.id}
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        onOpenValidateModal(tx);
                      }}
                      className="text-left p-2.5 rounded-[12px] hover:bg-[#0e7c86]/8 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-label text-label-sm text-light-on-surface truncate">
                          {tx.studentName}
                        </p>
                        <span
                          className={`font-mono text-label-sm tabular-nums shrink-0 ${
                            tx.points > 0 ? 'text-[#0e7c86]' : 'text-[#d94862]'
                          }`}
                        >
                          {formatSignedPoints(tx.points)}
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                        {tx.category} • {tx.date}
                      </p>
                    </button>
                  ))
                ) : (
                  <p className="py-4 text-center font-body text-body-sm text-light-on-surface-variant">
                    Semua transaksi telah tervalidasi.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile & Role Switcher */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2.5 pl-1 pr-2.5 py-1 rounded-full hover:bg-white/60 transition-colors cursor-pointer"
          >
            <span
              className={`w-9 h-9 rounded-full bg-gradient-to-br ${avatar.bg} text-white font-display text-label-sm font-bold inline-flex items-center justify-center shadow-sm ring-2 ring-white/85 shrink-0`}
            >
              {avatar.initials}
            </span>
            <span className="hidden sm:inline font-label text-label-sm text-light-on-surface whitespace-nowrap">
              {avatar.shortName}
            </span>
            <ChevronDown className="hidden sm:inline w-3.5 h-3.5 text-[#4B6B71]" aria-hidden="true" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-60 rounded-[18px] glass-card-strong p-2.5 z-40">
              <div className="px-3 py-2 border-b border-[#132A2E]/10 mb-1.5">
                <p className="font-label text-label-sm text-light-on-surface">
                  {roleInfo.label}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                  {roleInfo.email}
                </p>
              </div>
              <p className="px-3 pt-1 pb-1 font-label text-label-sm text-[#4B6B71]">
                Ganti Peran Demo
              </p>
              {ROLE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onRoleChange(opt.value);
                    setProfileOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-[10px] font-label text-label-sm transition-colors cursor-pointer ${
                    role === opt.value
                      ? 'bg-[#0e7c86]/12 text-[#0e7c86]'
                      : 'text-light-on-surface hover:bg-[#132A2E]/5'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
              <div className="h-px bg-[#132A2E]/10 my-1.5" />
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  onLogout();
                }}
                className="w-full text-left px-3 py-2 rounded-[10px] font-label text-label-sm text-[#d94862] hover:bg-[#d94862]/8 transition-colors cursor-pointer"
              >
                Keluar ke Halaman Masuk
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
