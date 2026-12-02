import React from 'react';
import { Building2, RotateCcw } from 'lucide-react';
import { useLoyalty } from '../../context/LoyaltyContext';
import { BrandLogo } from '../common/BrandLogo';
import { MetricsOverview } from './MetricsOverview';
import { ServicesCrud } from './ServicesCrud';
import { RewardsCrud } from './RewardsCrud';
import { AuditLogTable } from './AuditLogTable';

export function AdminView() {
  const { tenant, resetDemo } = useLoyalty();

  return (
    <div className="min-h-screen bg-brand-canvas pb-24">
      {/* Full-width Responsive Admin Header */}
      <header className="bg-brand-primary text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <BrandLogo tone="white" size="sm" />
            <div className="h-8 w-px bg-white/15 hidden sm:block" />
            <div>
              <h1 className="text-base font-semibold text-white leading-tight">
                {tenant.copy.adminTitle}
              </h1>
              <p className="text-xs text-white/70 mt-0.5">{tenant.copy.adminSubtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-secondary text-white/95 text-xs font-medium border border-white/10">
              <Building2 className="w-3.5 h-3.5 text-brand-accent" />
              <span>{tenant.slug}</span>
            </span>

            <button
              type="button"
              onClick={resetDemo}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-white text-xs font-medium transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 text-brand-accent" />
              <span>Resetear demo</span>
            </button>
          </div>
        </div>
      </header>

      {/* Responsive Dashboard Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <MetricsOverview />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <ServicesCrud />
          <RewardsCrud />
        </div>

        <AuditLogTable />
      </main>
    </div>
  );
}
