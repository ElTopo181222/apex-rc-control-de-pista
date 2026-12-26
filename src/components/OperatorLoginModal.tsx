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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0b1326]/90 backdrop-blur-md animate-in fade-in">
      <div className="w-full max-w-xl bg-[#131b2e] border border-[#2d3449] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-[#171f33] to-[#131b2e] border-b border-[#222a3d] flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-[#06b6d4] to-[#38bdf8] flex items-center justify-center text-slate-950 font-black shadow-lg shadow-cyan-500/20 shrink-0">
              <UserCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-[#4cd7f6] font-mono-telemetry">
                  APEX.RC • INICIO DE TURNO
                </span>
              </div>
              <h2 className="text-xl font-black text-white font-heading tracking-tight">
                ¿Quién es el operador en mostrador?
              </h2>
              <p className="text-xs text-[#869397] mt-0.5">
                Seleccioná tu perfil para asociar tus alquileres y turnos de la sesión.
              </p>
            </div>
          </div>

          {/* Close button only if an operator is already active */}
          {currentOperator && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-[#869397] hover:text-white hover:bg-[#222a3d] transition-colors"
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
            <label className="text-xs font-bold uppercase tracking-wider text-[#dae2fd] block mb-3">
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
                        ? 'bg-[#06b6d4]/10 border-[#06b6d4] shadow-lg shadow-cyan-500/10'
                        : 'bg-[#171f33] border-[#222a3d] hover:border-[#4cd7f6]/60 hover:bg-[#1a233a]'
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
                          <h4 className="text-sm font-bold text-white group-hover:text-[#4cd7f6] transition-colors">
                            {opName}
                          </h4>
                          <span className="text-[11px] text-[#869397] block">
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
                          className="p-1.5 rounded-lg text-[#5d6878] hover:text-red-400 hover:bg-red-950/40 transition-colors"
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
                          ? 'bg-[#06b6d4] text-[#003640] shadow'
                          : 'bg-[#222a3d] hover:bg-[#06b6d4] hover:text-[#003640] text-white'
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
          <div className="pt-3 border-t border-[#222a3d]">
            {!showAddForm ? (
              <button
                type="button"
                onClick={() => setShowAddForm(true)}
                className="w-full py-3 px-4 rounded-xl border border-dashed border-[#2d3449] hover:border-[#4cd7f6] bg-[#0b1326]/50 hover:bg-[#0b1326] text-[#dae2fd] text-xs font-bold flex items-center justify-center gap-2 transition-all group"
              >
                <div className="w-6 h-6 rounded-lg bg-[#222a3d] group-hover:bg-[#06b6d4] group-hover:text-[#003640] flex items-center justify-center transition-colors">
                  <UserPlus className="w-3.5 h-3.5" />
                </div>
                <span>Agregar operador nuevo</span>
              </button>
            ) : (
              <form onSubmit={handleAddSubmit} className="p-4 bg-[#0b1326] border border-[#2d3449] rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#dae2fd] flex items-center gap-1.5">
                    <UserPlus className="w-3.5 h-3.5 text-[#4cd7f6]" />
                    Nombre del Nuevo Operador
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="text-xs text-[#869397] hover:text-white"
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
                  className="w-full px-3.5 py-2.5 bg-[#171f33] border border-[#2d3449] rounded-lg text-white placeholder-[#5d6878] text-sm focus:outline-none focus:border-[#4cd7f6]"
                />

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="flex-1 py-2 rounded-lg bg-[#222a3d] text-white text-xs font-semibold"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-[2] py-2 rounded-lg bg-[#06b6d4] hover:bg-[#0891b2] text-[#003640] text-xs font-black uppercase tracking-wider shadow"
                  >
                    Agregar e Iniciar Turno
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Footer info */}
        <div className="p-4 bg-[#0b1326] border-t border-[#222a3d] flex items-center justify-between text-[11px] text-[#869397]">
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
          <div className="w-full max-w-sm bg-[#171f33] border border-red-500/40 rounded-xl p-5 shadow-2xl space-y-4">
            <div className="w-10 h-10 rounded-xl bg-red-500/20 border border-red-500/30 flex items-center justify-center text-red-400 mx-auto">
              <Trash2 className="w-5 h-5" />
            </div>
            <div className="text-center">
              <h3 className="text-sm font-bold text-white">¿Eliminar perfil de operador?</h3>
              <p className="text-xs text-[#869397] mt-1">
                ¿Confirmás quitar a <strong>{deletingName}</strong> de la lista de operadores?
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setDeletingName(null)}
                className="flex-1 py-2 rounded-lg bg-[#222a3d] text-white text-xs font-semibold"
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
