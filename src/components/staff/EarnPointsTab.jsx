import React, { useMemo, useState } from 'react';
import { Check, CheckCircle2, Plus, Scissors, User } from 'lucide-react';
import { useLoyalty } from '../../context/LoyaltyContext';
import { formatCurrency } from '../../utils/formatters';

export function EarnPointsTab({ customer }) {
  const { tenant, services, earnPoints } = useLoyalty();
  const [selectedIds, setSelectedIds] = useState([]);
  const [stylistName, setStylistName] = useState('');
  const [lastReceipt, setLastReceipt] = useState(null);

  const toggleService = (serviceId) => {
    setLastReceipt(null);
    setSelectedIds((prev) =>
      prev.includes(serviceId) ? prev.filter((id) => id !== serviceId) : [...prev, serviceId]
    );
  };

  const selectedServices = useMemo(
    () => services.filter((s) => selectedIds.includes(s.id)),
    [services, selectedIds]
  );

  const totals = useMemo(() => {
    return selectedServices.reduce(
      (acc, s) => ({
        price: acc.price + Number(s.price || 0),
        points: acc.points + Number(s.points || 0),
      }),
      { price: 0, points: 0 }
    );
  }, [selectedServices]);

  const handleConfirm = () => {
    if (!selectedIds.length) return;
    const res = earnPoints({
      customerId: customer.id,
      serviceIds: selectedIds,
      stylistName,
    });
    if (res.ok) {
      setLastReceipt(res.transaction);
      setSelectedIds([]);
      setStylistName('');
    }
  };

  return (
    <div className="space-y-4">
      {lastReceipt && (
        <div className="rounded-2xl bg-brand-primary text-white p-3.5 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-brand-accent shrink-0" />
          <div className="text-xs leading-snug">
            <p className="font-semibold text-white">
              +{lastReceipt.points_delta} {tenant.points.unitShort} acreditados con éxito
            </p>
            <p className="text-white/75 mt-0.5">
              {lastReceipt.summary} · Nuevo saldo: {lastReceipt.balance_after}{' '}
              {tenant.points.unitShort}
            </p>
          </div>
        </div>
      )}

      {/* Multi-select Services List */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-0.5">
          <label className="text-xs font-semibold text-brand-text flex items-center gap-1.5">
            <Scissors className="w-3.5 h-3.5 text-brand-secondary" />
            Servicios realizados en la visita
          </label>
          <span className="text-[11px] text-brand-muted">Selección múltiple</span>
        </div>

        <div className="space-y-2">
          {services.map((service) => {
            const isSelected = selectedIds.includes(service.id);
            return (
              <button
                key={service.id}
                type="button"
                onClick={() => toggleService(service.id)}
                className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all ${
                  isSelected
                    ? 'bg-brand-primary/[0.06] border-brand-primary shadow-sm'
                    : 'bg-brand-surface border-brand-border hover:border-brand-secondary/50'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-brand-primary border-brand-primary text-brand-accent'
                        : 'border-brand-border bg-white'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                  </span>

                  <div className="min-w-0">
                    <p className="text-sm font-medium text-brand-text truncate">{service.name}</p>
                    <p className="text-[11px] text-brand-muted">
                      {formatCurrency(service.price, tenant.currency.symbol)}
                    </p>
                  </div>
                </div>

                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-lg shrink-0 ${
                    isSelected
                      ? 'bg-brand-primary text-brand-accent'
                      : 'bg-brand-canvas text-brand-primary border border-brand-border'
                  }`}
                >
                  +{service.points} {tenant.points.unitShort}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Optional Stylist Selector */}
      <div className="bg-brand-surface rounded-2xl border border-brand-border p-3.5">
        <label
          htmlFor="stylist-select"
          className="text-xs font-semibold text-brand-text flex items-center gap-1.5 mb-2"
        >
          <User className="w-3.5 h-3.5 text-brand-secondary" />
          Estilista que atendió <span className="font-normal text-brand-muted">(opcional)</span>
        </label>
        <select
          id="stylist-select"
          value={stylistName}
          onChange={(e) => setStylistName(e.target.value)}
          className="w-full px-3 py-2.5 rounded-xl border border-brand-border bg-brand-canvas text-sm text-brand-text focus:bg-white focus:outline-none focus:border-brand-secondary"
        >
          <option value="">Sin especificar</option>
          {tenant.stylists.map((stylist) => (
            <option key={stylist.id} value={stylist.name}>
              {stylist.name} — {stylist.specialty}
            </option>
          ))}
        </select>
      </div>

      {/* Automatic Summary & Confirm CTA */}
      <div className="bg-brand-surface rounded-2xl border border-brand-border p-4 shadow-soft space-y-3">
        <div className="flex items-center justify-between text-xs text-brand-muted">
          <span>
            {selectedServices.length}{' '}
            {selectedServices.length === 1 ? 'servicio seleccionado' : 'servicios seleccionados'}
          </span>
          <span>Ref. {formatCurrency(totals.price, tenant.currency.symbol)}</span>
        </div>

        <div className="flex items-baseline justify-between pt-2 border-t border-brand-border">
          <div>
            <span className="block text-xs font-medium text-brand-muted">Total a sumar</span>
            <span className="text-xl font-bold text-brand-primary">
              +{totals.points} {tenant.points.unitShort}
            </span>
          </div>
          <div className="text-right">
            <span className="block text-[11px] text-brand-muted">Saldo proyectado</span>
            <span className="text-sm font-semibold text-brand-secondary">
              {customer.points_balance + totals.points} {tenant.points.unitShort}
            </span>
          </div>
        </div>

        <button
          type="button"
          disabled={!selectedIds.length}
          onClick={handleConfirm}
          className="w-full py-3.5 px-4 rounded-xl bg-brand-primary text-white hover:bg-brand-secondary disabled:opacity-45 disabled:hover:bg-brand-primary transition-colors text-sm font-semibold flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4 text-brand-accent" />
          <span>
            {selectedIds.length
              ? `Confirmar y sumar +${totals.points} ${tenant.points.unitShort}`
              : 'Selecciona servicios para sumar'}
          </span>
        </button>
      </div>
    </div>
  );
}
