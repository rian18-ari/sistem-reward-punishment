import { useMemo, useState, type FormEvent } from 'react';
import { CheckCircle2, HeartHandshake, PlusCircle, X } from 'lucide-react';
import type { CoachingCase, CoachingStatus, Role, Student } from '../types';
import { canManageCoaching } from '../utils/permissions';

interface PembinaanViewProps {
  role: Role;
  students: Student[];
  cases: CoachingCase[];
  onAddCase: (newCase: Omit<CoachingCase, 'id' | 'lastUpdated' | 'sessions' | 'status'>) => void;
  onCompleteCase: (caseId: string) => void;
  onAddSession: (caseId: string) => void;
}

export function PembinaanView({
  role,
  students,
  cases,
  onAddCase,
  onCompleteCase,
  onAddSession,
}: PembinaanViewProps) {
  const [filterStatus, setFilterStatus] = useState<'all' | CoachingStatus>('all');
  const [showModal, setShowModal] = useState(false);

  const [selectedNis, setSelectedNis] = useState(students[students.length - 1]?.nis ?? '');
  const [mentor, setMentor] = useState('Ust. Hasan');
  const [focus, setFocus] = useState('');
  const [recommendation, setRecommendation] = useState('');

  const allowManage = canManageCoaching(role);

  const activeCount = cases.filter((c) => c.status === 'Dalam Pendampingan').length;
  const doneCount = cases.filter((c) => c.status === 'Selesai').length;

  const filtered = useMemo(() => {
    return cases.filter((c) => filterStatus === 'all' || c.status === filterStatus);
  }, [cases, filterStatus]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const student = students.find((s) => s.nis === selectedNis);
    if (!student || !focus.trim() || !recommendation.trim()) return;
    onAddCase({
      nis: student.nis,
      studentName: student.name,
      kelasAsrama: `${student.kelas} • ${student.asrama}`,
      jenjang: student.jenjang,
      mentor: mentor.trim(),
      focus: focus.trim(),
      recommendation: recommendation.trim(),
    });
    setFocus('');
    setRecommendation('');
    setShowModal(false);
  };

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
            Program Pembinaan Edukatif
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
            Pendampingan terarah bagi siswa dan santri untuk membangun kebiasaan positif dan tanggung jawab.
          </p>
        </div>
        {allowManage && (
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <PlusCircle className="w-4 h-4" aria-hidden="true" />
            <span>Buka Pembinaan Baru</span>
          </button>
        )}
      </section>

      {/* Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <article className="glass-card rounded-[22px] p-5 shadow-sm">
          <p className="font-label text-label-sm text-light-on-surface-variant">Total Kasus Pembinaan</p>
          <p className="font-display text-display-lg-mobile text-light-on-surface tabular-nums mt-1">
            {cases.length}
          </p>
        </article>
        <article className="glass-card rounded-[22px] p-5 shadow-sm">
          <p className="font-label text-label-sm text-light-on-surface-variant">Dalam Pendampingan</p>
          <p className="font-display text-display-lg-mobile text-warning tabular-nums mt-1">
            {activeCount}
          </p>
        </article>
        <article className="glass-card rounded-[22px] p-5 shadow-sm">
          <p className="font-label text-label-sm text-light-on-surface-variant">Selesai &amp; Membaik</p>
          <p className="font-display text-display-lg-mobile text-light-secondary tabular-nums mt-1">
            {doneCount}
          </p>
        </article>
      </section>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(['all', 'Dalam Pendampingan', 'Selesai'] as const).map((st) => {
          const active = filterStatus === st;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`px-3.5 py-1.5 rounded-full font-label text-label-sm transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary'
              }`}
            >
              {st === 'all' ? 'Semua Status' : st}
            </button>
          );
        })}
      </div>

      {/* Coaching Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
        {filtered.map((item) => {
          const isActive = item.status === 'Dalam Pendampingan';
          return (
            <article
              key={item.id}
              className="glass-card rounded-[22px] p-6 shadow-sm flex flex-col justify-between gap-4"
            >
              <div className="flex flex-col gap-2">
                <header className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="font-title text-title-md text-light-on-surface">
                      {item.studentName}
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      NIS {item.nis} • {item.kelasAsrama}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label text-label-sm ${
                      isActive
                        ? 'bg-warning-container text-on-warning-container'
                        : 'bg-success-container text-on-success-container'
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-warning' : 'bg-success'}`} />
                    <span>{item.status}</span>
                  </span>
                </header>

                <div className="rounded-md bg-light-surface-container-low p-3 mt-1">
                  <p className="font-label text-label-sm text-light-on-surface flex items-center gap-1.5">
                    <HeartHandshake className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                    <span>{item.focus}</span>
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                    {item.recommendation}
                  </p>
                </div>
              </div>

              <footer className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant/40">
                <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                  Pendamping: {item.mentor} • {item.sessions} sesi • Update {item.lastUpdated}
                </p>
                {allowManage && isActive && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onAddSession(item.id)}
                      className="px-3 py-1 rounded-full border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:border-light-primary cursor-pointer"
                    >
                      +1 Sesi
                    </button>
                    <button
                      type="button"
                      onClick={() => onCompleteCase(item.id)}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-sm hover:opacity-90 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Tandai Selesai</span>
                    </button>
                  </div>
                )}
              </footer>
            </article>
          );
        })}
      </section>

      {showModal && (
        <div
          className="fixed inset-0 z-40 bg-light-scrim/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="newCoachingTitle"
        >
          <div className="rounded-[22px] glass-card-strong max-w-lg w-full overflow-hidden">
            <header className="flex items-start justify-between gap-4 p-6 border-b border-light-outline-variant/50">
              <div>
                <h2 id="newCoachingTitle" className="font-headline text-headline-md text-light-on-surface">
                  Buka Sesi Pembinaan Baru
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                  Rencanakan pendampingan edukatif bersama guru atau musyrif.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                aria-label="Tutup dialog"
                className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </header>
            <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="pbStudent" className="font-label text-label-sm text-light-on-surface">
                  Pilih Siswa / Santri
                </label>
                <select
                  id="pbStudent"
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
              <div className="flex flex-col gap-1">
                <label htmlFor="pbMentor" className="font-label text-label-sm text-light-on-surface">
                  Pendamping / Musyrif
                </label>
                <input
                  id="pbMentor"
                  required
                  value={mentor}
                  onChange={(e) => setMentor(e.target.value)}
                  className="rounded-md px-3 py-2 bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="pbFocus" className="font-label text-label-sm text-light-on-surface">
                  Fokus Pembinaan
                </label>
                <input
                  id="pbFocus"
                  required
                  value={focus}
                  onChange={(e) => setFocus(e.target.value)}
                  placeholder="Contoh: Disiplin waktu apel & shalat berjamaah"
                  className="rounded-md px-3 py-2 bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="pbRec" className="font-label text-label-sm text-light-on-surface">
                  Rekomendasi Tindak Lanjut
                </label>
                <textarea
                  id="pbRec"
                  required
                  rows={2}
                  value={recommendation}
                  onChange={(e) => setRecommendation(e.target.value)}
                  placeholder="Langkah pendampingan edukatif yang terukur..."
                  className="rounded-md px-3 py-2 bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none"
                />
              </div>
              <footer className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-full border border-light-outline-variant text-light-on-surface font-label text-label-lg cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer"
                >
                  Simpan Pembinaan
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
