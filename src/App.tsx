import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  AuditLog,
  CoachingCase,
  PageId,
  Role,
  Student,
  Transaction,
  TransactionType,
} from './types';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_COACHING_CASES,
  INITIAL_STUDENTS,
  INITIAL_TRANSACTIONS,
} from './data/seedData';
import { canAccessPage, getRoleInfo } from './utils/permissions';
import { formatDateTimeID, formatSignedPoints, formatTodayID } from './utils/formatters';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { LoginView } from './components/LoginView';
import { DashboardView } from './components/DashboardView';
import { MonitoringView } from './components/MonitoringView';
import { StudentsView } from './components/StudentsView';
import { TransactionsView } from './components/TransactionsView';
import { PembinaanView } from './components/PembinaanView';
import { LaporanView } from './components/LaporanView';
import { TransactionModal } from './components/TransactionModal';
import { ValidateModal } from './components/ValidateModal';
import { HistoryModal } from './components/HistoryModal';
import { Toast } from './components/Toast';

const STORAGE_KEY = 'amanahpoin_state_v1';

interface PersistedState {
  isAuthenticated: boolean;
  role: Role;
  students: Student[];
  transactions: Transaction[];
  coachingCases: CoachingCase[];
  auditLogs: AuditLog[];
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed && Array.isArray(parsed.students) && Array.isArray(parsed.transactions)) {
        return {
          isAuthenticated: parsed.isAuthenticated ?? true,
          role: parsed.role ?? 'kesiswaan',
          students: parsed.students,
          transactions: parsed.transactions,
          coachingCases: Array.isArray(parsed.coachingCases)
            ? parsed.coachingCases
            : INITIAL_COACHING_CASES,
          auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : INITIAL_AUDIT_LOGS,
        };
      }
    }
  } catch {
    // Fallback to seed state if storage is unavailable
  }

  return {
    isAuthenticated: true,
    role: 'kesiswaan',
    students: INITIAL_STUDENTS,
    transactions: INITIAL_TRANSACTIONS,
    coachingCases: INITIAL_COACHING_CASES,
    auditLogs: INITIAL_AUDIT_LOGS,
  };
}

export function App() {
  const initial = loadInitialState();

  const [isAuthenticated, setIsAuthenticated] = useState(initial.isAuthenticated);
  const [role, setRole] = useState<Role>(initial.role);
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [students, setStudents] = useState<Student[]>(initial.students);
  const [transactions, setTransactions] = useState<Transaction[]>(initial.transactions);
  const [coachingCases, setCoachingCases] = useState<CoachingCase[]>(initial.coachingCases);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(initial.auditLogs);

  // Modal states
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [txDefaultNis, setTxDefaultNis] = useState<string | undefined>(undefined);
  const [validateTarget, setValidateTarget] = useState<Transaction | null>(null);
  const [historyStudent, setHistoryStudent] = useState<Student | null>(null);

  // Toast state
  const [toast, setToast] = useState<{ message: string; variant: 'success' | 'info' } | null>(null);
  const toastTimer = useRef<number | null>(null);

  const showToast = useCallback((message: string, variant: 'success' | 'info' = 'success') => {
    setToast({ message, variant });
    if (toastTimer.current) {
      window.clearTimeout(toastTimer.current);
    }
    toastTimer.current = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  const pendingTransactions = useMemo(
    () => transactions.filter((t) => t.status === 'Menunggu Validasi'),
    [transactions]
  );

  // Persist to localStorage
  useEffect(() => {
    try {
      const payload: PersistedState = {
        isAuthenticated,
        role,
        students,
        transactions,
        coachingCases,
        auditLogs,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [isAuthenticated, role, students, transactions, coachingCases, auditLogs]);

  const handleRoleChange = (nextRole: Role) => {
    setRole(nextRole);
    if (!canAccessPage(nextRole, activePage)) {
      setActivePage('dashboard');
    }
    showToast(`Tampilan disesuaikan untuk peran ${nextRole.toUpperCase()}`, 'info');
  };

  const handleLogin = (selectedRole: Role, identity: string) => {
    setRole(selectedRole);
    setIsAuthenticated(true);
    setActivePage('dashboard');
    showToast(`Selamat datang, ${identity}`, 'success');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setMobileMenuOpen(false);
    setToast(null);
  };

  const handleOpenTransactionModal = (nis?: string) => {
    setTxDefaultNis(nis);
    setTxModalOpen(true);
  };

  const handleGlobalSearch = (query: string) => {
    const q = query.toLowerCase();
    const match = students.find(
      (s) => s.name.toLowerCase().includes(q) || s.nis.toLowerCase().includes(q)
    );
    if (match) {
      setHistoryStudent(match);
    } else {
      showToast(`Tidak ditemukan siswa/santri untuk "${query}"`, 'info');
    }
  };

  const handleCreateTransaction = (payload: {
    student: Student;
    type: TransactionType;
    category: string;
    points: number;
    note: string;
  }) => {
    const roleInfo = getRoleInfo(role);
    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      date: formatTodayID(),
      timestamp: Date.now(),
      nis: payload.student.nis,
      studentName: payload.student.name,
      kelasAsrama: `${payload.student.kelas} • ${payload.student.asrama}`,
      jenjang: payload.student.jenjang,
      asrama: payload.student.asrama,
      type: payload.type,
      category: payload.category,
      points: payload.points,
      note: payload.note,
      recorder: roleInfo.actorName,
      status: 'Menunggu Validasi',
    };

    setTransactions((prev) => [newTx, ...prev]);

    if (payload.points < 0) {
      setStudents((prev) =>
        prev.map((s) =>
          s.nis === payload.student.nis
            ? { ...s, repeatedViolations: s.repeatedViolations + 1 }
            : s
        )
      );
    }

    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      timestamp: formatDateTimeID(),
      actor: roleInfo.actorName,
      role,
      action: `Mencatat ${payload.type} ${formatSignedPoints(payload.points)} (${payload.category})`,
      target: `${payload.student.name} (${payload.student.nis})`,
    };
    setAuditLogs((prev) => [newLog, ...prev]);

    showToast('Transaksi berhasil disimpan dan poin diperbarui.', 'success');
  };

  const handleConfirmValidation = (tx: Transaction) => {
    const roleInfo = getRoleInfo(role);
    setTransactions((prev) =>
      prev.map((item) => (item.id === tx.id ? { ...item, status: 'Tervalidasi' } : item))
    );
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      timestamp: formatDateTimeID(),
      actor: roleInfo.actorName,
      role,
      action: `Memvalidasi ${tx.type} ${formatSignedPoints(tx.points)} (${tx.category})`,
      target: `${tx.studentName} (${tx.nis})`,
    };
    setAuditLogs((prev) => [newLog, ...prev]);
    showToast('Validasi Kesiswaan berhasil dicatat ke log audit.', 'success');
  };

  const handleAddStudent = (
    studentData: Omit<Student, 'id' | 'baseReward' | 'basePunishment' | 'repeatedViolations'>
  ) => {
    const newStudent: Student = {
      ...studentData,
      id: `custom-${Date.now()}`,
      baseReward: 0,
      basePunishment: 0,
      repeatedViolations: 0,
    };
    setStudents((prev) => [newStudent, ...prev]);
    const roleInfo = getRoleInfo(role);
    setAuditLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        timestamp: formatDateTimeID(),
        actor: roleInfo.actorName,
        role,
        action: `Menambahkan profil siswa/santri baru (${studentData.kelas})`,
        target: `${studentData.name} (${studentData.nis})`,
      },
      ...prev,
    ]);
    showToast(`Data ${studentData.name} berhasil ditambahkan.`, 'success');
  };

  const handleAddCoachingCase = (
    newCaseData: Omit<CoachingCase, 'id' | 'lastUpdated' | 'sessions' | 'status'>
  ) => {
    const newCase: CoachingCase = {
      ...newCaseData,
      id: `pb-${Date.now()}`,
      lastUpdated: formatTodayID(),
      sessions: 1,
      status: 'Dalam Pendampingan',
    };
    setCoachingCases((prev) => [newCase, ...prev]);
    const roleInfo = getRoleInfo(role);
    setAuditLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        timestamp: formatDateTimeID(),
        actor: roleInfo.actorName,
        role,
        action: `Membuka program pembinaan: ${newCaseData.focus}`,
        target: `${newCaseData.studentName} (${newCaseData.nis})`,
      },
      ...prev,
    ]);
    showToast('Sesi pembinaan edukatif baru berhasil dibuka.', 'success');
  };

  const handleCompleteCoaching = (caseId: string) => {
    setCoachingCases((prev) =>
      prev.map((c) =>
        c.id === caseId ? { ...c, status: 'Selesai', lastUpdated: formatTodayID() } : c
      )
    );
    showToast('Kasus pembinaan ditandai selesai.', 'success');
  };

  const handleAddCoachingSession = (caseId: string) => {
    setCoachingCases((prev) =>
      prev.map((c) =>
        c.id === caseId ? { ...c, sessions: c.sessions + 1, lastUpdated: formatTodayID() } : c
      )
    );
    showToast('Log sesi pendampingan ditambahkan.', 'info');
  };

  if (!isAuthenticated) {
    return (
      <>
        <LoginView initialRole={role} onLogin={handleLogin} />
        <Toast message={toast?.message ?? null} variant={toast?.variant} />
      </>
    );
  }

  return (
    <div className="min-h-screen w-full p-2 sm:p-4 lg:p-6 flex items-stretch justify-center">
      <div className="w-full max-w-[1440px] glass-shell rounded-[24px] lg:rounded-[30px] overflow-hidden flex min-h-[calc(100vh-2rem)] lg:min-h-[calc(100vh-3rem)]">
        <Sidebar
          activePage={activePage}
          onNavigate={setActivePage}
          role={role}
          onLogout={handleLogout}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="flex-1 min-w-0 flex flex-col">
          <TopBar
            activePage={activePage}
            role={role}
            onRoleChange={handleRoleChange}
            pendingTransactions={pendingTransactions}
            onOpenValidateModal={(tx) => setValidateTarget(tx)}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onSearchSubmit={handleGlobalSearch}
            onLogout={handleLogout}
          />

          <main className="flex-1 px-5 sm:px-7 pb-8 pt-2 min-w-0">
            {activePage === 'dashboard' && (
              <DashboardView
                role={role}
                students={students}
                transactions={transactions}
                onOpenValidateModal={(tx) => setValidateTarget(tx)}
                onOpenHistoryModal={(student) => setHistoryStudent(student)}
                onOpenTransactionModal={() => handleOpenTransactionModal()}
                onNavigate={setActivePage}
              />
            )}

            {activePage === 'monitoring' && (
              <MonitoringView
                students={students}
                transactions={transactions}
                onOpenHistoryModal={(student) => setHistoryStudent(student)}
                onShowToast={showToast}
              />
            )}

            {activePage === 'siswa' && (
              <StudentsView
                role={role}
                students={students}
                transactions={transactions}
                onAddStudent={handleAddStudent}
                onOpenHistoryModal={(student) => setHistoryStudent(student)}
                onQuickRecordTransaction={(nis) => handleOpenTransactionModal(nis)}
              />
            )}

            {activePage === 'transaksi' && (
              <TransactionsView
                role={role}
                transactions={transactions}
                onOpenTransactionModal={() => handleOpenTransactionModal()}
                onOpenValidateModal={(tx) => setValidateTarget(tx)}
                onShowToast={showToast}
              />
            )}

            {activePage === 'pembinaan' && (
              <PembinaanView
                role={role}
                students={students}
                cases={coachingCases}
                onAddCase={handleAddCoachingCase}
                onCompleteCase={handleCompleteCoaching}
                onAddSession={handleAddCoachingSession}
              />
            )}

            {activePage === 'laporan' && (
              <LaporanView
                students={students}
                transactions={transactions}
                auditLogs={auditLogs}
                onShowToast={showToast}
              />
            )}
          </main>
        </div>
      </div>

      <TransactionModal
        isOpen={txModalOpen}
        students={students}
        defaultStudentNis={txDefaultNis}
        onClose={() => setTxModalOpen(false)}
        onSubmit={handleCreateTransaction}
      />

      <ValidateModal
        transaction={validateTarget}
        onClose={() => setValidateTarget(null)}
        onConfirm={handleConfirmValidation}
      />

      <HistoryModal
        student={historyStudent}
        transactions={transactions}
        role={role}
        onClose={() => setHistoryStudent(null)}
        onQuickRecord={(nis) => handleOpenTransactionModal(nis)}
      />

      <Toast message={toast?.message ?? null} variant={toast?.variant} />
    </div>
  );
}

export default App;
