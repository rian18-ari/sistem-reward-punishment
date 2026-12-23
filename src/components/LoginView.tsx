import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Shield,
  ShieldCheck,
  User,
} from 'lucide-react';
import type { Role } from '../types';
import { ROLE_OPTIONS } from '../data/seedData';

interface LoginViewProps {
  initialRole: Role;
  onLogin: (role: Role, identity: string) => void;
}

export function LoginView({ initialRole, onLogin }: LoginViewProps) {
  const defaultRoleOption = ROLE_OPTIONS.find((r) => r.value === initialRole) ?? ROLE_OPTIONS[3];
  const [selectedRole, setSelectedRole] = useState<Role>(defaultRoleOption.value);
  const [identity, setIdentity] = useState(defaultRoleOption.email);
  const [password, setPassword] = useState('••••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [showForgotHelp, setShowForgotHelp] = useState(false);

  const handleSelectRole = (role: Role, email: string) => {
    setSelectedRole(role);
    setIdentity(email);
    setFeedback(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!identity.trim() || !password.trim()) return;
    setFeedback(`Masuk sebagai ${identity.trim()} berhasil. Mengalihkan ke Dashboard...`);
    window.setTimeout(() => {
      onLogin(selectedRole, identity.trim());
    }, 550);
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-[440px] flex flex-col gap-6">
        {/* Brand Header */}
        <header className="flex flex-col items-center text-center gap-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-[16px] teal-active-pill">
            <ShieldCheck className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-light-on-surface text-balance">
              AmanahPoin
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              Sistem Reward &amp; Punishment Siswa dan Santri
            </p>
          </div>
        </header>

        {/* Auth Card */}
        <section className="rounded-[24px] glass-card-strong p-6 sm:p-8 flex flex-col gap-6">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Masuk ke Akun Internal
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
              Gunakan username atau email sekolah/pesantren yang terdaftar.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="identityInput" className="font-label text-label-lg text-light-on-surface">
                Username atau Email
              </label>
              <div className="relative">
                <User
                  className="w-[18px] h-[18px] text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="identityInput"
                  type="text"
                  required
                  value={identity}
                  onChange={(e) => setIdentity(e.target.value)}
                  placeholder="nama@sekolah.sch.id"
                  className="w-full pl-10 pr-4 py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="passwordInput" className="font-label text-label-lg text-light-on-surface">
                  Kata Sandi
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgotHelp((prev) => !prev)}
                  className="font-label text-label-sm text-light-primary hover:underline cursor-pointer"
                >
                  Lupa kata sandi?
                </button>
              </div>
              <div className="relative">
                <Lock
                  className="w-[18px] h-[18px] text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="passwordInput"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="w-full pl-10 pr-11 py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
                <button
                  type="button"
                  aria-label="Tampilkan atau sembunyikan kata sandi"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 inline-flex items-center justify-center rounded-full text-light-on-surface-variant hover:bg-light-surface-container-high cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
                </button>
              </div>
              {showForgotHelp && (
                <p className="font-body text-body-sm text-light-on-surface-variant bg-light-surface-container-low rounded-md px-3 py-2 mt-1">
                  Silakan hubungi Administrator Tata Usaha atau gunakan tombol Simulasi Peran Akun di bawah untuk masuk.
                </p>
              )}
            </div>

            {/* Quick Demo Role Picker */}
            <div className="flex flex-col gap-2 pt-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Simulasi Peran Akun (Demo RBAC):
              </span>
              <div className="flex flex-wrap gap-1.5">
                {ROLE_OPTIONS.map((opt) => {
                  const isActive = selectedRole === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleSelectRole(opt.value, opt.email)}
                      className={`px-3 py-1 rounded-full border font-label text-label-sm transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'border-light-primary bg-light-surface-variant text-light-on-surface'
                          : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant hover:border-light-primary'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="mt-2 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-150 cursor-pointer"
            >
              <LogIn className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Masuk ke Sistem</span>
            </button>
          </form>

          {feedback && (
            <div className="rounded-md bg-success-container text-on-success-container px-4 py-2.5 flex items-center gap-2">
              <CheckCircle2 className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              <span className="font-body text-body-sm">{feedback}</span>
            </div>
          )}
        </section>

        {/* Security Footer */}
        <footer className="text-center flex flex-col gap-1">
          <p className="font-label text-label-sm text-light-on-surface-variant flex items-center justify-center gap-1.5">
            <Shield className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Autentikasi Internal Terenkripsi • Hak Akses Berbasis Peran</span>
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Sekolah &amp; Pesantren Terpadu AmanahPoin
          </p>
        </footer>
      </div>
    </main>
  );
}
