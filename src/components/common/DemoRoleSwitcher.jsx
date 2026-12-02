import React, { useEffect, useState } from 'react';
import { LayoutDashboard, QrCode, RotateCcw, Wallet } from 'lucide-react';
import { useLoyalty } from '../../context/LoyaltyContext';

const ROLES = [
  { id: 'client', label: 'Cliente', icon: Wallet },
  { id: 'staff', label: 'Staff', icon: QrCode },
  { id: 'admin', label: 'Admin', icon: LayoutDashboard },
];

/**
 * Discreet floating role switcher + demo reset control for live presentations.
 */
export function DemoRoleSwitcher() {
  const { activeRole, setActiveRole, resetDemo } = useLoyalty();
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!confirmReset) return undefined;
    const timer = window.setTimeout(() => setConfirmReset(false), 3500);
    return () => window.clearTimeout(timer);
  }, [confirmReset]);

  const handleResetClick = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    resetDemo();
    setConfirmReset(false);
  };

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-1.5rem)]">
      <div className="bg-brand-primary/95 backdrop-blur-md text-white rounded-full p-1.5 shadow-floating border border-white/10 flex items-center gap-1">
        <span className="hidden sm:inline-block text-[10px] uppercase tracking-[0.18em] text-white/55 pl-3 pr-1.5 select-none">
          Demo
        </span>

        <div className="flex items-center gap-0.5" role="tablist" aria-label="Selector de rol">
          {ROLES.map((role) => {
            const Icon = role.icon;
            const isActive = activeRole === role.id;
            return (
              <button
                key={role.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveRole(role.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-brand-secondary text-brand-accent shadow-sm'
                    : 'text-white/75 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{role.label}</span>
              </button>
            );
          })}
        </div>

        <div className="h-4 w-px bg-white/15 mx-1" aria-hidden="true" />

        <button
          type="button"
          onClick={handleResetClick}
          title="Restaurar datos iniciales de la demo"
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-medium transition-all whitespace-nowrap ${
            confirmReset
              ? 'bg-brand-accent text-brand-primary font-semibold'
              : 'text-white/70 hover:text-white hover:bg-white/10'
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden xs:inline sm:inline">
            {confirmReset ? '¿Confirmar?' : 'Resetear demo'}
          </span>
        </button>
      </div>
    </div>
  );
}
