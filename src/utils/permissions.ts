import type { PageId, Role } from '../types';
import { ROLE_OPTIONS } from '../data/seedData';

export function getRoleInfo(role: Role) {
  return ROLE_OPTIONS.find((r) => r.value === role) ?? ROLE_OPTIONS[3];
}

export function canRecordTransaction(role: Role): boolean {
  return role !== 'pimpinan';
}

export function canValidateTransaction(role: Role): boolean {
  return role === 'admin' || role === 'kesiswaan';
}

export function canAccessPage(role: Role, page: PageId): boolean {
  if (role === 'pimpinan') {
    return page === 'dashboard' || page === 'laporan';
  }
  return true;
}

export function canManageCoaching(role: Role): boolean {
  return role === 'admin' || role === 'kesiswaan' || role === 'musyrif';
}

export function canAddStudent(role: Role): boolean {
  return role === 'admin' || role === 'kesiswaan';
}
