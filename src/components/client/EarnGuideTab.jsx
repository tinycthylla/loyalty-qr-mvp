import React from 'react';
import { Sparkles } from 'lucide-react';
import { useLoyalty } from '../../context/LoyaltyContext';
import { formatCurrency } from '../../utils/formatters';

export function EarnGuideTab({ services }) {
  const { tenant } = useLoyalty();

  return (
    <section aria-label="Cómo ganar puntos" className="space-y-3">
      {/* Rule summary banner */}
      <div className="rounded-2xl bg-brand-primary text-white p-4 flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-brand-secondary flex items-center justify-center shrink-0">
          <Sparkles className="w-4 h-4 text-brand-accent" />
        </div>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-sm font-semibold text-white">¿Cómo ganar puntos?</h2>
            <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-brand-secondary text-brand-accent">
              {tenant.points.ruleBadge}
            </span>
          </div>
          <p className="text-xs text-white/80 mt-1 leading-relaxed">
            {tenant.copy.clientEarnIntro}
          </p>
        </div>
      </div>

      {/* Live Services Catalog */}
      <div className="bg-brand-surface rounded-2xl border border-brand-border overflow-hidden">
        <div className="px-4 py-3 border-b border-brand-border bg-brand-canvas/60 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
            Catálogo de servicios
          </span>
          <span className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
            Puntos
          </span>
        </div>

        <div className="divide-y divide-brand-border/80">
          {services.map((service) => (
            <div key={service.id} className="px-4 py-3.5 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-brand-text">{service.name}</p>
                <p className="text-xs text-brand-muted mt-0.5">
                  Precio ref. {formatCurrency(service.price, tenant.currency.symbol)}
                </p>
              </div>
              <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-brand-canvas border border-brand-border text-xs font-semibold text-brand-primary">
                +{service.points} {tenant.points.unitShort}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
