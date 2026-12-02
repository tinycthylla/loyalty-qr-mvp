import React from 'react';
import { QrCode, Sparkles } from 'lucide-react';
import { useLoyalty } from '../../context/LoyaltyContext';
import { BrandLogo } from '../common/BrandLogo';

export function ClientHero({ customer, rewards, onOpenQr }) {
  const { tenant } = useLoyalty();
  const balance = Number(customer?.points_balance || 0);
  const firstName = customer?.full_name?.split(' ')[0] || 'Cliente';

  const sortedRewards = [...rewards].sort((a, b) => a.points_required - b.points_required);
  const unlockedCount = sortedRewards.filter((r) => balance >= r.points_required).length;
  const nextGoal = sortedRewards.find((r) => r.points_required > balance) || null;
  const progressPercent = nextGoal
    ? Math.min(100, Math.round((balance / nextGoal.points_required) * 100))
    : 100;
  const remaining = nextGoal ? Math.max(0, nextGoal.points_required - balance) : 0;

  return (
    <header className="bg-brand-primary text-white px-6 pt-7 pb-6 rounded-b-[28px] relative overflow-hidden">
      {/* Subtle architectural sheen */}
      <div
        className="pointer-events-none absolute -top-20 -right-16 w-56 h-56 rounded-full opacity-20"
        style={{ background: 'radial-gradient(circle, var(--brand-secondary) 0%, transparent 70%)' }}
      />

      {/* Top Brand Bar */}
      <div className="flex items-start justify-between relative z-10">
        <BrandLogo tone="white" size="md" />
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-secondary/80 border border-white/10">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-accent" />
          <span className="text-[11px] font-medium tracking-wider text-white/95">
            {customer?.member_code}
          </span>
        </div>
      </div>

      {/* Greeting & Balance */}
      <div className="mt-6 relative z-10">
        <p className="text-xs uppercase tracking-[0.18em] text-white/65">
          {tenant.copy.clientGreetingPrefix} {firstName}
        </p>

        <div className="mt-2 flex items-baseline justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-semibold tracking-tight text-brand-accent leading-none">
                {balance.toLocaleString('es-VE')}
              </span>
              <span className="text-sm font-medium uppercase tracking-[0.16em] text-brand-accent/85">
                {tenant.points.unitShort}
              </span>
            </div>
            <p className="text-xs text-white/70 mt-1.5">{tenant.copy.clientBalanceLabel}</p>
          </div>

          {unlockedCount > 0 && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-secondary/90 border border-white/10 text-right">
              <Sparkles className="w-3.5 h-3.5 text-brand-accent shrink-0" />
              <span className="text-[11px] font-medium text-white leading-tight">
                {unlockedCount} {unlockedCount === 1 ? 'premio listo' : 'premios listos'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Progress to Next Achievable Goal */}
      <div className="mt-5 p-3.5 rounded-2xl bg-brand-secondary/60 border border-white/10 relative z-10">
        {nextGoal ? (
          <>
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-white/90 font-medium truncate">
                Próxima meta: <strong className="text-white font-semibold">{nextGoal.name}</strong>
              </span>
              <span className="text-brand-accent font-semibold shrink-0">
                Faltan {remaining} {tenant.points.unitShort}
              </span>
            </div>
            <div className="mt-2.5 h-2 w-full rounded-full bg-black/25 overflow-hidden">
              <div
                className="h-full rounded-full bg-brand-accent transition-all duration-500 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="mt-1.5 flex justify-between text-[11px] text-white/65">
              <span>
                {balance} / {nextGoal.points_required} {tenant.points.unitShort}
              </span>
              <span>{progressPercent}%</span>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-brand-accent shrink-0" />
            <p className="text-xs text-white/90">
              Has desbloqueado todos los premios disponibles del catálogo.
            </p>
          </div>
        )}
      </div>

      {/* Primary CTA: Show QR */}
      <button
        type="button"
        onClick={onOpenQr}
        className="mt-4 w-full py-3.5 px-4 rounded-2xl bg-white text-brand-primary hover:bg-brand-canvas active:scale-[0.99] transition-all font-semibold text-sm flex items-center justify-center gap-2.5 shadow-sm relative z-10"
      >
        <QrCode className="w-4 h-4" />
        <span>{tenant.copy.clientQrButton}</span>
      </button>
    </header>
  );
}
