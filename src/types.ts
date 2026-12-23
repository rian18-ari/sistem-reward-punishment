export type Role = 'admin' | 'guru' | 'musyrif' | 'kesiswaan' | 'pimpinan';

export type Jenjang = 'SMA' | 'SMP' | 'Pesantren';

export type PageId =
  | 'dashboard'
  | 'siswa'
  | 'transaksi'
  | 'monitoring'
  | 'pembinaan'
  | 'laporan';

export type TransactionType = 'reward' | 'punishment';

export type TransactionStatus = 'Menunggu Validasi' | 'Tervalidasi';

export type CoachingStatus = 'Dalam Pendampingan' | 'Selesai';

export interface Student {
  id: string;
  nis: string;
  name: string;
  jenjang: Jenjang;
  kelas: string;
  asrama: string;
  baseReward: number;
  basePunishment: number;
  wali: string;
  repeatedViolations: number;
}

export interface TransactionCategory {
  id: string;
  type: TransactionType;
  label: string;
  points: number;
}

export interface Transaction {
  id: string;
  date: string; // e.g., "23 Des 2026"
  timestamp: number;
  nis: string;
  studentName: string;
  kelasAsrama: string;
  jenjang: Jenjang;
  asrama: string;
  type: TransactionType;
  category: string;
  points: number; // positive for reward, negative for punishment
  note: string;
  recorder: string;
  status: TransactionStatus;
}

export interface CoachingCase {
  id: string;
  nis: string;
  studentName: string;
  kelasAsrama: string;
  jenjang: Jenjang;
  mentor: string;
  focus: string;
  lastUpdated: string;
  status: CoachingStatus;
  sessions: number;
  recommendation: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  role: Role;
  action: string;
  target: string;
}

export interface MonthlyChartDatum {
  month: string;
  reward: number;
  punishment: number;
}

export interface TrendChartDatum {
  month: string;
  pesantren: number;
  sekolah: number;
}
