import React, { useState } from 'react';
import { Check, Pencil, Plus, Scissors, Trash2, X } from 'lucide-react';
import { useLoyalty } from '../../context/LoyaltyContext';
import { formatCurrency } from '../../utils/formatters';

export function ServicesCrud() {
  const { tenant, services, addService, updateService, deleteService } = useLoyalty();
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newPoints, setNewPoints] = useState('');
  const [pointsManuallyEdited, setPointsManuallyEdited] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState({ name: '', price: '', points: '' });

  const handlePriceChange = (val) => {
    setNewPrice(val);
    if (!pointsManuallyEdited) {
      const numeric = Number(val);
      setNewPoints(
        val === '' || Number.isNaN(numeric)
          ? ''
          : String(Math.round(numeric * tenant.points.ratePerCurrencyUnit))
      );
    }
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addService({ name: newName, price: newPrice, points: newPoints || newPrice });
    setNewName('');
    setNewPrice('');
    setNewPoints('');
    setPointsManuallyEdited(false);
    setShowAdd(false);
  };

  const startEdit = (service) => {
    setEditingId(service.id);
    setEditDraft({
      name: service.name,
      price: String(service.price),
      points: String(service.points),
    });
  };

  const saveEdit = (id) => {
    if (!editDraft.name.trim()) return;
    updateService(id, editDraft);
    setEditingId(null);
  };

  return (
    <section className="bg-brand-surface rounded-2xl border border-brand-border shadow-soft overflow-hidden flex flex-col">
      <div className="px-5 py-4 border-b border-brand-border flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-brand-primary text-brand-accent flex items-center justify-center">
            <Scissors className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-brand-text">Servicios y Puntos</h2>
            <p className="text-xs text-brand-muted">Regla base: {tenant.points.ruleBadge}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-brand-primary text-white hover:bg-brand-secondary text-xs font-semibold transition-colors"
        >
          {showAdd ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5 text-brand-accent" />}
          <span>{showAdd ? 'Cancelar' : 'Nuevo servicio'}</span>
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAddSubmit}
          className="p-4 bg-brand-canvas border-b border-brand-border grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
        >
          <div className="sm:col-span-5">
            <label className="block text-[11px] font-medium text-brand-muted mb-1">
              Nombre del servicio
            </label>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ej: Hidratación Capilar"
              className="w-full px-3 py-2 text-sm rounded-xl border border-brand-border bg-white focus:outline-none focus:border-brand-secondary"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="block text-[11px] font-medium text-brand-muted mb-1">
              Precio ({tenant.currency.symbol})
            </label>
            <input
              type="number"
              min="0"
              step="1"
              required
              value={newPrice}
              onChange={(e) => handlePriceChange(e.target.value)}
              placeholder="30"
              className="w-full px-3 py-2 text-sm rounded-xl border border-brand-border bg-white focus:outline-none focus:border-brand-secondary"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-medium text-brand-muted mb-1">
              Puntos
            </label>
            <input
              type="number"
              min="1"
              step="1"
              required
              value={newPoints}
              onChange={(e) => {
                setPointsManuallyEdited(true);
                setNewPoints(e.target.value);
              }}
              placeholder="30"
              className="w-full px-3 py-2 text-sm rounded-xl border border-brand-border bg-white focus:outline-none focus:border-brand-secondary"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="w-full py-2 px-3 rounded-xl bg-brand-secondary text-white hover:bg-brand-primary text-xs font-semibold transition-colors"
            >
              Guardar
            </button>
          </div>
        </form>
      )}

      <div className="divide-y divide-brand-border/80 flex-1">
        {services.map((service) => {
          const isEditing = editingId === service.id;
          return (
            <div key={service.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
              {isEditing ? (
                <div className="w-full grid grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    value={editDraft.name}
                    onChange={(e) => setEditDraft((d) => ({ ...d, name: e.target.value }))}
                    className="col-span-5 px-2.5 py-1.5 text-sm rounded-lg border border-brand-secondary bg-white focus:outline-none"
                  />
                  <input
                    type="number"
                    min="0"
                    value={editDraft.price}
                    onChange={(e) => setEditDraft((d) => ({ ...d, price: e.target.value }))}
                    className="col-span-2 px-2 py-1.5 text-sm rounded-lg border border-brand-border bg-white focus:outline-none"
                    aria-label="Precio"
                  />
                  <input
                    type="number"
                    min="1"
                    value={editDraft.points}
                    onChange={(e) => setEditDraft((d) => ({ ...d, points: e.target.value }))}
                    className="col-span-2 px-2 py-1.5 text-sm rounded-lg border border-brand-border bg-white focus:outline-none"
                    aria-label="Puntos"
                  />
                  <div className="col-span-3 flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => saveEdit(service.id)}
                      aria-label="Guardar cambios"
                      className="p-1.5 rounded-lg bg-brand-primary text-brand-accent hover:bg-brand-secondary"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      aria-label="Cancelar edición"
                      className="p-1.5 rounded-lg border border-brand-border text-brand-muted hover:text-brand-text"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-brand-text truncate">{service.name}</p>
                    <p className="text-xs text-brand-muted">
                      Precio referencial: {formatCurrency(service.price, tenant.currency.symbol)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-brand-canvas border border-brand-border text-brand-primary">
                      +{service.points} {tenant.points.unitShort}
                    </span>
                    <button
                      type="button"
                      onClick={() => startEdit(service)}
                      aria-label={`Editar ${service.name}`}
                      className="p-1.5 rounded-lg text-brand-muted hover:text-brand-primary hover:bg-brand-canvas transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteService(service.id)}
                      aria-label={`Eliminar ${service.name}`}
                      className="p-1.5 rounded-lg text-brand-muted hover:text-red-700 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </>
              )}
            </div>
          );
        })}

        {!services.length && (
          <p className="p-6 text-xs text-brand-muted text-center">
            No hay servicios activos. Crea el primero arriba.
          </p>
        )}
      </div>
    </section>
  );
}
