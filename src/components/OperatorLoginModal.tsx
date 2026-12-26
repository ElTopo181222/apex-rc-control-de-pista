import React, { useState } from 'react';
import { UserCheck, UserPlus, Trash2, ArrowRight, Shield, Sparkles, X, Check } from 'lucide-react';

interface OperatorLoginModalProps {
  isOpen: boolean;
  currentOperator: string | null;
  operators: string[];
  onSelectOperator: (name: string) => void;
  onAddOperator: (name: string) => void;
  onDeleteOperator: (name: string) => void;
  onClose?: () => void;
}

export const OperatorLoginModal: React.FC<OperatorLoginModalProps> = ({
  isOpen,
  currentOperator,
  operators,
  onSelectOperator,
  onAddOperator,
  onDeleteOperator,
  onClose,
}) => {
  const [newOperatorName, setNewOperatorName] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [deletingName, setDeletingName] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newOperatorName.trim();
    if (!trimmed) return;
    onAddOperator(trimmed);
    setNewOperatorName('');
    setShowAddForm(false);
  };

  const getInitials = (name: string) => {
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  // Color generator for avatar based on name
  const getAvatarGradient = (index: number) => {
    const gradients = [
      'from-cyan-500 to-blue-600',
      'from-emerald-500 to-teal-600',
      'from-orange-500 to-amber-600',
      'from-purple-500 to-indigo-600',
      'from-rose-500 to-red-600',
    ];
    return gradients[index % gradients.length];
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-pit-page/90 backdrop-blur-md animate-in fade-in">
      <div className="w-full max-w-xl bg-pit-card border border-pit-line-strong rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-pit-panel to-pit-card border-b border-pit-line flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-pit-primary to-pit-primary-glow flex items-center justify-center text-slate-950 font-black shadow-lg shadow-cyan-500/20 shrink-0">
              <UserCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-pit-accent font-mono-telemetry">
                  APEX.RC • INICIO DE TURNO
                </span>
              </div>
              <h2 className="text-xl font-black text-pit-strong font-heading tracking-tight">
                ¿Quién es el operador en mostrador?
              </h2>
              <p className="text-xs text-pit-muted mt-0.5">
                Seleccioná tu perfil para asociar tus alquileres y turnos de la sesión.
              </p>
            </div>
          </div>

          {/* Close button only if an operator is already active */}
          {currentOperator && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-pit-muted hover:text-pit-strong hover:bg-pit-raised transition-colors"
              title="Cerrar"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Operator Profiles Grid */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-pit-body block mb-3">
              Perfiles Registrados ({operators.length})
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {operators.map((opName, idx) => {
                const isCurrent = opName === currentOperator;
                return (
                  <div
                    key={opName}
                    className={`relative rounded-xl border p-4 transition-all group flex flex-col justify-between ${
                      isCurrent
                        ? 'bg-pit-primary/10 border-pit-primary shadow-lg shadow-cyan-500/10'
                        : 'bg-pit-panel border-pit-line hover:border-pit-accent/60 hover:bg-pit-panel-hover'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl bg-gradient-to-br ${getAvatarGradient(
                            idx
                          )} flex items-center justify-center text-white font-black text-sm shadow-md font-mono-telemetry`}
                        >
                          {getInitials(opName)}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-pit-strong group-hover:text-pit-accent transition-colors">
                            {opName}
                          </h4>
                          <span className="text-[11px] text-pit-muted block">
                            {isCurrent ? 'Sesión activa' : 'Operador listo'}
                          </span>
                        </div>
                      </div>

                      {/* Delete button (only if more than 1 operator) */}
                      {operators.length > 1 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeletingName(opName);
                          }}
                          className="p-1.5 rounded-lg text-pit-faint hover:text-red-400 hover:bg-red-950/40 transition-colors"
                          title="Eliminar perfil"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectOperator(opName)}
                      className={`w-full py-2 px-3 rounded-lg text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                        isCurrent
                          ? 'bg-pit-primary text-pit-on-primary shadow'
                          : 'bg-pit-raised hover:bg-pit-primary hover:text-pit-on-primary text-pit-strong'
                      }`}
                    >
                      {isCurrent ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          Operador Activo
                        </>
                      ) : (
                        <>
                          <span>Seleccionar</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Add New Operator Accordion / Section */}
          <div className="pt-3 border-t border-pit-line">
            {!showAddForm ? (
              <button
                type="button"
                onClick={() => setShowAddForm(true)}
                className="w-full py-3 px-4 rounded-xl border border-dashed border-pit-line-strong hover:border-pit-accent bg-pit-page/50 hover:bg-pit-page text-pit-body text-xs font-bold flex items-center justify-center gap-2 transition-all group"
              >
                <div className="w-6 h-6 rounded-lg bg-pit-raised group-hover:bg-pit-primary group-hover:text-pit-on-primary flex items-center justify-center transition-colors">
                  <UserPlus className="w-3.5 h-3.5" />
                </div>
                <span>Agregar operador nuevo</span>
              </button>
            ) : (
              <form onSubmit={handleAddSubmit} className="p-4 bg-pit-page border border-pit-line-strong rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-pit-body flex items-center gap-1.5">
                    <UserPlus className="w-3.5 h-3.5 text-pit-accent" />
                    Nombre del Nuevo Operador
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="text-xs text-pit-muted hover:text-pit-strong"
                  >
                    Cancelar
                  </button>
                </div>

                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="Ej: Sofía L., Marcos P., etc."
                  value={newOperatorName}
                  onChange={(e) => setNewOperatorName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-pit-panel border border-pit-line-strong rounded-lg text-pit-strong placeholder-pit-faint text-sm focus:outline-none focus:border-pit-accent"
                />

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="flex-1 py-2 rounded-lg bg-pit-raised text-pit-strong text-xs font-semibold"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-[2] py-2 rounded-lg bg-pit-primary hover:bg-pit-primary-hover text-pit-on-primary text-xs font-black uppercase tracking-wider shadow"
                  >
                    Agregar e Iniciar Turno
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Footer info */}
        <div className="p-4 bg-pit-page border-t border-pit-line flex items-center justify-between text-[11px] text-pit-muted">
          <span className="flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            Almacenamiento local 100% offline
          </span>
          <span>Podés cambiar de operador en cualquier momento desde la barra superior</span>
        </div>
      </div>

      {/* Delete Operator Confirmation Dialog */}
      {deletingName && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-sm bg-pit-panel border border-red-500/40 rounded-xl p-5 shadow-2xl space-y-4">
            <div className="w-10 h-10 rounded-xl bg-red-500/20 border border-red-500/30 flex items-center justify-center text-red-400 mx-auto">
              <Trash2 className="w-5 h-5" />
            </div>
            <div className="text-center">
              <h3 className="text-sm font-bold text-pit-strong">¿Eliminar perfil de operador?</h3>
              <p className="text-xs text-pit-muted mt-1">
                ¿Confirmás quitar a <strong>{deletingName}</strong> de la lista de operadores?
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setDeletingName(null)}
                className="flex-1 py-2 rounded-lg bg-pit-raised text-pit-strong text-xs font-semibold"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteOperator(deletingName);
                  setDeletingName(null);
                }}
                className="flex-1 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
