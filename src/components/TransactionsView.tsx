import { useMemo, useState } from 'react';
import { Download, PlusCircle, Search } from 'lucide-react';
import type { Role, Transaction, TransactionStatus, TransactionType } from '../types';
import { canRecordTransaction, canValidateTransaction } from '../utils/permissions';
import { downloadCSV, formatSignedPoints } from '../utils/formatters';

interface TransactionsViewProps {
  role: Role;
  transactions: Transaction[];
  onOpenTransactionModal: () => void;
  onOpenValidateModal: (tx: Transaction) => void;
  onShowToast: (msg: string, variant?: 'success' | 'info') => void;
}

export function TransactionsView({
  role,
  transactions,
  onOpenTransactionModal,
  onOpenValidateModal,
  onShowToast,
}: TransactionsViewProps) {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | TransactionType>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | TransactionStatus>('all');

  const canRecord = canRecordTransaction(role);
  const canValidate = canValidateTransaction(role);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...transactions]
      .sort((a, b) => b.timestamp - a.timestamp)
      .filter((tx) => {
        const matchQ =
          !q ||
          tx.studentName.toLowerCase().includes(q) ||
          tx.nis.toLowerCase().includes(q) ||
          tx.category.toLowerCase().includes(q) ||
          tx.recorder.toLowerCase().includes(q);
        const matchT = filterType === 'all' || tx.type === filterType;
        const matchS = filterStatus === 'all' || tx.status === filterStatus;
        return matchQ && matchT && matchS;
      });
  }, [transactions, search, filterType, filterStatus]);

  const pendingCount = transactions.filter((t) => t.status === 'Menunggu Validasi').length;

  const handleExport = () => {
    downloadCSV(
      'amanahpoin-transaksi.csv',
      ['Tanggal', 'NIS', 'Nama', 'Kelas / Asrama', 'Jenis', 'Kategori', 'Poin', 'Pencatat', 'Status', 'Keterangan'],
      filtered.map((t) => [
        t.date,
        t.nis,
        t.studentName,
        t.kelasAsrama,
        t.type,
        t.category,
        t.points,
        t.recorder,
        t.status,
        t.note,
      ])
    );
    onShowToast('Berkas CSV riwayat transaksi berhasil diunduh.', 'success');
  };

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
            Buku Besar Transaksi Poin
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
            {pendingCount > 0
              ? `${pendingCount} transaksi menunggu validasi Kesiswaan.`
              : 'Seluruh transaksi saat ini telah tervalidasi.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Unduh CSV</span>
          </button>
          {canRecord && (
            <button
              type="button"
              onClick={onOpenTransactionModal}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              <span>Catat Transaksi</span>
            </button>
          )}
        </div>
      </section>

      {/* Filters */}
      <section className="glass-card rounded-[22px] p-4 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="txSearch" className="font-label text-label-sm text-light-on-surface-variant">
            Cari Siswa, NIS, atau Kategori
          </label>
          <div className="relative">
            <Search className="w-[18px] h-[18px] text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="txSearch"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Kata kunci pencarian..."
              className="w-full pl-9 pr-3 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-sm focus:border-light-primary focus:outline-none"
            />
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="txFilterType" className="font-label text-label-sm text-light-on-surface-variant">
            Jenis Transaksi
          </label>
          <select
            id="txFilterType"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as 'all' | TransactionType)}
            className="rounded-md px-3 py-2 bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-sm focus:border-light-primary focus:outline-none"
          >
            <option value="all">Semua Jenis</option>
            <option value="reward">Reward (+)</option>
            <option value="punishment">Punishment (-)</option>
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="txFilterStatus" className="font-label text-label-sm text-light-on-surface-variant">
            Status Validasi
          </label>
          <select
            id="txFilterStatus"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as 'all' | TransactionStatus)}
            className="rounded-md px-3 py-2 bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-sm focus:border-light-primary focus:outline-none"
          >
            <option value="all">Semua Status</option>
            <option value="Menunggu Validasi">Menunggu Validasi</option>
            <option value="Tervalidasi">Tervalidasi</option>
          </select>
        </div>
      </section>

      {/* Transactions Table */}
      <div className="w-full overflow-x-auto glass-card rounded-[22px] shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-low border-b border-light-outline-variant/60">
            <tr>
              <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">Tanggal</th>
              <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">NIS</th>
              <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">Nama &amp; Keterangan</th>
              <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">Kategori</th>
              <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider text-right whitespace-nowrap">Poin</th>
              <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">Pencatat</th>
              <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">Status</th>
              <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider text-right whitespace-nowrap">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant/40">
            {filtered.map((tx) => {
              const isPending = tx.status === 'Menunggu Validasi';
              return (
                <tr key={tx.id} className="hover:bg-light-surface-container-low/60 transition-colors duration-150">
                  <td className="px-4 py-3 font-body text-body-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
                    {tx.date}
                  </td>
                  <td className="px-4 py-3 font-mono text-mono-md text-light-on-surface-variant tabular-nums whitespace-nowrap">
                    {tx.nis}
                  </td>
                  <td className="px-4 py-3 max-w-xs">
                    <p className="font-title text-title-md text-light-on-surface">{tx.studentName}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant truncate">{tx.note}</p>
                  </td>
                  <td className="px-4 py-3 font-body text-body-sm text-light-on-surface whitespace-nowrap">
                    {tx.category}
                  </td>
                  <td
                    className={`px-4 py-3 font-mono text-mono-md text-right tabular-nums whitespace-nowrap ${
                      tx.points > 0 ? 'text-light-secondary' : 'text-light-error'
                    }`}
                  >
                    {formatSignedPoints(tx.points)}
                  </td>
                  <td className="px-4 py-3 font-body text-body-sm text-light-on-surface-variant whitespace-nowrap">
                    {tx.recorder}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label text-label-sm ${
                        isPending
                          ? 'bg-warning-container text-on-warning-container'
                          : 'bg-success-container text-on-success-container'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${isPending ? 'bg-warning' : 'bg-success'}`} />
                      <span>{tx.status}</span>
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    {isPending && canValidate ? (
                      <button
                        type="button"
                        onClick={() => onOpenValidateModal(tx)}
                        className="px-3 py-1 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container transition-colors cursor-pointer"
                      >
                        Validasi
                      </button>
                    ) : (
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {isPending ? 'Menunggu' : 'Selesai'}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center font-body text-body-md text-light-on-surface-variant">
                  Tidak ada transaksi yang cocok dengan filter yang dipilih.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
