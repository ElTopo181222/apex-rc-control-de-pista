import React, { useState } from 'react';
import { Plus, Trash2, Edit3, Tag } from 'lucide-react';
import { PromoPackage } from '../types';
import { formatCurrency } from '../utils/storage';

interface PromosEditorProps {
  promos: PromoPackage[];
  onUpdatePromos: (promos: PromoPackage[]) => void;
}

const inputClass =
  'w-full px-3 py-2 bg-pit-page border border-pit-line-strong rounded-lg text-pit-strong text-sm focus:outline-none focus:border-pit-accent';

export const PromosEditor: React.FC<PromosEditorProps> = ({ promos, onUpdatePromos }) => {
  const [draft, setDraft] = useState<PromoPackage | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft || !draft.title.trim()) return;
    const promo = { ...draft, title: draft.title.trim(), description: draft.description.trim(), badge: draft.badge?.trim() };
    onUpdatePromos(
      promos.some((p) => p.id === promo.id) ? promos.map((p) => (p.id === promo.id ? promo : p)) : [...promos, promo]
    );
    setDraft(null);
  };

  const numberField = (label: string, key: 'durationMinutes' | 'price' | 'carCount', min: number, max?: number) => (
    <label className="text-xs text-pit-muted block space-y-1">
      <span>{label}</span>
      <input
        type="number"
        required
        min={min}
        max={max}
        step={1}
        value={draft![key] || ''}
        onChange={(e) => setDraft({ ...draft!, [key]: parseInt(e.target.value, 10) || 0 })}
        className={inputClass}
      />
    </label>
  );

  return (
    <div className="p-6 bg-pit-card border border-pit-line rounded-xl space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-pit-strong flex items-center gap-2">
            <Tag className="w-5 h-5 text-pit-hot" />
            Promociones ({promos.length})
          </h3>
          <p className="text-xs text-pit-muted">
            Aparecen al alquilar un auto. Si incluyen varios autos, salen todos juntos a pista.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setDraft({ id: `promo-${Date.now()}`, title: '', description: '', durationMinutes: 30, price: 0, carCount: 1, badge: '' })
          }
          className="py-2.5 px-4 rounded-lg bg-pit-primary hover:bg-pit-primary-hover text-pit-on-primary text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Nueva Promo
        </button>
      </div>

      {promos.length === 0 && <p className="text-sm text-pit-muted">Todavía no hay promociones. Creá la primera con "Nueva Promo".</p>}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {promos.map((promo) => (
          <div key={promo.id} className="p-4 bg-pit-page border border-pit-line rounded-xl flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-start justify-between gap-2">
                <h4 className="text-sm font-bold text-pit-strong">{promo.title}</h4>
                <span className="text-sm font-black text-pit-hot font-mono-telemetry whitespace-nowrap">{formatCurrency(promo.price)}</span>
              </div>
              <p className="text-xs text-pit-muted mt-1">{promo.description}</p>
              <p className="text-xs text-pit-body font-semibold mt-1">
                {promo.durationMinutes} min • {promo.carCount} {promo.carCount === 1 ? 'auto' : 'autos'}
              </p>
            </div>
            {deletingId === promo.id ? (
              <div className="flex gap-2">
                <button type="button" onClick={() => setDeletingId(null)} className="flex-1 py-1.5 rounded bg-pit-raised text-pit-strong text-xs font-semibold">
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdatePromos(promos.filter((p) => p.id !== promo.id));
                    setDeletingId(null);
                  }}
                  className="flex-1 py-1.5 rounded bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
                >
                  Sí, eliminar
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setDraft(promo)}
                  className="flex-1 py-1.5 rounded bg-pit-raised hover:bg-pit-raised-hover text-pit-strong text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() => setDeletingId(promo.id)}
                  title="Eliminar promo"
                  className="py-1.5 px-2.5 rounded bg-red-950/20 hover:bg-red-950/40 text-red-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {draft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <form onSubmit={handleSave} className="w-full max-w-md bg-pit-panel border border-pit-line-strong rounded-xl shadow-2xl p-6 space-y-3">
            <h3 className="text-base font-bold text-pit-strong">
              {promos.some((p) => p.id === draft.id) ? 'Editar Promo' : 'Nueva Promo'}
            </h3>
            <label className="text-xs text-pit-muted block space-y-1">
              <span>Nombre</span>
              <input type="text" required autoFocus value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className={inputClass} />
            </label>
            <label className="text-xs text-pit-muted block space-y-1">
              <span>Descripción</span>
              <input type="text" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} className={inputClass} />
            </label>
            <div className="grid grid-cols-3 gap-3">
              {numberField('Minutos', 'durationMinutes', 1, 360)}
              {numberField('Autos', 'carCount', 1, 20)}
              {numberField('Precio total', 'price', 1)}
            </div>
            <label className="text-xs text-pit-muted block space-y-1">
              <span>Etiqueta (opcional)</span>
              <input type="text" maxLength={12} value={draft.badge || ''} onChange={(e) => setDraft({ ...draft, badge: e.target.value })} className={inputClass} />
            </label>
            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setDraft(null)} className="flex-1 py-2.5 rounded-lg bg-pit-raised text-pit-strong text-xs font-semibold">
                Cancelar
              </button>
              <button type="submit" className="flex-[2] py-2.5 rounded-lg bg-pit-primary hover:bg-pit-primary-hover text-pit-on-primary text-xs font-black uppercase tracking-wider">
                Guardar Promo
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
