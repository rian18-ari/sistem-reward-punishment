import type { Transaction } from '../types';
import { formatSignedPoints } from '../utils/formatters';

interface ValidateModalProps {
  transaction: Transaction | null;
  onClose: () => void;
  onConfirm: (tx: Transaction) => void;
}

export function ValidateModal({ transaction, onClose, onConfirm }: ValidateModalProps) {
  if (!transaction) return null;

  return (
    <div
      className="fixed inset-0 z-40 bg-light-scrim/40 flex items-center justify-center p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="valModalTitle"
    >
      <div className="rounded-[22px] glass-card-strong max-w-md w-full overflow-hidden">
        <header className="p-6 border-b border-light-outline-variant/50">
          <h2 id="valModalTitle" className="font-headline text-headline-md text-light-on-surface">
            Konfirmasi Validasi Kesiswaan
          </h2>
        </header>
        <div className="p-6 flex flex-col gap-2">
          <p className="font-body text-body-md text-light-on-surface-variant">
            Validasi catatan{' '}
            <span className="font-medium text-light-on-surface">&ldquo;{transaction.category}&rdquo;</span>{' '}
            ({formatSignedPoints(transaction.points)} poin) untuk{' '}
            <span className="font-medium text-light-on-surface">{transaction.studentName}</span>?
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Riwayat transaksi bersifat permanen dan tercatat dalam log audit sistem.
          </p>
        </div>
        <footer className="flex items-center justify-end gap-2 px-6 py-4 bg-light-surface-container-low border-t border-light-outline-variant/50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full border border-light-outline-variant text-light-on-surface font-label text-label-lg cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm(transaction);
              onClose();
            }}
            className="px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
          >
            Validasi Sekarang
          </button>
        </footer>
      </div>
    </div>
  );
}
