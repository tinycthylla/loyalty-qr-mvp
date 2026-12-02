import React, { useMemo, useState } from 'react';
import { ArrowLeft, Gift, Phone, PlusCircle } from 'lucide-react';
import { useLoyalty } from '../../context/LoyaltyContext';
import { BrandLogo } from '../common/BrandLogo';
import { MobileShell } from '../common/MobileShell';
import { QrScannerPanel } from './QrScannerPanel';
import { EarnPointsTab } from './EarnPointsTab';
import { RedeemRewardTab } from './RedeemRewardTab';

export function StaffView() {
  const { tenant, customers } = useLoyalty();
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [operationTab, setOperationTab] = useState('earn'); // 'earn' | 'redeem'

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === selectedCustomerId) || null,
    [customers, selectedCustomerId]
  );

  const handleSelectCustomer = (customerId) => {
    setSelectedCustomerId(customerId);
    setOperationTab('earn');
  };

  return (
    <MobileShell>
      {/* Staff Top Header */}
      <header className="bg-brand-primary text-white px-5 pt-6 pb-5 rounded-b-[24px]">
        <div className="flex items-center justify-between">
          <BrandLogo tone="white" size="sm" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] px-2.5 py-1 rounded-full bg-brand-secondary text-brand-accent">
            Staff / Caja
          </span>
        </div>
        <p className="text-xs text-white/75 mt-2.5">{tenant.copy.staffHeaderSubtitle}</p>
      </header>

      <main className="px-5 py-4 pb-8 flex-1 space-y-4">
        {!selectedCustomer ? (
          <QrScannerPanel onSelectCustomer={handleSelectCustomer} />
        ) : (
          <>
            {/* Identified Customer Banner */}
            <section className="rounded-2xl bg-brand-primary text-white p-4 shadow-soft">
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCustomerId(null)}
                  className="inline-flex items-center gap-1.5 text-[11px] font-medium text-white/75 hover:text-white transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Escanear otro cliente</span>
                </button>
                <span className="text-[11px] font-semibold tracking-wider px-2 py-0.5 rounded-md bg-brand-secondary text-white/95">
                  {selectedCustomer.member_code}
                </span>
              </div>

              <div className="mt-3 flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-lg font-semibold text-white truncate">
                    {selectedCustomer.full_name}
                  </h2>
                  <p className="text-xs text-white/75 flex items-center gap-1.5 mt-0.5">
                    <Phone className="w-3 h-3 text-brand-accent" />
                    {selectedCustomer.phone}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span className="block text-[10px] uppercase tracking-wider text-white/65">
                    Saldo actual
                  </span>
                  <span className="text-2xl font-bold text-brand-accent leading-none">
                    {selectedCustomer.points_balance}{' '}
                    <span className="text-xs font-semibold uppercase">
                      {tenant.points.unitShort}
                    </span>
                  </span>
                </div>
              </div>
            </section>

            {/* Operation Mode Tabs */}
            <div
              className="grid grid-cols-2 p-1 rounded-2xl bg-brand-surface border border-brand-border shadow-soft"
              role="tablist"
              aria-label="Operación de caja"
            >
              <button
                type="button"
                role="tab"
                aria-selected={operationTab === 'earn'}
                onClick={() => setOperationTab('earn')}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  operationTab === 'earn'
                    ? 'bg-brand-primary text-white shadow-sm'
                    : 'text-brand-muted hover:text-brand-text'
                }`}
              >
                <PlusCircle
                  className={`w-4 h-4 ${operationTab === 'earn' ? 'text-brand-accent' : ''}`}
                />
                <span>Sumar puntos</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={operationTab === 'redeem'}
                onClick={() => setOperationTab('redeem')}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  operationTab === 'redeem'
                    ? 'bg-brand-primary text-white shadow-sm'
                    : 'text-brand-muted hover:text-brand-text'
                }`}
              >
                <Gift
                  className={`w-4 h-4 ${operationTab === 'redeem' ? 'text-brand-accent' : ''}`}
                />
                <span>Canjear premio</span>
              </button>
            </div>

            {operationTab === 'earn' ? (
              <EarnPointsTab customer={selectedCustomer} />
            ) : (
              <RedeemRewardTab customer={selectedCustomer} />
            )}
          </>
        )}
      </main>
    </MobileShell>
  );
}
