import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { Student, TransactionType } from '../types';
import { TRANSACTION_CATEGORIES } from '../data/seedData';
import { formatSignedPoints } from '../utils/formatters';

interface TransactionModalProps {
  isOpen: boolean;
  students: Student[];
  defaultStudentNis?: string;
  onClose: () => void;
  onSubmit: (payload: {
    student: Student;
    type: TransactionType;
    category: string;
    points: number;
    note: string;
  }) => void;
}

export function TransactionModal({
  isOpen,
  students,
  defaultStudentNis,
  onClose,
  onSubmit,
}: TransactionModalProps) {
  const [selectedNis, setSelectedNis] = useState(defaultStudentNis || students[0]?.nis || '');
  const [type, setType] = useState<TransactionType>('reward');
  const [categoryId, setCategoryId] = useState(TRANSACTION_CATEGORIES[0].id);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSelectedNis(defaultStudentNis || students[0]?.nis || '');
      setType('reward');
      setCategoryId(TRANSACTION_CATEGORIES.find((c) => c.type === 'reward')?.id ?? '');
      setNote('');
    }
  }, [isOpen, defaultStudentNis, students]);

  if (!isOpen) return null;

  const availableCategories = TRANSACTION_CATEGORIES.filter((c) => c.type === type);
  const selectedCategory =
    availableCategories.find((c) => c.id === categoryId) ?? availableCategories[0];

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    const firstCat = TRANSACTION_CATEGORIES.find((c) => c.type === nextType);
    if (firstCat) setCategoryId(firstCat.id);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const student = students.find((s) => s.nis === selectedNis);
    if (!student || !selectedCategory || !note.trim()) return;
    onSubmit({
      student,
      type,
      category: selectedCategory.label,
      points: selectedCategory.points,
      note: note.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-40 bg-light-scrim/40 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="txModalTitle"
    >
      <div className="rounded-[22px] glass-card-strong max-w-lg w-full overflow-hidden">
        <header className="flex items-start justify-between gap-4 p-6 border-b border-light-outline-variant/50">
          <div>
            <h2 id="txModalTitle" className="font-headline text-headline-md text-light-on-surface">
              Catat Transaksi Poin
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
              Jumlah poin dihitung otomatis sesuai kategori yang dipilih.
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

        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="txStudent" className="font-label text-label-sm text-light-on-surface">
              Nama Siswa / Santri
            </label>
            <select
              id="txStudent"
              value={selectedNis}
              onChange={(e) => setSelectedNis(e.target.value)}
              className="rounded-md px-3 py-2 bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none"
            >
              {students.map((s) => (
                <option key={s.id} value={s.nis}>
                  {s.name} ({s.kelas})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label htmlFor="txType" className="font-label text-label-sm text-light-on-surface">
                Jenis Transaksi
              </label>
              <select
                id="txType"
                value={type}
                onChange={(e) => handleTypeChange(e.target.value as TransactionType)}
                className="rounded-md px-3 py-2 bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none"
              >
                <option value="reward">Reward (+ Poin)</option>
                <option value="punishment">Punishment (- Poin)</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="txCategory" className="font-label text-label-sm text-light-on-surface">
                Kategori
              </label>
              <select
                id="txCategory"
                value={selectedCategory?.id ?? ''}
                onChange={(e) => setCategoryId(e.target.value)}
                className="rounded-md px-3 py-2 bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none"
              >
                {availableCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label} ({formatSignedPoints(c.points)})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="txNote" className="font-label text-label-sm text-light-on-surface">
              Keterangan Kejadian
            </label>
            <textarea
              id="txNote"
              rows={2}
              required
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Tuliskan kronologi singkat secara objektif..."
              className="rounded-md px-3 py-2 bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between px-4 py-2.5 rounded-md bg-light-surface-container-low">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Poin Otomatis
            </span>
            <span
              className={`font-mono text-mono-md font-medium tabular-nums ${
                (selectedCategory?.points ?? 0) > 0 ? 'text-light-secondary' : 'text-light-error'
              }`}
            >
              {formatSignedPoints(selectedCategory?.points ?? 0)} poin
            </span>
          </div>

          <footer className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full border border-light-outline-variant text-light-on-surface font-label text-label-lg cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
            >
              Simpan Transaksi
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
