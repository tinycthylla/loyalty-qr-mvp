import React from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';
import { useLoyalty } from '../../context/LoyaltyContext';

export function Toast() {
  const { toast, dismissToast } = useLoyalty();
  if (!toast) return null;

  const isInfo = toast.tone === 'info';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-sm pointer-events-auto"
    >
      <div className="bg-brand-primary text-white rounded-2xl px-4 py-3 shadow-floating border border-white/10 flex items-center gap-3">
        {isInfo ? (
          <Info className="w-4 h-4 text-brand-accent shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 text-brand-accent shrink-0" />
        )}
        <p className="text-xs sm:text-sm font-medium leading-snug flex-1">{toast.message}</p>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Cerrar notificación"
          className="text-white/60 hover:text-white transition-colors p-0.5"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
