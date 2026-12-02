import React from 'react';
import { Award, CheckCircle2, Lock, QrCode } from 'lucide-react';
import { useLoyalty } from '../../context/LoyaltyContext';

export function RewardsSection({ rewards, balance, onOpenQr }) {
  const { tenant } = useLoyalty();
  const sortedRewards = [...rewards].sort((a, b) => a.points_required - b.points_required);

  if (!sortedRewards.length) {
    return (
      <div className="bg-brand-surface rounded-2xl border border-brand-border p-6 text-center">
        <p className="text-sm text-brand-muted">Aún no hay premios configurados en el catálogo.</p>
      </div>
    );
  }

  return (
    <section aria-label={tenant.copy.clientRewardsHeading} className="space-y-3">
      <div className="flex items-center justify-between px-0.5">
        <h2 className="text-sm font-semibold tracking-tight text-brand-text">
          {tenant.copy.clientRewardsHeading}
        </h2>
        <span className="text-xs text-brand-muted">
          {sortedRewards.filter((r) => balance >= r.points_required).length} de {sortedRewards.length}{' '}
          disponibles
        </span>
      </div>

      <div className="space-y-3">
        {sortedRewards.map((reward) => {
          const required = Number(reward.points_required || 0);
          const isUnlocked = balance >= required;
          const remaining = Math.max(0, required - balance);
          const percent = Math.min(100, Math.round((balance / required) * 100));

          return (
            <article
              key={reward.id}
              className={`bg-brand-surface rounded-2xl p-4 border transition-all ${
                isUnlocked
                  ? 'border-brand-primary/30 shadow-soft ring-1 ring-brand-primary/5'
                  : 'border-brand-border'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      isUnlocked
                        ? 'bg-brand-primary text-brand-accent'
                        : 'bg-brand-canvas text-brand-secondary border border-brand-border'
                    }`}
                  >
                    {isUnlocked ? <Award className="w-5 h-5" /> : <Lock className="w-4 h-4" />}
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-brand-text leading-snug">
                      {reward.name}
                    </h3>
                    {reward.description && (
                      <p className="text-xs text-brand-muted mt-0.5 line-clamp-2">
                        {reward.description}
                      </p>
                    )}
                  </div>
                </div>

                <span className="text-xs font-semibold text-brand-primary bg-brand-canvas border border-brand-border px-2.5 py-1 rounded-lg shrink-0">
                  {required} {tenant.points.unitShort}
                </span>
              </div>

              {isUnlocked ? (
                <div className="mt-3.5 pt-3 border-t border-brand-border/80 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-primary text-brand-accent text-[11px] font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {tenant.copy.clientUnlockedBadge}
                  </span>

                  <button
                    type="button"
                    onClick={onOpenQr}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:text-brand-secondary transition-colors"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>Canjear en caja</span>
                  </button>
                </div>
              ) : (
                <div className="mt-3.5">
                  <div className="flex items-center justify-between text-[11px] mb-1.5">
                    <span className="font-medium text-brand-secondary">
                      Faltan {remaining} {tenant.points.unitShort}
                    </span>
                    <span className="text-brand-muted">
                      {balance} / {required} {tenant.points.unitShort}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-brand-border/70 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-brand-secondary transition-all duration-500 ease-out"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
