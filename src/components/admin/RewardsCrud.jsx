import React, { useState } from 'react';
import { Award, Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useLoyalty } from '../../context/LoyaltyContext';

export function RewardsCrud() {
  const { tenant, rewards, addReward, updateReward, deleteReward } = useLoyalty();
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPoints, setNewPoints] = useState('');
  const [newDescription, setNewDescription] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState({ name: '', points_required: '', description: '' });

  const sortedRewards = [...rewards].sort((a, b) => a.points_required - b.points_required);

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newName.trim() || !newPoints) return;
    addReward({
      name: newName,
      points_required: newPoints,
      description: newDescription,
    });
    setNewName('');
    setNewPoints('');
    setNewDescription('');
    setShowAdd(false);
  };

  const startEdit = (reward) => {
    setEditingId(reward.id);
    setEditDraft({
      name: reward.name,
      points_required: String(reward.points_required),
      description: reward.description || '',
    });
  };

  const saveEdit = (id) => {
    if (!editDraft.name.trim()) return;
    updateReward(id, editDraft);
    setEditingId(null);
  };

  return (
    <section className="bg-brand-surface rounded-2xl border border-brand-border shadow-soft overflow-hidden flex flex-col">
      <div className="px-5 py-4 border-b border-brand-border flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-brand-primary text-brand-accent flex items-center justify-center">
            <Award className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-brand-text">Premios y Recompensas</h2>
            <p className="text-xs text-brand-muted">Visible en tiempo real en la billetera</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-brand-primary text-white hover:bg-brand-secondary text-xs font-semibold transition-colors"
        >
          {showAdd ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5 text-brand-accent" />}
          <span>{showAdd ? 'Cancelar' : 'Nuevo premio'}</span>
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAddSubmit}
          className="p-4 bg-brand-canvas border-b border-brand-border space-y-2.5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
            <div className="sm:col-span-7">
              <label className="block text-[11px] font-medium text-brand-muted mb-1">
                Nombre del premio
              </label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Ej: Spa de Manos Gratis"
                className="w-full px-3 py-2 text-sm rounded-xl border border-brand-border bg-white focus:outline-none focus:border-brand-secondary"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-[11px] font-medium text-brand-muted mb-1">
                Puntos req.
              </label>
              <input
                type="number"
                min="1"
                step="1"
                required
                value={newPoints}
                onChange={(e) => setNewPoints(e.target.value)}
                placeholder="180"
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
          </div>

          <input
            type="text"
            value={newDescription}
            onChange={(e) => setNewDescription(e.target.value)}
            placeholder="Descripción breve (opcional)"
            className="w-full px-3 py-2 text-xs rounded-xl border border-brand-border bg-white focus:outline-none focus:border-brand-secondary"
          />
        </form>
      )}

      <div className="divide-y divide-brand-border/80 flex-1">
        {sortedRewards.map((reward) => {
          const isEditing = editingId === reward.id;
          return (
            <div key={reward.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
              {isEditing ? (
                <div className="w-full space-y-2">
                  <div className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      value={editDraft.name}
                      onChange={(e) => setEditDraft((d) => ({ ...d, name: e.target.value }))}
                      className="col-span-6 px-2.5 py-1.5 text-sm rounded-lg border border-brand-secondary bg-white focus:outline-none"
                    />
                    <input
                      type="number"
                      min="1"
                      value={editDraft.points_required}
                      onChange={(e) =>
                        setEditDraft((d) => ({ ...d, points_required: e.target.value }))
                      }
                      className="col-span-3 px-2 py-1.5 text-sm rounded-lg border border-brand-border bg-white focus:outline-none"
                      aria-label="Puntos requeridos"
                    />
                    <div className="col-span-3 flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => saveEdit(reward.id)}
                        aria-label="Guardar premio"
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
                  <input
                    type="text"
                    value={editDraft.description}
                    onChange={(e) => setEditDraft((d) => ({ ...d, description: e.target.value }))}
                    placeholder="Descripción"
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-brand-border bg-white focus:outline-none"
                  />
                </div>
              ) : (
                <>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-brand-text truncate">{reward.name}</p>
                    {reward.description && (
                      <p className="text-xs text-brand-muted truncate max-w-md">
                        {reward.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-brand-primary text-brand-accent">
                      {reward.points_required} {tenant.points.unitShort}
                    </span>
                    <button
                      type="button"
                      onClick={() => startEdit(reward)}
                      aria-label={`Editar ${reward.name}`}
                      className="p-1.5 rounded-lg text-brand-muted hover:text-brand-primary hover:bg-brand-canvas transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteReward(reward.id)}
                      aria-label={`Eliminar ${reward.name}`}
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

        {!sortedRewards.length && (
          <p className="p-6 text-xs text-brand-muted text-center">
            No hay premios configurados. Crea el primero arriba.
          </p>
        )}
      </div>
    </section>
  );
}
