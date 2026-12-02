import React, { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Search, ShieldCheck } from 'lucide-react';
import { useLoyalty } from '../../context/LoyaltyContext';
import { formatDateTime } from '../../utils/formatters';

export function AuditLogTable() {
  const { tenant, transactions } = useLoyalty();
  const [filterType, setFilterType] = useState('all'); // 'all' | 'earn' | 'redeem'
  const [search, setSearch] = useState('');

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (filterType !== 'all' && tx.type !== filterType) return false;
      if (!q) return true;
      return (
        tx.customer_name.toLowerCase().includes(q) ||
        tx.customer_code.toLowerCase().includes(q) ||
        tx.summary.toLowerCase().includes(q) ||
        String(tx.stylist_name || '').toLowerCase().includes(q) ||
        String(tx.staff_name || '').toLowerCase().includes(q)
      );
    });
  }, [transactions, filterType, search]);

  return (
    <section className="bg-brand-surface rounded-2xl border border-brand-border shadow-soft overflow-hidden">
      <div className="px-5 py-4 border-b border-brand-border flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-brand-primary text-brand-accent flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-brand-text">Audit Log (Control Antifraude)</h2>
            <p className="text-xs text-brand-muted">
              Registro inmutable de cada acreditación y canje con responsable trazable
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Action type filter pills */}
          <div className="inline-flex rounded-xl bg-brand-canvas border border-brand-border p-0.5">
            {[
              { id: 'all', label: 'Todos' },
              { id: 'earn', label: 'Sumas' },
              { id: 'redeem', label: 'Canjes' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilterType(opt.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                  filterType === opt.id
                    ? 'bg-brand-primary text-white'
                    : 'text-brand-muted hover:text-brand-text'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Search input */}
          <div className="relative flex-1 sm:flex-initial">
            <Search className="w-3.5 h-3.5 text-brand-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar cliente, servicio o estilista..."
              className="w-full sm:w-64 pl-8 pr-3 py-1.5 text-xs rounded-xl border border-brand-border bg-brand-canvas focus:bg-white focus:outline-none focus:border-brand-secondary"
            />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-brand-canvas/80 border-b border-brand-border text-[11px] uppercase tracking-wider text-brand-muted">
              <th className="py-3 px-5 font-semibold">Fecha / Hora</th>
              <th className="py-3 px-4 font-semibold">Cliente</th>
              <th className="py-3 px-4 font-semibold">Acción</th>
              <th className="py-3 px-4 font-semibold">Servicio / Premio</th>
              <th className="py-3 px-4 font-semibold text-right">Puntos</th>
              <th className="py-3 px-5 font-semibold">Estilista / Caja</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-border/80 text-sm">
            {filteredLogs.map((tx) => {
              const isEarn = tx.type === 'earn';
              return (
                <tr key={tx.id} className="hover:bg-brand-canvas/50 transition-colors">
                  <td className="py-3.5 px-5 text-xs text-brand-muted whitespace-nowrap">
                    {formatDateTime(tx.created_at)}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <p className="text-sm font-medium text-brand-text">{tx.customer_name}</p>
                    <p className="text-[11px] text-brand-muted">{tx.customer_code}</p>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                        isEarn
                          ? 'bg-brand-primary/10 text-brand-primary'
                          : 'bg-brand-secondary text-brand-accent'
                      }`}
                    >
                      {isEarn ? (
                        <ArrowUpRight className="w-3 h-3" />
                      ) : (
                        <ArrowDownLeft className="w-3 h-3" />
                      )}
                      {isEarn ? 'Suma' : 'Canje'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-sm text-brand-text max-w-xs truncate">
                    {tx.summary}
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap font-semibold">
                    <span className={isEarn ? 'text-brand-primary' : 'text-brand-secondary'}>
                      {isEarn ? `+${tx.points_delta}` : tx.points_delta} {tenant.points.unitShort}
                    </span>
                  </td>
                  <td className="py-3.5 px-5 whitespace-nowrap">
                    <p className="text-xs font-medium text-brand-text">{tx.stylist_name}</p>
                    <p className="text-[11px] text-brand-muted">{tx.staff_name}</p>
                  </td>
                </tr>
              );
            })}

            {!filteredLogs.length && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-xs text-brand-muted">
                  No se encontraron registros con los filtros aplicados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
