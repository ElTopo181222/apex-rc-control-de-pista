import React, { useState } from 'react';
import { Bookmark, Clock, User, Play, Plus, Trash2, CheckCircle, Search, AlertCircle, Sparkles } from 'lucide-react';
import { PendingCredit, Car } from '../types';
import { formatTimeHours } from '../utils/storage';

interface PendientesSectionProps {
  pendingCredits: PendingCredit[];
  availableCars: Car[];
  onOpenAssignModal: (credit: PendingCredit) => void;
  onAddManualCredit: (credit: {
    clientName: string;
    remainingMinutes: number;
    note: string;
  }) => void;
  onDeleteCredit: (creditId: string) => void;
}

export const PendientesSection: React.FC<PendientesSectionProps> = ({
  pendingCredits,
  availableCars,
  onOpenAssignModal,
  onAddManualCredit,
  onDeleteCredit,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newClientName, setNewClientName] = useState('');
  const [newMinutes, setNewMinutes] = useState(15);
  const [newNote, setNewNote] = useState('');
  const [creditToDelete, setCreditToDelete] = useState<PendingCredit | null>(null);

  const activeCredits = pendingCredits.filter((c) => !c.claimed);

  const filteredCredits = activeCredits.filter((c) => {
    return (
      c.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.ticketId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.note && c.note.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  });

  const totalRemainingMinutes = activeCredits.reduce((sum, c) => sum + c.remainingMinutes, 0);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientName.trim()) return;
    onAddManualCredit({
      clientName: newClientName.trim(),
      remainingMinutes: Math.max(1, newMinutes),
      note: newNote.trim() || 'Carga manual desde mostrador',
    });
    setNewClientName('');
    setNewMinutes(15);
    setNewNote('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Header & New Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-[#131b2e] border border-[#222a3d] rounded-xl">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-wider text-[#f97316] block">
            Módulo de Espera & Créditos
          </span>
          <h2 className="text-xl font-black text-white font-heading">
            Tiempos & Saldos Pendientes
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="py-2.5 px-4 rounded-lg bg-[#f97316] hover:bg-[#ea580c] text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 transition-all active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          Cargar Nuevo Saldo a Cliente
        </button>
      </div>

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-[#131b2e] border border-[#222a3d] rounded-xl flex items-center justify-between">
          <div>
            <span className="text-xs uppercase font-bold text-[#869397] block mb-1">
              Clientes con Saldo
            </span>
            <span className="text-3xl font-black text-white font-mono-telemetry">
              {activeCredits.length}
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-[#06b6d4]/10 border border-[#06b6d4]/30 flex items-center justify-center text-[#4cd7f6]">
            <User className="w-6 h-6" />
          </div>
        </div>

        <div className="p-4 bg-[#131b2e] border border-[#222a3d] rounded-xl flex items-center justify-between">
          <div>
            <span className="text-xs uppercase font-bold text-[#869397] block mb-1">
              Minutos Totales a Asignar
            </span>
            <span className="text-3xl font-black text-[#10b981] font-mono-telemetry">
              {totalRemainingMinutes} min
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="p-4 bg-[#131b2e] border border-[#222a3d] rounded-xl flex items-center justify-between">
          <div>
            <span className="text-xs uppercase font-bold text-[#869397] block mb-1">
              Autos Listos en Boxes
            </span>
            <span className="text-3xl font-black text-[#4cd7f6] font-mono-telemetry">
              {availableCars.length}
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-[#171f33] border border-[#2d3449] flex items-center justify-center text-[#dae2fd]">
            <Sparkles className="w-6 h-6 text-[#4cd7f6]" />
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="p-3 bg-[#131b2e] border border-[#222a3d] rounded-xl flex items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#869397]" />
          <input
            type="text"
            placeholder="Buscar por cliente o # ticket..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 bg-[#0b1326] border border-[#2d3449] rounded-lg text-xs text-white placeholder-[#5d6878] focus:outline-none focus:border-[#4cd7f6]"
          />
        </div>
        <span className="text-xs text-[#869397]">
          {filteredCredits.length} vales activos
        </span>
      </div>

      {/* List of Pending Vouchers */}
      <div className="space-y-3">
        {filteredCredits.length === 0 ? (
          <div className="p-12 bg-[#131b2e] border border-[#222a3d] rounded-xl text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#171f33] flex items-center justify-center text-[#869397]">
              <Bookmark className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">
              No hay tiempos pendientes acumulados
            </h3>
            <p className="text-xs text-[#869397] max-w-sm mx-auto">
              Cuando un cliente pause su tanda o cancele guardando tiempo restante, aparecerá aquí para reanudar la carrera en cualquier auto disponible.
            </p>
          </div>
        ) : (
          filteredCredits.map((credit) => (
            <div
              key={credit.id}
              className="p-4 bg-[#131b2e] border border-[#222a3d] hover:border-[#06b6d4]/50 rounded-xl transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 group"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#06b6d4]/10 border border-[#06b6d4]/30 flex items-center justify-center text-[#4cd7f6] shrink-0 mt-0.5">
                  <Bookmark className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">
                      {credit.clientName}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-[#222a3d] text-[#4cd7f6] font-mono-telemetry font-bold">
                      #{credit.ticketId}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-[#869397]">
                    <span>Auto original: <strong>{credit.originalCarNumber} {credit.originalCarName}</strong></span>
                    <span>•</span>
                    <span>Guardado: {formatTimeHours(credit.savedAt)} hs</span>
                  </div>
                  {credit.note && (
                    <p className="text-[11px] text-[#bcc9cd] italic">
                      "{credit.note}"
                    </p>
                  )}
                </div>
              </div>

              {/* Time & Action Button */}
              <div className="flex items-center justify-between md:justify-end gap-4 pt-2 md:pt-0 border-t md:border-t-0 border-[#222a3d]">
                <div className="text-left md:text-right">
                  <span className="text-[10px] uppercase font-bold text-[#869397] block">
                    Saldo Restante
                  </span>
                  <span className="text-2xl font-black text-[#10b981] font-mono-telemetry">
                    {credit.remainingMinutes} min
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenAssignModal(credit)}
                    className="py-2.5 px-4 rounded-lg bg-[#06b6d4] hover:bg-[#0891b2] text-[#003640] text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow transition-all active:scale-[0.98]"
                  >
                    <Play className="w-4 h-4 fill-[#003640]" />
                    Asignar a Auto Disponible
                  </button>

                  <button
                    type="button"
                    onClick={() => setCreditToDelete(credit)}
                    className="p-2 text-[#869397] hover:text-red-400 hover:bg-red-950/30 rounded-lg transition-colors"
                    title="Eliminar Saldo"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Delete Credit In-App Confirmation Modal */}
      {creditToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-[#171f33] border border-red-500/30 rounded-xl p-6 shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div className="text-center space-y-1">
              <h3 className="text-base font-bold text-white">¿Eliminar saldo pendiente?</h3>
              <p className="text-xs text-[#869397]">
                ¿Confirmás dar de baja el saldo a favor de <strong>{creditToDelete.clientName}</strong> ({creditToDelete.remainingMinutes} minutos pendientes, ticket #{creditToDelete.ticketId})?
              </p>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreditToDelete(null)}
                className="flex-1 py-2.5 rounded-lg bg-[#222a3d] text-white text-xs font-semibold"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteCredit(creditToDelete.id);
                  setCreditToDelete(null);
                }}
                className="flex-1 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
              >
                Sí, Eliminar Saldo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Manual Add Credit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-[#171f33] border border-[#2d3449] rounded-xl shadow-2xl overflow-hidden p-6 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-[#f97316]" />
              Cargar Saldo Manual a Cliente
            </h3>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className="text-xs text-[#869397] block mb-1">
                  Nombre del Cliente / Titular:
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Marcelo Ruiz"
                  value={newClientName}
                  onChange={(e) => setNewClientName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0b1326] border border-[#2d3449] rounded-lg text-white text-sm focus:outline-none focus:border-[#4cd7f6]"
                />
              </div>

              <div>
                <label className="text-xs text-[#869397] block mb-1">
                  Minutos a acreditar:
                </label>
                <input
                  type="number"
                  min={1}
                  max={240}
                  value={newMinutes}
                  onChange={(e) => setNewMinutes(parseInt(e.target.value, 10) || 15)}
                  className="w-full px-3 py-2 bg-[#0b1326] border border-[#2d3449] rounded-lg text-white font-mono-telemetry font-bold text-sm focus:outline-none focus:border-[#4cd7f6]"
                />
              </div>

              <div>
                <label className="text-xs text-[#869397] block mb-1">
                  Observación o Motivo:
                </label>
                <input
                  type="text"
                  placeholder="Ej: Saldo de promo / compensación de pista"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0b1326] border border-[#2d3449] rounded-lg text-white text-xs focus:outline-none focus:border-[#4cd7f6]"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 rounded-lg bg-[#222a3d] text-white text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-[2] py-2.5 rounded-lg bg-[#f97316] hover:bg-[#ea580c] text-white text-xs font-black uppercase tracking-wider"
                >
                  Guardar Saldo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
