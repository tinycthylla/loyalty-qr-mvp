import React, { useMemo, useState } from 'react';
import { Award, Clock, Sparkles } from 'lucide-react';
import { useLoyalty } from '../../context/LoyaltyContext';
import { MobileShell } from '../common/MobileShell';
import { ClientHero } from './ClientHero';
import { ClientQrModal } from './ClientQrModal';
import { RewardsSection } from './RewardsSection';
import { HistoryTab } from './HistoryTab';
import { EarnGuideTab } from './EarnGuideTab';

const CLIENT_TABS = [
  { id: 'rewards', label: 'Premios', icon: Award },
  { id: 'history', label: 'Historial', icon: Clock },
  { id: 'earn', label: '¿Cómo ganar?', icon: Sparkles },
];

export function ClientView() {
  const { activeCustomer, rewards, services, transactions } = useLoyalty();
  const [activeTab, setActiveTab] = useState('rewards');
  const [qrOpen, setQrOpen] = useState(false);

  const customerTransactions = useMemo(() => {
    if (!activeCustomer) return [];
    return transactions.filter((tx) => tx.customer_id === activeCustomer.id);
  }, [transactions, activeCustomer]);

  if (!activeCustomer) return null;

  return (
    <MobileShell>
      <ClientHero
        customer={activeCustomer}
        rewards={rewards}
        onOpenQr={() => setQrOpen(true)}
      />

      {/* Internal Segmented Tabs */}
      <div className="px-5 pt-4">
        <div
          className="grid grid-cols-3 p-1 rounded-2xl bg-brand-surface border border-brand-border shadow-soft"
          role="tablist"
          aria-label="Secciones de la billetera"
        >
          {CLIENT_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-brand-primary text-white shadow-sm'
                    : 'text-brand-muted hover:text-brand-text'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-brand-accent' : ''}`} />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Tab Content */}
      <main className="px-5 py-4 pb-8 flex-1">
        {activeTab === 'rewards' && (
          <RewardsSection
            rewards={rewards}
            balance={activeCustomer.points_balance}
            onOpenQr={() => setQrOpen(true)}
          />
        )}
        {activeTab === 'history' && <HistoryTab transactions={customerTransactions} />}
        {activeTab === 'earn' && <EarnGuideTab services={services} />}
      </main>

      <ClientQrModal isOpen={qrOpen} onClose={() => setQrOpen(false)} customer={activeCustomer} />
    </MobileShell>
  );
}
