import { PlusCircle, X } from 'lucide-react';
import type { Role, Student, Transaction } from '../types';
import { canRecordTransaction } from '../utils/permissions';
import { computeStudentTotals, formatSignedPoints } from '../utils/formatters';

interface HistoryModalProps {
  student: Student | null;
  transactions: Transaction[];
  role: Role;
  onClose: () => void;
  onQuickRecord: (nis: string) => void;
}

export function HistoryModal({
  student,
  transactions,
  role,
  onClose,
  onQuickRecord,
}: HistoryModalProps) {
  if (!student) return null;

  const totals = computeStudentTotals(student, transactions);
  const studentTxs = transactions
    .filter((t) => t.nis === student.nis)
    .sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div
      className="fixed inset-0 z-40 bg-light-scrim/40 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="histTitle"
    >
      <div className="rounded-[22px] glass-card-strong max-w-xl w-full overflow-hidden">
        <header className="flex items-start justify-between gap-4 p-6 border-b border-light-outline-variant/50">
          <div>
            <h2 id="histTitle" className="font-headline text-headline-md text-light-on-surface">
              Riwayat Poin — {student.name}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5 tabular-nums">
              NIS {student.nis} • {student.kelas} • {student.asrama}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Summary Strip */}
        <div className="grid grid-cols-3 gap-2 px-6 pt-4">
          <div className="rounded-md bg-success-container/60 px-3 py-2 text-center">
            <p className="font-label text-label-sm text-on-success-container">Reward</p>
            <p className="font-mono text-mono-md text-on-success-container font-medium tabular-nums">
              +{totals.reward}
            </p>
          </div>
          <div className="rounded-md bg-light-error-container/60 px-3 py-2 text-center">
            <p className="font-label text-label-sm text-light-on-error-container">Punishment</p>
            <p className="font-mono text-mono-md text-light-on-error-container font-medium tabular-nums">
              {totals.punishment}
            </p>
          </div>
          <div className="rounded-md bg-light-surface-container-low px-3 py-2 text-center">
            <p className="font-label text-label-sm text-light-on-surface-variant">Total Bersih</p>
            <p
              className={`font-mono text-mono-md font-medium tabular-nums ${
                totals.total >= 0 ? 'text-light-secondary' : 'text-light-error'
              }`}
            >
              {formatSignedPoints(totals.total)}
            </p>
          </div>
        </div>

        <div className="p-6 flex flex-col gap-2 max-h-[360px] overflow-y-auto">
          {studentTxs.map((tx) => (
            <div
              key={tx.id}
              className="flex items-start justify-between gap-3 p-4 rounded-md bg-light-surface-container-low"
            >
              <div className="min-w-0">
                <p className="font-title text-title-md text-light-on-surface">{tx.category}</p>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                  {tx.note}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1 tabular-nums">
                  {tx.date} • Dicatat oleh {tx.recorder} • {tx.status}
                </p>
              </div>
              <span
                className={`font-mono text-mono-md tabular-nums shrink-0 font-medium ${
                  tx.points > 0 ? 'text-light-secondary' : 'text-light-error'
                }`}
              >
                {formatSignedPoints(tx.points)}
              </span>
            </div>
          ))}
          {studentTxs.length === 0 && (
            <div className="p-6 rounded-md bg-light-surface-container-low text-center">
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Akumulasi dasar semester berjalan tercatat sebesar {formatSignedPoints(totals.total)} poin. Belum ada transaksi harian baru pada log ini.
              </p>
            </div>
          )}
        </div>

        <footer className="flex items-center justify-between gap-2 px-6 py-4 bg-light-surface-container-low border-t border-light-outline-variant/50">
          {canRecordTransaction(role) ? (
            <button
              type="button"
              onClick={() => {
                const nis = student.nis;
                onClose();
                onQuickRecord(nis);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-sm hover:border-light-primary cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              <span>Catat Poin Baru</span>
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </footer>
      </div>
    </div>
  );
}
