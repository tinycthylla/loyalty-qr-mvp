import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Gift, Lock, User } from 'lucide-react';
import { useLoyalty } from '../../context/LoyaltyContext';

export function RedeemRewardTab({ customer }) {
  const { tenant, rewards, redeemReward } = useLoyalty();
  const [confirmingId, setConfirmingId] = useState(null);
  const [stylistName, setStylistName] = useState('');
  const [lastRedemption, setLastRedemption] = useState(null);

  const sortedRewards = useMemo(
    () => [...rewards].sort((a, b) => a.points_required - b.points_required),
    [rewards]
  );

  const affordableRewards = sortedRewards.filter(
    (r) => customer.points_balance >= r.points_required
  );
  const lockedRewards = sortedRewards.filter(
    (r) => customer.points_balance < r.points_required
  );

  const handleConfirmRedeem = (rewardId) => {
    const res = redeemReward({
      customerId: customer.id,
      rewardId,
      stylistName,
    });
    if (res.ok) {
      setLastRedemption(res.transaction);
      setConfirmingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {lastRedemption && (
        <div className="rounded-2xl bg-brand-primary text-white p-3.5 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-brand-accent shrink-0" />
          <div className="text-xs leading-snug">
            <p className="font-semibold text-white">{lastRedemption.summary}</p>
            <p className="text-white/75 mt-0.5">
              Descontados {Math.abs(lastRedemption.points_delta)} {tenant.points.unitShort} · Nuevo
              saldo: {lastRedemption.balance_after} {tenant.points.unitShort}
            </p>
          </div>
        </div>
      )}

      {/* Optional Stylist for Audit Log */}
      <div className="bg-brand-surface rounded-2xl border border-brand-border p-3.5">
        <label
          htmlFor="redeem-stylist-select"
          className="text-xs font-semibold text-brand-text flex items-center gap-1.5 mb-2"
        >
          <User className="w-3.5 h-3.5 text-brand-secondary" />
          Estilista asignado al premio <span className="font-normal text-brand-muted">(opcional)</span>
        </label>
        <select
          id="redeem-stylist-select"
          value={stylistName}
          onChange={(e) => setStylistName(e.target.value)}
          className="w-full px-3 py-2.5 rounded-xl border border-brand-border bg-brand-canvas text-sm text-brand-text focus:bg-white focus:outline-none focus:border-brand-secondary"
        >
          <option value="">Caja / Sin especificar</option>
          {tenant.stylists.map((stylist) => (
            <option key={stylist.id} value={stylist.name}>
              {stylist.name}
            </option>
          ))}
        </select>
      </div>

      {/* Affordable Rewards */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <h3 className="text-xs font-semibold text-brand-text flex items-center gap-1.5">
            <Gift className="w-3.5 h-3.5 text-brand-secondary" />
            Disponibles para canjear ({affordableRewards.length})
          </h3>
        </div>

        {affordableRewards.length > 0 ? (
          <div className="space-y-2.5">
            {affordableRewards.map((reward) => {
              const isConfirming = confirmingId === reward.id;
              return (
                <div
                  key={reward.id}
                  className="bg-brand-surface rounded-2xl border border-brand-primary/25 p-4 shadow-soft"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-brand-primary text-brand-accent flex items-center justify-center shrink-0">
                        <Award className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-brand-text">{reward.name}</p>
                        <p className="text-xs text-brand-muted mt-0.5">
                          Costo: {reward.points_required} {tenant.points.unitShort} · Quedarán{' '}
                          {customer.points_balance - reward.points_required}{' '}
                          {tenant.points.unitShort}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3.5">
                    {isConfirming ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleConfirmRedeem(reward.id)}
                          className="flex-1 py-2.5 px-3 rounded-xl bg-brand-primary text-white hover:bg-brand-secondary text-xs font-semibold transition-colors"
                        >
                          Confirmar canje (-{reward.points_required} {tenant.points.unitShort})
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmingId(null)}
                          className="px-3 py-2.5 rounded-xl border border-brand-border text-xs font-medium text-brand-muted hover:text-brand-text transition-colors"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setLastRedemption(null);
                          setConfirmingId(reward.id);
                        }}
                        className="w-full py-2.5 px-4 rounded-xl bg-brand-primary text-white hover:bg-brand-secondary text-xs font-semibold transition-colors"
                      >
                        Canjear premio ({reward.points_required} {tenant.points.unitShort})
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-brand-surface rounded-2xl border border-brand-border p-5 text-center">
            <Lock className="w-6 h-6 text-brand-muted/60 mx-auto mb-2" />
            <p className="text-sm font-medium text-brand-text">Sin premios disponibles aún</p>
            <p className="text-xs text-brand-muted mt-1">
              El cliente necesita acumular más puntos para desbloquear su primera recompensa.
            </p>
          </div>
        )}
      </div>

      {/* Locked Rewards Reference */}
      {lockedRewards.length > 0 && (
        <div className="space-y-2 pt-1">
          <p className="text-[11px] uppercase tracking-wider text-brand-muted font-semibold px-0.5">
            Próximos premios (saldo insuficiente)
          </p>
          <div className="bg-brand-surface rounded-2xl border border-brand-border divide-y divide-brand-border/80 overflow-hidden opacity-80">
            {lockedRewards.map((reward) => {
              const missing = reward.points_required - customer.points_balance;
              return (
                <div
                  key={reward.id}
                  className="px-4 py-3 flex items-center justify-between gap-2 text-xs"
                >
                  <span className="font-medium text-brand-text">{reward.name}</span>
                  <span className="text-brand-muted shrink-0">
                    Faltan {missing} {tenant.points.unitShort}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
