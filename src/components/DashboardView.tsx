import { useMemo, useState } from 'react';
import {
  Award,
  Building2,
  Clock,
  GraduationCap,
  Star,
  TrendingUp,
} from 'lucide-react';
import type { Jenjang, PageId, Role, Student, Transaction } from '../types';
import { KPI_BASELINES, MONTHLY_CHART_DATA } from '../data/seedData';
import { canRecordTransaction, canValidateTransaction } from '../utils/permissions';
import {
  computeStudentTotals,
  formatNumberID,
  formatSignedPoints,
} from '../utils/formatters';

interface DashboardViewProps {
  role: Role;
  students: Student[];
  transactions: Transaction[];
  onOpenValidateModal: (tx: Transaction) => void;
  onOpenHistoryModal: (student: Student) => void;
  onOpenTransactionModal: () => void;
  onNavigate: (page: PageId) => void;
}

const JENJANG_FILTERS: { id: 'semua' | Jenjang; label: string }[] = [
  { id: 'semua', label: 'Semua Jenjang' },
  { id: 'SMA', label: 'SMA' },
  { id: 'SMP', label: 'SMP' },
  { id: 'Pesantren', label: 'Pesantren' },
];

const AVATAR_TONES = [
  'bg-[#dceff0] text-[#0e7c86]',
  'bg-[#e8e5fb] text-[#5c52c7]',
  'bg-[#fbe3ea] text-[#c74264]',
  'bg-[#fef0d9] text-[#b45a09]',
  'bg-[#d8f1ea] text-[#117066]',
  'bg-[#e1eaf8] text-[#3563a8]',
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function DashboardView({
  role,
  students,
  transactions,
  onOpenValidateModal,
  onOpenHistoryModal,
  onOpenTransactionModal,
  onNavigate,
}: DashboardViewProps) {
  const [jenjang, setJenjang] = useState<'semua' | Jenjang>('semua');
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);

  const canValidate = canValidateTransaction(role);
  const canRecord = canRecordTransaction(role);

  const kpi = useMemo(() => {
    const base = KPI_BASELINES[jenjang];
    const seedIds = new Set(['tx-1', 'tx-2', 'tx-3', 'tx-4', 'tx-5']);
    const addedTxs = transactions.filter((t) => !seedIds.has(t.id));
    const scopedTxs =
      jenjang === 'semua' ? addedTxs : addedTxs.filter((t) => t.jenjang === jenjang);
    const addedReward = scopedTxs.filter((t) => t.points > 0).length;
    const addedPunishment = scopedTxs.filter((t) => t.points < 0).length;
    const addedStudents = students.filter(
      (s) => !s.id.startsWith('std-') && (jenjang === 'semua' || s.jenjang === jenjang)
    ).length;

    const reward = base.reward + addedReward;
    const punishment = base.punishment + addedPunishment;
    const pembinaan = base.pembinaan;
    const totalEvents = Math.max(1, reward + punishment + pembinaan);

    return {
      siswa: base.siswa + addedStudents,
      reward,
      punishment,
      pembinaan,
      positivePct: Math.round((reward / Math.max(1, reward + punishment)) * 100),
      rewardBarPct: (reward / totalEvents) * 100,
      pembinaanBarPct: (pembinaan / totalEvents) * 100,
      punishmentBarPct: (punishment / totalEvents) * 100,
    };
  }, [jenjang, transactions, students]);

  const pendingCount = useMemo(
    () => transactions.filter((t) => t.status === 'Menunggu Validasi').length,
    [transactions]
  );

  const avgNetPoints = useMemo(() => {
    const list = jenjang === 'semua' ? students : students.filter((s) => s.jenjang === jenjang);
    if (list.length === 0) return 0;
    const sum = list.reduce((acc, s) => acc + computeStudentTotals(s, transactions).total, 0);
    return Math.round((sum / list.length) * 10) / 10;
  }, [students, transactions, jenjang]);

  const standings = useMemo(() => {
    const list = jenjang === 'semua' ? students : students.filter((s) => s.jenjang === jenjang);
    return list
      .map((s) => ({ student: s, totals: computeStudentTotals(s, transactions) }))
      .sort((a, b) => b.totals.total - a.totals.total)
      .slice(0, 6);
  }, [students, transactions, jenjang]);

  const chartData = MONTHLY_CHART_DATA[jenjang];
  const maxVal = useMemo(() => {
    const max = Math.max(...chartData.map((d) => Math.max(d.reward, d.punishment)), 100);
    return Math.ceil(max / 250) * 250;
  }, [chartData]);
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((frac) => Math.round(maxVal * frac));

  const recentTransactions = useMemo(() => {
    const list =
      jenjang === 'semua' ? transactions : transactions.filter((t) => t.jenjang === jenjang);
    return [...list].sort((a, b) => b.timestamp - a.timestamp).slice(0, 5);
  }, [transactions, jenjang]);

  const pesantrenTotal = KPI_BASELINES.Pesantren.reward;
  const sekolahTotal = KPI_BASELINES.SMA.reward + KPI_BASELINES.SMP.reward;

  return (
    <div className="flex flex-col gap-5">
      {/* Compact Jenjang Filter Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-full bg-white/50 border border-white/80"
          role="group"
          aria-label="Filter Jenjang"
        >
          {JENJANG_FILTERS.map((item) => {
            const active = jenjang === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setJenjang(item.id)}
                className={`px-3.5 py-1.5 rounded-full font-label text-label-sm transition-all duration-150 cursor-pointer whitespace-nowrap ${
                  active
                    ? 'teal-active-pill'
                    : 'text-[#3f6870] hover:bg-white/60 hover:text-light-on-surface'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <span className="font-body text-body-sm text-[#4B6B71]">
          Semester Ganjil 2026/2027
        </span>
      </div>

      {/* Main CoachPro Reference 2-Column Asymmetric Bento Grid */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* LEFT COLUMN (7 cols): Comparison Card + Standings Table Card */}
        <div className="xl:col-span-7 flex flex-col gap-5">
          {/* Card 1: Mirrors "Next game" card -> Pesantren vs Sekolah Umum Spotlight */}
          <article className="glass-card rounded-[22px] p-5 sm:p-6 flex flex-col gap-4">
            <header className="flex items-center justify-between gap-3">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Sorotan Semester
              </h2>
              {role !== 'pimpinan' && (
                <button
                  type="button"
                  onClick={() => onNavigate('monitoring')}
                  className="font-label text-label-sm text-[#148690] hover:underline cursor-pointer whitespace-nowrap"
                >
                  Lihat peringkat
                </button>
              )}
            </header>

            <p className="text-center font-body text-body-sm text-[#4B6B71]">
              Semester Ganjil 2026/2027 <span className="mx-1.5 text-[#9eb8bc]">|</span> Perbandingan Akumulasi Reward
            </p>

            <div className="flex items-center justify-center gap-4 sm:gap-7 py-2">
              {/* Left Entity: Pesantren */}
              <div className="flex items-center gap-3 min-w-0">
                <div className="text-right hidden sm:block">
                  <p className="font-title text-[16px] font-semibold text-light-on-surface leading-tight">
                    Pesantren
                  </p>
                  <p className="font-mono text-label-sm text-[#0e7c86] tabular-nums">
                    {formatNumberID(pesantrenTotal)} poin
                  </p>
                </div>
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-[18px] bg-white/90 shadow-[0_8px_22px_rgba(14,80,88,0.08)] border border-white flex items-center justify-center shrink-0">
                  <Building2 className="w-7 h-7 text-[#0e7c86]" aria-hidden="true" />
                </div>
              </div>

              {/* Center VS pastel badge */}
              <div className="flex flex-col items-center shrink-0">
                <span className="w-9 h-9 rounded-full bg-gradient-to-br from-[#ffd4dd] to-[#f99db1] text-[#b02b4b] font-label text-label-sm font-semibold inline-flex items-center justify-center shadow-[0_6px_14px_rgba(230,99,122,0.28)]">
                  vs
                </span>
              </div>

              {/* Right Entity: Sekolah Umum */}
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-[18px] bg-white/90 shadow-[0_8px_22px_rgba(14,80,88,0.08)] border border-white flex items-center justify-center shrink-0">
                  <GraduationCap className="w-7 h-7 text-[#5c52c7]" aria-hidden="true" />
                </div>
                <div className="text-left hidden sm:block">
                  <p className="font-title text-[16px] font-semibold text-light-on-surface leading-tight">
                    Sekolah Umum
                  </p>
                  <p className="font-mono text-label-sm text-[#5c52c7] tabular-nums">
                    {formatNumberID(sekolahTotal)} poin
                  </p>
                </div>
              </div>
            </div>

            {/* Mobile-only labels under emblems */}
            <div className="flex sm:hidden items-center justify-around text-center -mt-1">
              <div>
                <p className="font-title text-label-lg text-light-on-surface">Pesantren</p>
                <p className="font-mono text-label-sm text-[#0e7c86] tabular-nums">
                  {formatNumberID(pesantrenTotal)}
                </p>
              </div>
              <div>
                <p className="font-title text-label-lg text-light-on-surface">Sekolah Umum</p>
                <p className="font-mono text-label-sm text-[#5c52c7] tabular-nums">
                  {formatNumberID(sekolahTotal)}
                </p>
              </div>
            </div>
          </article>

          {/* Card 2: Mirrors "Standings" table card -> Peringkat Poin */}
          <article className="glass-card rounded-[22px] p-5 sm:p-6 flex flex-col gap-3 flex-1">
            <header className="flex items-center justify-between gap-3">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Peringkat Poin
              </h2>
              {role !== 'pimpinan' && (
                <button
                  type="button"
                  onClick={() => onNavigate('monitoring')}
                  className="font-label text-label-sm text-[#148690] hover:underline cursor-pointer whitespace-nowrap"
                >
                  Lihat semua
                </button>
              )}
            </header>

            <div className="w-full overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-[11px] font-label uppercase tracking-wider text-[#5b7b82] border-b border-[#132A2E]/8">
                    <th className="py-2.5 pr-2 font-medium w-7">#</th>
                    <th className="py-2.5 pr-3 font-medium">Siswa / Santri</th>
                    <th className="py-2.5 px-2 font-medium whitespace-nowrap">Kelas</th>
                    <th className="py-2.5 px-2 font-medium text-right whitespace-nowrap">Rwd</th>
                    <th className="py-2.5 px-2 font-medium text-right whitespace-nowrap">Pun</th>
                    <th className="py-2.5 px-2 font-medium text-right whitespace-nowrap">Kasus</th>
                    <th className="py-2.5 pl-2 font-medium text-right whitespace-nowrap">Poin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#132A2E]/6">
                  {standings.map(({ student, totals }, index) => (
                    <tr
                      key={student.id}
                      onClick={() => onOpenHistoryModal(student)}
                      className="hover:bg-white/55 transition-colors duration-150 cursor-pointer"
                    >
                      <td className="py-3 pr-2 font-mono text-body-sm text-[#5b7b82] tabular-nums">
                        {index + 1}
                      </td>
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-8 h-8 rounded-full inline-flex items-center justify-center font-display text-[11px] font-bold shrink-0 shadow-xs ring-2 ring-white/80 ${
                              AVATAR_TONES[index % AVATAR_TONES.length]
                            }`}
                          >
                            {getInitials(student.name)}
                          </span>
                          <span className="font-title text-body-md font-semibold text-light-on-surface truncate whitespace-nowrap">
                            {student.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-2 font-body text-body-sm text-[#4B6B71] whitespace-nowrap">
                        {student.kelas}
                      </td>
                      <td className="py-3 px-2 font-mono text-body-sm text-[#0e7c86] text-right tabular-nums">
                        +{totals.reward}
                      </td>
                      <td className="py-3 px-2 font-mono text-body-sm text-[#d94862] text-right tabular-nums">
                        {totals.punishment}
                      </td>
                      <td className="py-3 px-2 font-mono text-body-sm text-[#4B6B71] text-right tabular-nums">
                        {student.repeatedViolations}
                      </td>
                      <td
                        className={`py-3 pl-2 font-mono text-body-md font-semibold text-right tabular-nums ${
                          totals.total >= 0 ? 'text-[#132A2E]' : 'text-[#d94862]'
                        }`}
                      >
                        {formatSignedPoints(totals.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        </div>

        {/* RIGHT COLUMN (5 cols): Progress Stat Card + 2x2 KPI Cards + Teal Banner */}
        <div className="xl:col-span-5 flex flex-col gap-5">
          {/* Card 3: Mirrors "Games statistic" card */}
          <article className="glass-card rounded-[22px] p-5 sm:p-6 flex flex-col gap-4">
            <header className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Statistik Kedisiplinan
              </h2>
              <button
                type="button"
                onClick={() => onNavigate(role === 'pimpinan' ? 'laporan' : 'monitoring')}
                className="font-label text-label-sm text-[#148690] hover:underline cursor-pointer whitespace-nowrap"
              >
                Semua statistik
              </button>
            </header>

            {/* Sleek Multi-Segment Progress Bar matching reference */}
            <div className="h-2.5 w-full rounded-full bg-white/75 overflow-hidden flex shadow-inner">
              <div
                className="h-full bg-gradient-to-r from-[#0e7c86] to-[#1aa2a8] transition-all duration-300"
                style={{ width: `${kpi.rewardBarPct}%` }}
              />
              <div
                className="h-full bg-[#e9c46a] transition-all duration-300"
                style={{ width: `${Math.max(3, kpi.pembinaanBarPct)}%` }}
              />
              <div
                className="h-full bg-gradient-to-r from-[#f08aa0] to-[#df5672] transition-all duration-300"
                style={{ width: `${kpi.punishmentBarPct}%` }}
              />
            </div>

            <div className="grid grid-cols-4 gap-2 pt-1">
              <div>
                <p className="text-[11px] font-label uppercase tracking-wide text-[#5b7b82]">
                  Siswa
                </p>
                <p className="font-display text-[20px] font-bold text-light-on-surface tabular-nums mt-0.5">
                  {formatNumberID(kpi.siswa)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-label uppercase tracking-wide text-[#5b7b82]">
                  Reward
                </p>
                <p className="font-display text-[20px] font-bold text-[#0e7c86] tabular-nums mt-0.5">
                  {formatNumberID(kpi.reward)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-label uppercase tracking-wide text-[#5b7b82]">
                  Punish
                </p>
                <p className="font-display text-[20px] font-bold text-[#d94862] tabular-nums mt-0.5">
                  {formatNumberID(kpi.punishment)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-label uppercase tracking-wide text-[#5b7b82]">
                  Binaan
                </p>
                <p className="font-display text-[20px] font-bold text-light-on-surface tabular-nums mt-0.5">
                  {formatNumberID(kpi.pembinaan)}
                </p>
              </div>
            </div>
          </article>

          {/* Card Group 4: 2x2 Compact Pastel-Icon Stat Cards */}
          <div className="grid grid-cols-2 gap-4">
            <article className="glass-card rounded-[20px] p-4 flex items-center gap-3.5">
              <span className="w-10 h-10 rounded-full bg-gradient-to-br from-[#c6c2fb] to-[#8f87f5] text-white inline-flex items-center justify-center shrink-0 shadow-[0_6px_14px_rgba(143,135,245,0.34)]">
                <TrendingUp className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-[10.5px] font-label uppercase tracking-wider text-[#5b7b82] truncate">
                  Rasio Positif
                </p>
                <p className="font-display text-[24px] leading-tight font-bold text-light-on-surface tabular-nums">
                  {kpi.positivePct}%
                </p>
              </div>
            </article>

            <article className="glass-card rounded-[20px] p-4 flex items-center gap-3.5">
              <span className="w-10 h-10 rounded-full bg-gradient-to-br from-[#ff9cc2] to-[#f45b9a] text-white inline-flex items-center justify-center shrink-0 shadow-[0_6px_14px_rgba(244,91,154,0.32)]">
                <Award className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-[10.5px] font-label uppercase tracking-wider text-[#5b7b82] truncate">
                  Total Reward
                </p>
                <p className="font-display text-[24px] leading-tight font-bold text-light-on-surface tabular-nums">
                  {formatNumberID(kpi.reward)}
                </p>
              </div>
            </article>

            <button
              type="button"
              onClick={() => onNavigate(role === 'pimpinan' ? 'laporan' : 'transaksi')}
              className="glass-card rounded-[20px] p-4 flex items-center gap-3.5 text-left hover:bg-white/75 transition-colors cursor-pointer"
            >
              <span className="w-10 h-10 rounded-full bg-gradient-to-br from-[#ffcf87] to-[#f59e38] text-white inline-flex items-center justify-center shrink-0 shadow-[0_6px_14px_rgba(245,158,56,0.32)]">
                <Clock className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-[10.5px] font-label uppercase tracking-wider text-[#5b7b82] truncate">
                  Menunggu Validasi
                </p>
                <p className="font-display text-[24px] leading-tight font-bold text-light-on-surface tabular-nums">
                  {pendingCount}
                </p>
              </div>
            </button>

            <article className="glass-card rounded-[20px] p-4 flex items-center gap-3.5">
              <span className="w-10 h-10 rounded-full bg-gradient-to-br from-[#3ba8a8] to-[#0f6a73] text-white inline-flex items-center justify-center shrink-0 shadow-[0_6px_14px_rgba(15,106,115,0.32)]">
                <Star className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-[10.5px] font-label uppercase tracking-wider text-[#5b7b82] truncate">
                  Rata-rata Poin
                </p>
                <p className="font-display text-[24px] leading-tight font-bold text-light-on-surface tabular-nums">
                  {avgNetPoints >= 0 ? `+${avgNetPoints}` : avgNetPoints}
                </p>
              </div>
            </article>
          </div>

          {/* Card 5: Deep Teal Gradient Action Banner echoing "Setup training for next week" */}
          <article className="teal-banner relative overflow-hidden rounded-[22px] p-6 text-white flex items-center justify-between gap-4 min-h-[146px]">
            <div className="relative z-10 flex flex-col items-start gap-2 max-w-[230px]">
              <span className="text-[11px] font-label uppercase tracking-wider text-white/75">
                Tindak Lanjut
              </span>
              <h2 className="font-display text-[21px] leading-[1.2] font-bold text-white text-balance">
                {canRecord
                  ? 'Catat transaksi poin minggu ini'
                  : 'Tinjau laporan semester ganjil'}
              </h2>
              <button
                type="button"
                onClick={() =>
                  canRecord ? onOpenTransactionModal() : onNavigate('laporan')
                }
                className="mt-1.5 px-4 py-2 rounded-full bg-white/88 text-[#0c6670] font-label text-label-sm font-semibold hover:bg-white transition-colors shadow-sm cursor-pointer whitespace-nowrap"
              >
                {canRecord ? 'Catat Transaksi' : 'Buka Laporan'}
              </button>
            </div>

            {/* Subtle 3D-inspired abstract SVG motif matching reference balance */}
            <svg
              viewBox="0 0 140 120"
              className="w-32 h-28 shrink-0 pointer-events-none select-none opacity-95 hidden sm:block"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="sphereLime" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#c3ec4d" />
                  <stop offset="100%" stopColor="#6ea819" />
                </linearGradient>
                <linearGradient id="cubeFrost" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#d3e9ed" stopOpacity="0.7" />
                </linearGradient>
                <linearGradient id="platformBlue" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#2673f2" />
                  <stop offset="100%" stopColor="#0f4cc4" />
                </linearGradient>
              </defs>
              <ellipse cx="78" cy="102" rx="46" ry="12" fill="url(#platformBlue)" opacity="0.92" />
              <ellipse cx="78" cy="94" rx="34" ry="8" fill="#5da0ff" opacity="0.55" />
              <rect
                x="24"
                y="46"
                width="24"
                height="24"
                rx="6"
                transform="rotate(-14 36 58)"
                fill="url(#cubeFrost)"
              />
              <rect
                x="84"
                y="58"
                width="26"
                height="26"
                rx="7"
                transform="rotate(18 97 71)"
                fill="url(#cubeFrost)"
              />
              <circle cx="72" cy="24" r="17" fill="url(#sphereLime)" />
              <circle cx="110" cy="40" r="8" fill="none" stroke="#c89eff" strokeWidth="3.5" />
              <circle cx="48" cy="84" r="6" fill="#ff7ca3" />
              <circle cx="96" cy="28" r="4" fill="#ffe066" />
            </svg>
          </article>
        </div>
      </section>

      {/* Secondary Row: Monthly Chart + Recent Transactions */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Monthly Reward vs Punishment Bar Chart */}
        <article className="xl:col-span-5 glass-card rounded-[22px] p-5 sm:p-6 flex flex-col justify-between gap-4">
          <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Tren Bulanan
              </h2>
              <p className="font-body text-body-sm text-[#4B6B71]">
                Juli – Desember 2026
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-surface">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0e7c86]" />
                Reward
              </span>
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-surface">
                <span className="w-2.5 h-2.5 rounded-full bg-[#e6637a]" />
                Punishment
              </span>
            </div>
          </header>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox="0 0 480 210"
              className="w-full min-w-[340px] h-48"
              role="img"
              aria-label="Grafik Reward dan Punishment Bulanan"
            >
              {yTicks.map((tick) => {
                const ratio = maxVal > 0 ? tick / maxVal : 0;
                const y = 180 - ratio * 155;
                return (
                  <g key={tick}>
                    <line
                      x1="40"
                      y1={y}
                      x2="466"
                      y2={y}
                      stroke={tick === 0 ? '#7A9CA2' : '#9eb8bc'}
                      strokeOpacity={tick === 0 ? 0.55 : 0.3}
                      strokeDasharray={tick === 0 ? undefined : '3 3'}
                    />
                    <text
                      x="32"
                      y={y + 4}
                      textAnchor="end"
                      fill="#4B6B71"
                      fontSize="10.5"
                      fontFamily="Fira Code, monospace"
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}

              {chartData.map((d, idx) => {
                const center = 78 + idx * 70;
                const rH = Math.max(4, (d.reward / maxVal) * 155);
                const pH = Math.max(4, (d.punishment / maxVal) * 155);
                const isHov = hoveredMonth === d.month;

                return (
                  <g
                    key={d.month}
                    onMouseEnter={() => setHoveredMonth(d.month)}
                    onMouseLeave={() => setHoveredMonth(null)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={center - 26}
                      y="18"
                      width="52"
                      height="162"
                      rx="8"
                      fill="#ffffff"
                      opacity={isHov ? 0.55 : 0}
                    />
                    <rect
                      x={center - 16}
                      y={180 - rH}
                      width="14"
                      height={rH}
                      rx="5"
                      fill="#0e7c86"
                    />
                    <rect
                      x={center + 2}
                      y={180 - pH}
                      width="14"
                      height={pH}
                      rx="5"
                      fill="#e6637a"
                    />
                    {isHov && (
                      <g>
                        <rect
                          x={center - 38}
                          y={Math.max(4, 180 - Math.max(rH, pH) - 28)}
                          width="76"
                          height="22"
                          rx="6"
                          fill="#11353B"
                        />
                        <text
                          x={center}
                          y={Math.max(19, 180 - Math.max(rH, pH) - 13)}
                          textAnchor="middle"
                          fill="#F0F9F9"
                          fontSize="10"
                          fontFamily="Fira Code, monospace"
                        >
                          {d.reward}/{d.punishment}
                        </text>
                      </g>
                    )}
                    <text
                      x={center}
                      y="200"
                      textAnchor="middle"
                      fill={idx === chartData.length - 1 || isHov ? '#132A2E' : '#4B6B71'}
                      fontWeight={idx === chartData.length - 1 || isHov ? 600 : 400}
                      fontSize="11.5"
                      fontFamily="DM Sans, sans-serif"
                    >
                      {d.month}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </article>

        {/* Recent Transactions & Validation Card */}
        <article className="xl:col-span-7 glass-card rounded-[22px] p-5 sm:p-6 flex flex-col gap-3">
          <header className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Transaksi Terbaru
              </h2>
              <p className="font-body text-body-sm text-[#4B6B71]">
                Validasi catatan reward &amp; punishment terkini
              </p>
            </div>
            {role !== 'pimpinan' && (
              <button
                type="button"
                onClick={() => onNavigate('transaksi')}
                className="font-label text-label-sm text-[#148690] hover:underline cursor-pointer whitespace-nowrap"
              >
                Semua transaksi
              </button>
            )}
          </header>

          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-[11px] font-label uppercase tracking-wider text-[#5b7b82] border-b border-[#132A2E]/8">
                  <th className="py-2.5 pr-3 font-medium whitespace-nowrap">Siswa / Kategori</th>
                  <th className="py-2.5 px-2 font-medium whitespace-nowrap">Tanggal</th>
                  <th className="py-2.5 px-2 font-medium text-right whitespace-nowrap">Poin</th>
                  <th className="py-2.5 px-2 font-medium whitespace-nowrap">Status</th>
                  <th className="py-2.5 pl-2 font-medium text-right whitespace-nowrap">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#132A2E]/6">
                {recentTransactions.map((tx) => {
                  const isPending = tx.status === 'Menunggu Validasi';
                  return (
                    <tr key={tx.id} className="hover:bg-white/45 transition-colors">
                      <td className="py-3 pr-3 min-w-[170px]">
                        <p className="font-title text-body-md font-semibold text-light-on-surface truncate">
                          {tx.studentName}
                        </p>
                        <p className="font-body text-body-sm text-[#4B6B71] truncate">
                          {tx.category}
                        </p>
                      </td>
                      <td className="py-3 px-2 font-body text-body-sm text-[#4B6B71] tabular-nums whitespace-nowrap">
                        {tx.date}
                      </td>
                      <td
                        className={`py-3 px-2 font-mono text-body-sm text-right tabular-nums whitespace-nowrap font-medium ${
                          tx.points > 0 ? 'text-[#0e7c86]' : 'text-[#d94862]'
                        }`}
                      >
                        {formatSignedPoints(tx.points)}
                      </td>
                      <td className="py-3 px-2 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label text-[11.5px] ${
                            isPending
                              ? 'bg-[#fef0d9] text-[#9b4c08]'
                              : 'bg-[#d4f1ed] text-[#0b5c5c]'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isPending ? 'bg-[#d97706]' : 'bg-[#0e7c86]'
                            }`}
                          />
                          <span>{isPending ? 'Menunggu' : 'Valid'}</span>
                        </span>
                      </td>
                      <td className="py-3 pl-2 text-right whitespace-nowrap">
                        {isPending && canValidate ? (
                          <button
                            type="button"
                            onClick={() => onOpenValidateModal(tx)}
                            className="px-3 py-1 rounded-full teal-active-pill font-label text-[12px] hover:opacity-95 cursor-pointer"
                          >
                            Validasi
                          </button>
                        ) : (
                          <span className="font-label text-label-sm text-[#5b7b82]">
                            {isPending ? 'Menunggu' : 'Selesai'}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </article>
      </section>
    </div>
  );
}
