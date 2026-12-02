import React from 'react';
import { Award, Coins, TrendingUp, Users } from 'lucide-react';
import { useLoyalty } from '../../context/LoyaltyContext';

export function MetricsOverview() {
  const { tenant, metrics } = useLoyalty();

  const cards = [
    {
      label: 'Total clientes',
      value: metrics.totalCustomers.toLocaleString('es-VE'),
      sub: 'Miembros activos en el club',
      icon: Users,
      featured: false,
    },
    {
      label: 'Puntos emitidos',
      value: `${metrics.totalPointsIssued.toLocaleString('es-VE')} ${tenant.points.unitShort}`,
      sub: 'Histórico acreditado por visitas',
      icon: TrendingUp,
      featured: true,
    },
    {
      label: 'Premios canjeados',
      value: metrics.totalRewardsRedeemed.toLocaleString('es-VE'),
      sub: 'Recompensas entregadas en caja',
      icon: Award,
      featured: false,
    },
    {
      label: 'Puntos en circulación',
      value: `${metrics.totalActivePoints.toLocaleString('es-VE')} ${tenant.points.unitShort}`,
      sub: 'Saldo acumulado por canjear',
      icon: Coins,
      featured: false,
    },
  ];

  return (
    <section aria-label="Métricas principales" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className={`rounded-2xl p-5 border transition-all ${
              card.featured
                ? 'bg-brand-primary text-white border-brand-primary shadow-soft'
                : 'bg-brand-surface text-brand-text border-brand-border shadow-soft'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`text-xs font-medium uppercase tracking-wider ${
                  card.featured ? 'text-white/75' : 'text-brand-muted'
                }`}
              >
                {card.label}
              </span>
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                  card.featured
                    ? 'bg-brand-secondary text-brand-accent'
                    : 'bg-brand-canvas text-brand-primary border border-brand-border'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
            </div>

            <p
              className={`mt-3 text-2xl font-bold tracking-tight ${
                card.featured ? 'text-brand-accent' : 'text-brand-text'
              }`}
            >
              {card.value}
            </p>
            <p className={`mt-1 text-xs ${card.featured ? 'text-white/70' : 'text-brand-muted'}`}>
              {card.sub}
            </p>
          </div>
        );
      })}
    </section>
  );
}
