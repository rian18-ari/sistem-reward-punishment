import type { Student, Transaction } from '../types';

export function formatNumberID(num: number): string {
  return new Intl.NumberFormat('id-ID').format(num);
}

export function formatSignedPoints(points: number): string {
  if (points > 0) return `+${points}`;
  return `${points}`;
}

export function formatTodayID(): string {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const now = new Date();
  // Keep consistent date format like "23 Des 2026"
  return `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
}

export function formatDateTimeID(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${formatTodayID()} • ${hh}:${mm}`;
}

export interface StudentPointTotals {
  reward: number;
  punishment: number;
  total: number;
}

export function computeStudentTotals(
  student: Student,
  transactions: Transaction[]
): StudentPointTotals {
  const studentTxs = transactions.filter((t) => t.nis === student.nis);
  const extraReward = studentTxs
    .filter((t) => t.points > 0)
    .reduce((acc, t) => acc + t.points, 0);
  const extraPunishment = studentTxs
    .filter((t) => t.points < 0)
    .reduce((acc, t) => acc + t.points, 0);

  const reward = student.baseReward + extraReward;
  const punishment = student.basePunishment + extraPunishment;
  return {
    reward,
    punishment,
    total: reward + punishment,
  };
}

export function downloadCSV(filename: string, headers: string[], rows: (string | number)[][]) {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
