import { useMemo } from 'react';
import { Download, Printer, ShieldCheck } from 'lucide-react';
import type { AuditLog, Jenjang, Student, Transaction } from '../types';
import { KPI_BASELINES } from '../data/seedData';
import {
  computeStudentTotals,
  downloadCSV,
  formatNumberID,
  formatSignedPoints,
} from '../utils/formatters';

interface LaporanViewProps {
  students: Student[];
  transactions: Transaction[];
  auditLogs: AuditLog[];
  onShowToast: (msg: string, variant?: 'success' | 'info') => void;
}

export function LaporanView({
  students,
  transactions,
  auditLogs,
  onShowToast,
}: LaporanViewProps) {
  const jenjangSummary = useMemo(() => {
    const jenjangList: Jenjang[] = ['SMA', 'SMP', 'Pesantren'];
    return jenjangList.map((j) => {
      const base = KPI_BASELINES[j];
      const avgRatio = base.reward / Math.max(1, base.reward + base.punishment);
      return {
        jenjang: j,
        siswa: base.siswa,
        reward: base.reward,
        punishment: base.punishment,
        pembinaan: base.pembinaan,
        positiveRate: Math.round(avgRatio * 100),
      };
    });
  }, []);

  const asramaSummary = useMemo(() => {
    const map = new Map<string, { count: number; reward: number; punishment: number; total: number }>();
    students.forEach((s) => {
      const totals = computeStudentTotals(s, transactions);
      const curr = map.get(s.asrama) ?? { count: 0, reward: 0, punishment: 0, total: 0 };
      map.set(s.asrama, {
        count: curr.count + 1,
        reward: curr.reward + totals.reward,
        punishment: curr.punishment + totals.punishment,
        total: curr.total + totals.total,
      });
    });
    return Array.from(map.entries()).map(([asrama, data]) => ({ asrama, ...data }));
  }, [students, transactions]);

  const handleDownloadSummary = () => {
    downloadCSV(
      'amanahpoin-laporan-semester-ganjil-2026.csv',
      ['Jenjang', 'Jumlah Siswa/Santri', 'Total Reward', 'Total Punishment', 'Kasus Pembinaan', 'Rasio Positif (%)'],
      jenjangSummary.map((r) => [
        r.jenjang,
        r.siswa,
        r.reward,
        r.punishment,
        r.pembinaan,
        r.positiveRate,
      ])
    );
    onShowToast('Laporan eksekutif CSV berhasil diunduh.', 'success');
  };

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
            Laporan Eksekutif &amp; Log Audit
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
            Rekapitulasi semester ganjil 2026/2027 siap cetak untuk pimpinan sekolah dan pesantren.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 no-print shrink-0">
          <button
            type="button"
            onClick={handleDownloadSummary}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Unduh CSV</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Cetak Laporan</span>
          </button>
        </div>
      </section>

      {/* Jenjang Summary Table */}
      <section className="flex flex-col gap-2">
        <h2 className="font-headline text-headline-md text-light-on-surface">
          Rekapitulasi per Jenjang Pendidikan
        </h2>
        <div className="w-full overflow-x-auto glass-card rounded-[22px] shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant/60">
              <tr>
                <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">Jenjang</th>
                <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider text-right">Siswa / Santri</th>
                <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider text-right">Total Reward</th>
                <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider text-right">Total Punishment</th>
                <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider text-right">Pembinaan</th>
                <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider text-right">Rasio Positif</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/40">
              {jenjangSummary.map((row) => (
                <tr key={row.jenjang} className="hover:bg-light-surface-container-low/60">
                  <td className="px-4 py-3 font-title text-title-md text-light-on-surface">{row.jenjang}</td>
                  <td className="px-4 py-3 font-mono text-mono-md text-light-on-surface-variant text-right tabular-nums">
                    {formatNumberID(row.siswa)}
                  </td>
                  <td className="px-4 py-3 font-mono text-mono-md text-light-secondary text-right tabular-nums">
                    {formatNumberID(row.reward)}
                  </td>
                  <td className="px-4 py-3 font-mono text-mono-md text-light-primary text-right tabular-nums">
                    {formatNumberID(row.punishment)}
                  </td>
                  <td className="px-4 py-3 font-mono text-mono-md text-light-on-surface text-right tabular-nums">
                    {row.pembinaan}
                  </td>
                  <td className="px-4 py-3 font-mono text-mono-md text-light-secondary text-right tabular-nums font-medium">
                    {row.positiveRate}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Asrama Comparison & Audit Log Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <article className="lg:col-span-6 glass-card rounded-[22px] p-6 shadow-sm flex flex-col gap-4">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Perbandingan Poin Asrama
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Berdasarkan sampel siswa/santri yang aktif dalam pemantauan.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="border-b border-light-outline-variant/60">
                <tr>
                  <th className="py-2 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">Asrama</th>
                  <th className="py-2 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider text-right">Profil</th>
                  <th className="py-2 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider text-right">Reward</th>
                  <th className="py-2 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider text-right">Poin Bersih</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/40">
                {asramaSummary.map((row) => (
                  <tr key={row.asrama}>
                    <td className="py-2.5 font-title text-title-md text-light-on-surface">{row.asrama}</td>
                    <td className="py-2.5 font-mono text-mono-md text-light-on-surface-variant text-right tabular-nums">{row.count}</td>
                    <td className="py-2.5 font-mono text-mono-md text-light-secondary text-right tabular-nums">+{row.reward}</td>
                    <td
                      className={`py-2.5 font-mono text-mono-md text-right tabular-nums font-medium ${
                        row.total >= 0 ? 'text-light-secondary' : 'text-light-error'
                      }`}
                    >
                      {formatSignedPoints(row.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="lg:col-span-6 glass-card rounded-[22px] p-6 shadow-sm flex flex-col gap-4">
          <header className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Log Audit Permanen
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Jejak aktivitas pencatatan dan validasi terkini.
              </p>
            </div>
            <ShieldCheck className="w-5 h-5 text-light-secondary shrink-0" aria-hidden="true" />
          </header>
          <ul className="flex flex-col divide-y divide-light-outline-variant/40 max-h-72 overflow-y-auto pr-1">
            {auditLogs.map((log) => (
              <li key={log.id} className="py-2.5 flex flex-col gap-0.5">
                <p className="font-body text-body-sm text-light-on-surface font-medium">
                  {log.action}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                  {log.target} • {log.actor} • {log.timestamp}
                </p>
              </li>
            ))}
          </ul>
        </article>
      </section>
    </div>
  );
}
