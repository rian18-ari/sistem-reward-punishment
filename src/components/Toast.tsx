import { CheckCircle2, Info } from 'lucide-react';

interface ToastProps {
  message: string | null;
  variant?: 'success' | 'info';
}

export function Toast({ message, variant = 'success' }: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 right-6 z-50 rounded-full bg-light-inverse-surface text-light-inverse-on-surface px-5 py-3 shadow-lg flex items-center gap-2 max-w-md transition-opacity duration-150"
    >
      {variant === 'info' ? (
        <Info className="w-[18px] h-[18px] text-light-inverse-primary shrink-0" aria-hidden="true" />
      ) : (
        <CheckCircle2
          className="w-[18px] h-[18px] text-light-inverse-primary shrink-0"
          aria-hidden="true"
        />
      )}
      <span className="font-label text-label-lg">{message}</span>
    </div>
  );
}
