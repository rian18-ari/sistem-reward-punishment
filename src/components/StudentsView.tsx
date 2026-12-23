import { useMemo, useState, type FormEvent } from 'react';
import { Plus, Search, UserPlus, X } from 'lucide-react';
import type { Jenjang, Role, Student, Transaction } from '../types';
import { canAddStudent, canRecordTransaction } from '../utils/permissions';
import { computeStudentTotals, formatSignedPoints } from '../utils/formatters';

interface StudentsViewProps {
  role: Role;
  students: Student[];
  transactions: Transaction[];
  onAddStudent: (student: Omit<Student, 'id' | 'baseReward' | 'basePunishment' | 'repeatedViolations'>) => void;
  onOpenHistoryModal: (student: Student) => void;
  onQuickRecordTransaction: (nis: string) => void;
}

export function StudentsView({
  role,
  students,
  transactions,
  onAddStudent,
  onOpenHistoryModal,
  onQuickRecordTransaction,
}: StudentsViewProps) {
  const [search, setSearch] = useState('');
  const [filterJenjang, setFilterJenjang] = useState<'all' | Jenjang>('all');
  const [filterAsrama, setFilterAsrama] = useState('all');
  const [showAddForm, setShowAddForm] = useState(false);

  const [nis, setNis] = useState('');
  const [name, setName] = useState('');
  const [jenjang, setJenjang] = useState<Jenjang>('SMA');
  const [kelas, setKelas] = useState('');
  const [asrama, setAsrama] = useState('Al-Farabi');
  const [wali, setWali] = useState('');

  const allowAdd = canAddStudent(role);
  const allowRecord = canRecordTransaction(role);

  const uniqueAsrama = useMemo(
    () => Array.from(new Set(students.map((s) => s.asrama))).sort(),
    [students]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students
      .filter((s) => {
        const matchQ =
          !q || s.name.toLowerCase().includes(q) || s.nis.toLowerCase().includes(q) || s.kelas.toLowerCase().includes(q);
        const matchJ = filterJenjang === 'all' || s.jenjang === filterJenjang;
        const matchA = filterAsrama === 'all' || s.asrama === filterAsrama;
        return matchQ && matchJ && matchA;
      })
      .map((s) => ({ student: s, totals: computeStudentTotals(s, transactions) }));
  }, [students, transactions, search, filterJenjang, filterAsrama]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!nis.trim() || !name.trim() || !kelas.trim() || !wali.trim()) return;
    onAddStudent({
      nis: nis.trim(),
      name: name.trim(),
      jenjang,
      kelas: kelas.trim(),
      asrama,
      wali: wali.trim(),
    });
    setNis('');
    setName('');
    setKelas('');
    setWali('');
    setShowAddForm(false);
  };

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
            Direktori Siswa &amp; Santri
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
            Kelola data induk siswa sekolah, santri mukim, wali kelas/musyrif, dan akumulasi poin aktif.
          </p>
        </div>
        {allowAdd && (
          <button
            type="button"
            onClick={() => setShowAddForm(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
          >
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            <span>Tambah Siswa / Santri</span>
          </button>
        )}
      </section>

      {/* Filter Bar */}
      <section className="glass-card rounded-[22px] p-4 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="siswaSearch" className="font-label text-label-sm text-light-on-surface-variant">
            Cari Nama, NIS, atau Kelas
          </label>
          <div className="relative">
            <Search className="w-[18px] h-[18px] text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="siswaSearch"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Contoh: Ahmad Fauzan..."
              className="w-full pl-9 pr-3 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-sm focus:border-light-primary focus:outline-none"
            />
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="siswaJenjang" className="font-label text-label-sm text-light-on-surface-variant">
            Jenjang
          </label>
          <select
            id="siswaJenjang"
            value={filterJenjang}
            onChange={(e) => setFilterJenjang(e.target.value as 'all' | Jenjang)}
            className="rounded-md px-3 py-2 bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-sm focus:border-light-primary focus:outline-none"
          >
            <option value="all">Semua Jenjang</option>
            <option value="SMA">SMA</option>
            <option value="SMP">SMP</option>
            <option value="Pesantren">Pesantren</option>
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="siswaAsrama" className="font-label text-label-sm text-light-on-surface-variant">
            Asrama
          </label>
          <select
            id="siswaAsrama"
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
      </section>

      {/* Students Table */}
      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Daftar Siswa &amp; Santri Aktif
          </h2>
          <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
            {filtered.length} profil ditampilkan
          </span>
        </div>

        <div className="w-full overflow-x-auto glass-card rounded-[22px] shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant/60">
              <tr>
                <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">NIS</th>
                <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">Nama Siswa / Santri</th>
                <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">Jenjang &amp; Kelas</th>
                <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">Asrama</th>
                <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider whitespace-nowrap">Wali / Musyrif</th>
                <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider text-right whitespace-nowrap">Total Poin</th>
                <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider text-right whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/40">
              {filtered.map(({ student, totals }) => (
                <tr key={student.id} className="hover:bg-light-surface-container-low/60 transition-colors duration-150">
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
                  <td className="px-4 py-3 font-body text-body-sm text-light-on-surface-variant whitespace-nowrap">
                    {student.wali}
                  </td>
                  <td
                    className={`px-4 py-3 font-mono text-mono-md text-right tabular-nums whitespace-nowrap font-medium ${
                      totals.total >= 0 ? 'text-light-secondary' : 'text-light-error'
                    }`}
                  >
                    {formatSignedPoints(totals.total)}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenHistoryModal(student)}
                        className="px-3 py-1 rounded-full border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:border-light-primary transition-colors cursor-pointer"
                      >
                        Riwayat
                      </button>
                      {allowRecord && (
                        <button
                          type="button"
                          onClick={() => onQuickRecordTransaction(student.nis)}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-surface-variant text-light-on-surface font-label text-label-sm hover:opacity-90 transition-opacity cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Poin</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add Student Modal */}
      {showAddForm && (
        <div
          className="fixed inset-0 z-40 bg-light-scrim/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="addStudentTitle"
        >
          <div className="rounded-[22px] glass-card-strong max-w-lg w-full overflow-hidden">
            <header className="flex items-start justify-between gap-4 p-6 border-b border-light-outline-variant/50">
              <div>
                <h2 id="addStudentTitle" className="font-headline text-headline-md text-light-on-surface">
                  Tambah Siswa / Santri
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                  Daftarkan profil baru ke sistem pemantauan AmanahPoin.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                aria-label="Tutup dialog"
                className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </header>
            <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label htmlFor="newNis" className="font-label text-label-sm text-light-on-surface">NIS</label>
                  <input
                    id="newNis"
                    required
                    value={nis}
                    onChange={(e) => setNis(e.target.value)}
                    placeholder="20260501"
                    className="rounded-md px-3 py-2 bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-mono text-mono-md focus:border-light-primary focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="newJenjang" className="font-label text-label-sm text-light-on-surface">Jenjang</label>
                  <select
                    id="newJenjang"
                    value={jenjang}
                    onChange={(e) => setJenjang(e.target.value as Jenjang)}
                    className="rounded-md px-3 py-2 bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none"
                  >
                    <option value="SMA">SMA</option>
                    <option value="SMP">SMP</option>
                    <option value="Pesantren">Pesantren</option>
                  </select>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="newName" className="font-label text-label-sm text-light-on-surface">Nama Lengkap</label>
                <input
                  id="newName"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama lengkap siswa atau santri"
                  className="rounded-md px-3 py-2 bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label htmlFor="newKelas" className="font-label text-label-sm text-light-on-surface">Kelas</label>
                  <input
                    id="newKelas"
                    required
                    value={kelas}
                    onChange={(e) => setKelas(e.target.value)}
                    placeholder="Contoh: X IPA 1"
                    className="rounded-md px-3 py-2 bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="newAsrama" className="font-label text-label-sm text-light-on-surface">Asrama</label>
                  <select
                    id="newAsrama"
                    value={asrama}
                    onChange={(e) => setAsrama(e.target.value)}
                    className="rounded-md px-3 py-2 bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none"
                  >
                    <option value="Al-Farabi">Al-Farabi</option>
                    <option value="Ibnu Sina">Ibnu Sina</option>
                    <option value="Khadijah">Khadijah</option>
                    <option value="Non-Asrama">Non-Asrama</option>
                  </select>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="newWali" className="font-label text-label-sm text-light-on-surface">Wali Kelas / Musyrif</label>
                <input
                  id="newWali"
                  required
                  value={wali}
                  onChange={(e) => setWali(e.target.value)}
                  placeholder="Contoh: Ust. Hasan"
                  className="rounded-md px-3 py-2 bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none"
                />
              </div>
              <footer className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 rounded-full border border-light-outline-variant text-light-on-surface font-label text-label-lg cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer"
                >
                  Simpan Data
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
