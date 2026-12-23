import { useMemo, useState } from 'react';
import { Headphones, Search } from 'lucide-react';
import type { Student, Transaction } from '../types';
import { TREND_CHART_DATA } from '../data/seedData';
import { computeStudentTotals, formatSignedPoints } from '../utils/formatters';

interface MonitoringViewProps {
  students: Student[];
  transactions: Transaction[];
  onOpenHistoryModal: (student: Student) => void;
  onShowToast: (msg: string, variant?: 'success' | 'info') => void;
}

const PERIOD_OPTIONS = ['Semester Ganjil 2026', 'Desember 2026', 'November 2026'];

export function MonitoringView({
  students,
  transactions,
  onOpenHistoryModal,
  onShowToast,
}: MonitoringViewProps) {
  const [search, setSearch] = useState('');
  const [filterJenjang, setFilterJenjang] = useState('all');
  const [filterKelas, setFilterKelas] = useState('all');
  const [filterAsrama, setFilterAsrama] = useState('all');
  const [filterPeriode, setFilterPeriode] = useState(PERIOD_OPTIONS[0]);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const uniqueKelas = useMemo(
    () => Array.from(new Set(students.map((s) => s.kelas))).sort(),
    [students]
  );

  const uniqueAsrama = useMemo(
    () => Array.from(new Set(students.map((s) => s.asrama))).sort(),
    [students]
  );

  const rankedStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students
      .map((s) => ({
        student: s,
        totals: computeStudentTotals(s, transactions),
      }))
      .sort((a, b) => b.totals.total - a.totals.total)
      .map((entry, idx) => ({ ...entry, rank: idx + 1 }))
      .filter(({ student }) => {
        const matchSearch =
          !q ||
          student.name.toLowerCase().includes(q) ||
          student.nis.toLowerCase().includes(q);
        const matchJ = filterJenjang === 'all' || student.jenjang === filterJenjang;
        const matchK = filterKelas === 'all' || student.kelas === filterKelas;
        const matchA = filterAsrama === 'all' || student.asrama === filterAsrama;
        return matchSearch && matchJ && matchK && matchA;
      });
  }, [students, transactions, search, filterJenjang, filterKelas, filterAsrama]);

  const repeatedStudents = useMemo(() => {
    return students
      .filter((s) => s.repeatedViolations >= 2)
      .map((s) => ({ student: s, totals: computeStudentTotals(s, transactions) }))
      .sort((a, b) => b.student.repeatedViolations - a.student.repeatedViolations);
  }, [students, transactions]);

  const trendData = TREND_CHART_DATA[filterPeriode] ?? TREND_CHART_DATA[PERIOD_OPTIONS[0]];

  const getPointX = (idx: number) => {
    if (trendData.length <= 1) return 300;
    const step = (545 - 70) / (trendData.length - 1);
    return 70 + idx * step;
  };

  const getPointY = (val: number) => {
    const clamped = Math.max(0, Math.min(200, val));
    return 180 - (clamped / 200) * 155;
  };

  const pesantrenPoints = trendData
    .map((d, i) => `${getPointX(i)},${getPointY(d.pesantren)}`)
    .join(' ');
  const sekolahPoints = trendData
    .map((d, i) => `${getPointX(i)},${getPointY(d.sekolah)}`)
    .join(' ');

  const handleReset = () => {
    setSearch('');
    setFilterJenjang('all');
    setFilterKelas('all');
    setFilterAsrama('all');
    onShowToast('Semua filter dikembalikan ke awal.', 'info');
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
            Monitoring &amp; Peringkat Poin
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
            Pantau akumulasi poin bersih, tren perkembangan, peringkat siswa/santri, dan catatan pelanggaran berulang.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-150 cursor-pointer whitespace-nowrap"
          >
            Reset Filter
          </button>
        </div>
      </section>

      {/* Multi-Criteria Filter Bar */}
      <section
        aria-label="Filter Monitoring Poin"
        className="glass-card rounded-[22px] p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
      >
        <div className="flex flex-col gap-1">
          <label htmlFor="searchInput" className="font-label text-label-sm text-light-on-surface-variant">
            Cari Nama / NIS
          </label>
          <div className="relative">
            <Search
              className="w-[18px] h-[18px] text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="searchInput"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Nama atau NIS..."
              className="w-full pl-9 pr-3 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="filterJenjang" className="font-label text-label-sm text-light-on-surface-variant">
            Jenjang
          </label>
          <select
            id="filterJenjang"
            value={filterJenjang}
            onChange={(e) => setFilterJenjang(e.target.value)}
            className="rounded-md px-3 py-2 bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-sm focus:border-light-primary focus:outline-none"
          >
            <option value="all">Semua Jenjang</option>
            <option value="SMA">SMA</option>
            <option value="SMP">SMP</option>
            <option value="Pesantren">Pesantren</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="filterKelas" className="font-label text-label-sm text-light-on-surface-variant">
            Kelas
          </label>
          <select
            id="filterKelas"
            value={filterKelas}
            onChange={(e) => setFilterKelas(e.target.value)}
            className="rounded-md px-3 py-2 bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-sm focus:border-light-primary focus:outline-none"
          >
            <option value="all">Semua Kelas</option>
            {uniqueKelas.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="filterAsrama" className="font-label text-label-sm text-light-on-surface-variant">
            Asrama
          </label>
          <select
            id="filterAsrama"
            value={filterAsrama}
            onChange={(e) => setFilterAsrama(e.target.value)}
            className="rounded-md px-3 py-2 bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-sm focus:border-light-primary focus:outline-none"
          >
            <option value="all">Semua Asrama</option>
            {uniqueAsrama.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="filterPeriode" className="font-label text-label-sm text-light-on-surface-variant">
            Periode
          </label>
          <select
            id="filterPeriode"
            value={filterPeriode}
            onChange={(e) => {
              setFilterPeriode(e.target.value);
              onShowToast(`Periode diubah ke ${e.target.value}`, 'info');
            }}
            className="rounded-md px-3 py-2 bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-sm focus:border-light-primary focus:outline-none"
          >
            {PERIOD_OPTIONS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Analytics Trend & Repeated Violations Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Point Progression Chart (7 cols) */}
        <article className="lg:col-span-7 glass-card rounded-[22px] p-6 shadow-sm flex flex-col justify-between gap-4">
          <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Grafik Perkembangan Poin
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Rata-rata akumulasi poin bersih • {filterPeriode}
              </p>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-surface">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0e7c86]" />
                Pesantren
              </span>
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-surface">
                <span className="w-2.5 h-2.5 rounded-full bg-[#6c63d9]" />
                Sekolah Umum
              </span>
            </div>
          </header>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox="0 0 600 210"
              className="w-full min-w-[440px] h-52"
              role="img"
              aria-label="Grafik garis perkembangan rata-rata poin siswa dan santri"
            >
              {[200, 150, 100, 50, 0].map((val) => {
                const y = getPointY(val);
                return (
                  <g key={val}>
                    <line
                      x1="40"
                      y1={y}
                      x2="580"
                      y2={y}
                      stroke={val === 0 ? '#7A9CA2' : '#9eb8bc'}
                      strokeOpacity={val === 0 ? 0.55 : 0.3}
                      strokeDasharray={val === 0 ? undefined : '3 3'}
                    />
                    <text
                      x="32"
                      y={y + 4}
                      textAnchor="end"
                      fill="#4B6B71"
                      fontSize="11"
                      fontFamily="Fira Code, monospace"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              <polyline
                fill="none"
                stroke="#0e7c86"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={pesantrenPoints}
              />
              <polyline
                fill="none"
                stroke="#6c63d9"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={sekolahPoints}
              />

              {trendData.map((d, i) => {
                const cx = getPointX(i);
                const py = getPointY(d.pesantren);
                const sy = getPointY(d.sekolah);
                const isHovered = hoveredIdx === i;
                return (
                  <g
                    key={d.month}
                    onMouseEnter={() => setHoveredIdx(i)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className="cursor-pointer"
                  >
                    <rect x={cx - 32} y="16" width="64" height="170" fill="transparent" />
                    <circle
                      cx={cx}
                      cy={py}
                      r={isHovered || i === trendData.length - 1 ? 5.5 : 4}
                      fill="#0e7c86"
                    />
                    <circle
                      cx={cx}
                      cy={sy}
                      r={isHovered || i === trendData.length - 1 ? 5.5 : 4}
                      fill="#6c63d9"
                    />
                    {isHovered && (
                      <g>
                        <rect
                          x={cx - 44}
                          y={Math.max(4, Math.min(py, sy) - 34)}
                          width="88"
                          height="24"
                          rx="6"
                          fill="#11353B"
                        />
                        <text
                          x={cx}
                          y={Math.max(20, Math.min(py, sy) - 18)}
                          textAnchor="middle"
                          fill="#F0F9F9"
                          fontSize="11"
                          fontFamily="Fira Code, monospace"
                        >
                          {d.pesantren} / {d.sekolah}
                        </text>
                      </g>
                    )}
                    <text
                      x={cx}
                      y="200"
                      textAnchor="middle"
                      fill={i === trendData.length - 1 || isHovered ? '#132A2E' : '#4B6B71'}
                      fontWeight={i === trendData.length - 1 || isHovered ? 600 : 400}
                      fontSize="12"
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

        {/* Repeated Violations Attention Card (5 cols) */}
        <article className="lg:col-span-5 glass-card rounded-[22px] p-6 shadow-sm flex flex-col gap-4">
          <header className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Catatan Pelanggaran Berulang
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Siswa/santri prioritas pendampingan pembinaan edukatif
              </p>
            </div>
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-warning-container text-on-warning-container shrink-0">
              <Headphones className="w-5 h-5" aria-hidden="true" />
            </span>
          </header>

          <ul className="flex flex-col divide-y divide-light-outline-variant/40">
            {repeatedStudents.map(({ student, totals }) => (
              <li key={student.id} className="py-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-title text-title-md text-light-on-surface truncate">
                    {student.name}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                    {student.kelas} • {student.asrama} • {student.repeatedViolations} catatan berulang
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono text-mono-md text-light-error tabular-nums">
                    {formatSignedPoints(totals.total)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenHistoryModal(student)}
                    className="px-3 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    Tinjau
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </article>
      </section>

      {/* Leaderboard & Total Poin Table */}
      <section className="flex flex-col gap-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Peringkat &amp; Akumulasi Poin Siswa/Santri
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Dihitung otomatis dari seluruh transaksi reward dan punishment yang tercatat.
            </p>
          </div>
          <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
            Menampilkan {rankedStudents.length} siswa/santri
          </span>
        </div>

        <div className="w-full overflow-x-auto glass-card rounded-[22px] shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant/60">
              <tr>
                <th scope="col" className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">
                  Peringkat
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">
                  NIS
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">
                  Nama Siswa / Santri
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">
                  Jenjang &amp; Kelas
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">
                  Asrama
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider text-right whitespace-nowrap">
                  Reward
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider text-right whitespace-nowrap">
                  Punishment
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider text-right whitespace-nowrap">
                  Total Poin
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider text-right whitespace-nowrap">
                  Riwayat
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/40">
              {rankedStudents.map(({ student, totals, rank }) => {
                const rankBadgeClass =
                  rank === 1
                    ? 'bg-success-container text-on-success-container'
                    : totals.total < -25
                      ? 'bg-light-error-container text-light-on-error-container'
                      : totals.total < 0
                        ? 'bg-warning-container text-on-warning-container'
                        : 'bg-light-surface-container text-light-on-surface';

                return (
                  <tr
                    key={student.id}
                    className="hover:bg-light-surface-container-low/60 transition-colors duration-150"
                  >
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-full font-mono text-mono-md tabular-nums ${rankBadgeClass}`}
                      >
                        {rank}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-mono-md text-light-on-surface-variant tabular-nums whitespace-nowrap">
                      {student.nis}
                    </td>
                    <td className="px-4 py-3 font-title text-title-md text-light-on-surface whitespace-nowrap">
                      {student.name}
                    </td>
                    <td className="px-4 py-3 font-body text-body-sm text-light-on-surface-variant whitespace-nowrap">
                      {student.jenjang} • {student.kelas}
                    </td>
                    <td className="px-4 py-3 font-body text-body-sm text-light-on-surface-variant whitespace-nowrap">
                      {student.asrama}
                    </td>
                    <td className="px-4 py-3 font-mono text-mono-md text-light-secondary text-right tabular-nums whitespace-nowrap">
                      +{totals.reward}
                    </td>
                    <td
                      className={`px-4 py-3 font-mono text-mono-md text-right tabular-nums whitespace-nowrap ${
                        totals.punishment < 0 ? 'text-light-error' : 'text-light-on-surface-variant'
                      }`}
                    >
                      {totals.punishment}
                    </td>
                    <td
                      className={`px-4 py-3 font-mono text-mono-md text-right tabular-nums whitespace-nowrap font-medium ${
                        totals.total >= 0 ? 'text-light-secondary' : 'text-light-error'
                      }`}
                    >
                      {formatSignedPoints(totals.total)}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onOpenHistoryModal(student)}
                        className="px-3 py-1 rounded-full border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:border-light-primary transition-colors duration-150 cursor-pointer"
                      >
                        Lihat Riwayat
                      </button>
                    </td>
                  </tr>
                );
              })}
              {rankedStudents.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-10 text-center font-body text-body-md text-light-on-surface-variant"
                  >
                    Tidak ada siswa/santri yang sesuai dengan filter saat ini.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
