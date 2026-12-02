import React from 'react';
import { ArrowDownLeft, ArrowUpRight, Clock } from 'lucide-react';
import { useLoyalty } from '../../context/LoyaltyContext';
import { formatShortDate } from '../../utils/formatters';

export function HistoryTab({ transactions }) {
  const { tenant } = useLoyalty();

  if (!transactions.length) {
    return (
      <div className="bg-brand-surface rounded-2xl border border-brand-border p-7 text-center">
        <Clock className="w-7 h-7 text-brand-muted/60 mx-auto mb-2" />
        <p className="text-sm font-medium text-brand-text">Sin movimientos registrados</p>
        <p className="text-xs text-brand-muted mt-1">
          Tus puntos ganados y canjes aparecerán aquí al instante.
        </p>
      </div>
    );
  }

  return (
    <section aria-label="Historial de movimientos" className="space-y-2.5">
      <div className="flex items-center justify-between px-0.5">
        <h2 className="text-sm font-semibold tracking-tight text-brand-text">
          Historial de movimientos
        </h2>
        <span className="text-xs text-brand-muted">{transactions.length} registros</span>
      </div>

      <div className="bg-brand-surface rounded-2xl border border-brand-border divide-y divide-brand-border/80 overflow-hidden">
        {transactions.map((tx) => {
          const isEarn = tx.type === 'earn';
          const deltaLabel = isEarn
            ? `+${tx.points_delta} ${tenant.points.unitShort}`
            : `${tx.points_delta} ${tenant.points.unitShort}`;

          return (
            <div key={tx.id} className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    isEarn
                      ? 'bg-brand-primary/10 text-brand-primary'
                      : 'bg-brand-secondary/15 text-brand-secondary'
                  }`}
                >
                  {isEarn ? (
                    <ArrowUpRight className="w-4 h-4" />
                  ) : (
                    <ArrowDownLeft className="w-4 h-4" />
                  )}
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-medium text-brand-text truncate">{tx.summary}</p>
                  <p className="text-[11px] text-brand-muted mt-0.5">
                    {formatShortDate(tx.created_at)}
                    {tx.stylist_name && tx.stylist_name !== 'No asignado'
                      ? ` · ${tx.stylist_name}`
                      : ''}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <span
                  className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-lg ${
                    isEarn
                      ? 'bg-brand-primary text-brand-accent'
                      : 'bg-brand-canvas text-brand-text border border-brand-border'
                  }`}
                >
                  {deltaLabel}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
