import React, { useState } from 'react';
import { X, Plus, User, Clock, AlertTriangle, Bookmark, CheckCircle2, DollarSign } from 'lucide-react';
import { Car, ActiveRental } from '../types';
import { formatCurrency, formatTimeHours } from '../utils/storage';

interface ActiveRentalModalProps {
  car: Car;
  rental: ActiveRental;
  remainingSeconds: number;
  onClose: () => void;
  onAddExtraTime: (extraMinutes: number, extraCharge: number) => void;
  onSaveRemainingAndRelease: (clientName: string, remainingMinutes: number, note: string) => void;
  onCancelDefinitive: () => void;
  onFinishNormal: () => void;
}

export const ActiveRentalModal: React.FC<ActiveRentalModalProps> = ({
  car,
  rental,
  remainingSeconds,
  onClose,
  onAddExtraTime,
  onSaveRemainingAndRelease,
  onCancelDefinitive,
  onFinishNormal,
}) => {
  const [activeTab, setActiveTab] = useState<'info' | 'add_time' | 'cancel_menu' | 'save_pending'>('info');
  const [extraMinsInput, setExtraMinsInput] = useState<number>(10);
  const [chargeExtra, setChargeExtra] = useState<boolean>(true);
  const [cancelReason, setCancelReason] = useState<string>('Pausa a pedido del cliente');
  const [clientNameForPending, setClientNameForPending] = useState<string>(rental.clientName);

  const formatSecondsToClock = (secs: number) => {
    if (secs <= 0) return '00:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const remainingMinutesCeil = Math.max(1, Math.ceil(remainingSeconds / 60));

  // Handle Add Extra Time
  const handleConfirmAddTime = () => {
    const charge = chargeExtra ? extraMinsInput * 200 : 0;
    onAddExtraTime(extraMinsInput, charge);
    setActiveTab('info');
  };

  // Handle Save Remaining to Pending
  const handleConfirmSavePending = () => {
    onSaveRemainingAndRelease(
      clientNameForPending.trim() || rental.clientName,
      remainingMinutesCeil,
      cancelReason
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-lg bg-[#171f33] border border-[#2d3449] rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#222a3d] bg-[#131b2e]">
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 text-xs font-black tracking-wider bg-[#ef4444] text-white rounded font-mono-telemetry animate-pulse">
              EN PISTA {car.number}
            </span>
            <div>
              <h3 className="text-base font-bold text-white tracking-wide">{car.name}</h3>
              <p className="text-xs text-[#869397]">{car.category} • {car.channelRf}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#869397] hover:text-white rounded-lg hover:bg-[#222a3d] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Telemetry Countdown Board */}
          <div className={`p-5 rounded-xl border text-center relative overflow-hidden ${
            remainingSeconds <= 60
              ? 'bg-red-950/40 border-red-500/60 shadow-lg shadow-red-500/20'
              : 'bg-[#0b1326] border-[#222a3d]'
          }`}>
            <span className="text-xs uppercase tracking-widest font-bold text-[#869397] block mb-1">
              {remainingSeconds <= 0 ? '¡CARRERA FINALIZADA!' : 'TIEMPO RESTANTE DE TURNO'}
            </span>
            <div className={`text-5xl sm:text-6xl font-black font-mono-telemetry tracking-tight ${
              remainingSeconds <= 60 ? 'text-red-400 animate-pulse' : 'text-[#4cd7f6]'
            }`}>
              {formatSecondsToClock(remainingSeconds)}
            </div>

            <div className="mt-4 pt-3 border-t border-[#222a3d] flex items-center justify-around text-xs">
              <div>
                <span className="text-[#869397] block">Piloto</span>
                <span className="font-bold text-white text-sm">{rental.clientName}</span>
              </div>
              <div className="w-[1px] h-6 bg-[#222a3d]" />
              <div>
                <span className="text-[#869397] block">Inicio</span>
                <span className="font-bold text-white font-mono-telemetry">{formatTimeHours(rental.startTime)}</span>
              </div>
              <div className="w-[1px] h-6 bg-[#222a3d]" />
              <div>
                <span className="text-[#869397] block">Total</span>
                <span className="font-bold text-white font-mono-telemetry">{rental.totalMinutes} min</span>
              </div>
              <div className="w-[1px] h-6 bg-[#222a3d]" />
              <div>
                <span className="text-[#869397] block">Cobrado</span>
                <span className="font-bold text-[#10b981] font-mono-telemetry">{formatCurrency(rental.pricePaid)}</span>
              </div>
            </div>
          </div>

          {/* TAB: INFO / ACTIONS */}
          {activeTab === 'info' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('add_time')}
                  className="py-3 px-4 rounded-lg bg-[#06b6d4]/15 border border-[#4cd7f6]/40 text-[#4cd7f6] hover:bg-[#06b6d4]/25 text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Agregar Tiempo Extra
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('cancel_menu')}
                  className="py-3 px-4 rounded-lg bg-[#ef4444]/15 border border-[#ef4444]/40 text-[#ffb4ab] hover:bg-[#ef4444]/25 text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <AlertTriangle className="w-4 h-4" />
                  Cancelar / Pausar
                </button>
              </div>

              <button
                type="button"
                onClick={onFinishNormal}
                className="w-full py-3 px-4 rounded-lg bg-[#10b981] hover:bg-[#059669] text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
                Finalizar Tanda y Liberar Auto a Boxes
              </button>
            </div>
          )}

          {/* TAB: ADD TIME */}
          {activeTab === 'add_time' && (
            <div className="p-4 bg-[#0b1326] border border-[#2d3449] rounded-xl space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Plus className="w-4 h-4 text-[#4cd7f6]" />
                  Extender Tiempo de Carrera
                </h4>
                <button
                  type="button"
                  onClick={() => setActiveTab('info')}
                  className="text-xs text-[#869397] hover:text-white"
                >
                  Volver
                </button>
              </div>

              {/* Preset buttons */}
              <div className="grid grid-cols-4 gap-2">
                {[5, 10, 15, 30].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setExtraMinsInput(mins)}
                    className={`py-2 text-xs font-bold rounded border transition-colors ${
                      extraMinsInput === mins
                        ? 'bg-[#06b6d4] text-[#003640] border-[#4cd7f6]'
                        : 'bg-[#171f33] text-white border-[#2d3449] hover:bg-[#222a3d]'
                    }`}
                  >
                    +{mins} min
                  </button>
                ))}
              </div>

              {/* Custom input */}
              <div>
                <label className="text-xs text-[#869397] block mb-1">
                  O ingresar minutos manualmente:
                </label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={extraMinsInput}
                  onChange={(e) => setExtraMinsInput(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="w-full px-3 py-2 bg-[#131b2e] border border-[#2d3449] rounded text-white text-sm font-bold font-mono-telemetry focus:outline-none focus:border-[#4cd7f6]"
                />
              </div>

              {/* Toggle charge */}
              <div className="flex items-center justify-between p-3 bg-[#131b2e] rounded-lg border border-[#222a3d]">
                <div className="text-xs">
                  <span className="font-bold text-white block">Cobrar adicional</span>
                  <span className="text-[#869397]">
                    {chargeExtra ? formatCurrency(extraMinsInput * 200) : 'Sin cargo adicional ($ 0)'}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={chargeExtra}
                  onChange={(e) => setChargeExtra(e.target.checked)}
                  className="w-4 h-4 accent-[#06b6d4] cursor-pointer"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('info')}
                  className="flex-1 py-2 rounded-lg bg-[#222a3d] text-white text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleConfirmAddTime}
                  className="flex-[2] py-2 rounded-lg bg-[#06b6d4] hover:bg-[#0891b2] text-[#003640] text-xs font-black uppercase tracking-wide"
                >
                  Confirmar +{extraMinsInput} min
                </button>
              </div>
            </div>
          )}

          {/* TAB: CANCEL / PAUSE OPTIONS */}
          {activeTab === 'cancel_menu' && (
            <div className="p-4 bg-[#0b1326] border border-[#2d3449] rounded-xl space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-[#f97316]" />
                  Opciones de Cancelación / Pausa
                </h4>
                <button
                  type="button"
                  onClick={() => setActiveTab('info')}
                  className="text-xs text-[#869397] hover:text-white"
                >
                  Volver
                </button>
              </div>

              <p className="text-xs text-[#869397]">
                Seleccioná qué querés hacer con el turno en curso:
              </p>

              {/* Option A: Guardar tiempo restante en Pendientes */}
              <button
                type="button"
                onClick={() => setActiveTab('save_pending')}
                className="w-full p-3.5 bg-[#171f33] hover:bg-[#222a3d] border border-[#06b6d4]/40 hover:border-[#06b6d4] rounded-lg text-left transition-all group"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-[#4cd7f6] group-hover:underline flex items-center gap-1.5">
                    <Bookmark className="w-3.5 h-3.5" />
                    (A) Guardar tiempo restante a nombre de cliente
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded bg-[#06b6d4]/20 text-[#4cd7f6] font-mono-telemetry font-bold">
                    {remainingMinutesCeil} min restantes
                  </span>
                </div>
                <p className="text-[11px] text-[#869397]">
                  El auto vuelve inmediatamente a "Disponible" y el tiempo no consumido se guarda en la sección <strong>Pendientes</strong> para reasignarlo después.
                </p>
              </button>

              {/* Option B: Cancelar definitivamente cobrando precio completo */}
              <button
                type="button"
                onClick={onCancelDefinitive}
                className="w-full p-3.5 bg-[#171f33] hover:bg-red-950/30 border border-[#ef4444]/40 hover:border-[#ef4444] rounded-lg text-left transition-all group"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-red-400 group-hover:underline flex items-center gap-1.5">
                    <DollarSign className="w-3.5 h-3.5" />
                    (B) Cancelar definitivamente con cobro total
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded bg-red-900/30 text-red-300 font-mono-telemetry font-bold">
                    {formatCurrency(rental.pricePaid)}
                  </span>
                </div>
                <p className="text-[11px] text-[#869397]">
                  Cierra la sesión de inmediato, libera el auto y registra el ingreso completo en Historial y Recaudación.
                </p>
              </button>
            </div>
          )}

          {/* TAB: SAVE PENDING STEP */}
          {activeTab === 'save_pending' && (
            <div className="p-4 bg-[#0b1326] border border-[#06b6d4]/50 rounded-xl space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Bookmark className="w-4 h-4 text-[#4cd7f6]" />
                  Guardar en Pendientes
                </h4>
                <button
                  type="button"
                  onClick={() => setActiveTab('cancel_menu')}
                  className="text-xs text-[#869397] hover:text-white"
                >
                  Volver
                </button>
              </div>

              <div>
                <label className="text-xs text-[#869397] block mb-1">
                  Nombre del Cliente / Titular:
                </label>
                <input
                  type="text"
                  required
                  value={clientNameForPending}
                  onChange={(e) => setClientNameForPending(e.target.value)}
                  className="w-full px-3 py-2 bg-[#131b2e] border border-[#2d3449] rounded text-white text-sm font-bold focus:outline-none focus:border-[#4cd7f6]"
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-[#131b2e] rounded-lg border border-[#222a3d]">
                <span className="text-xs text-[#869397]">Tiempo a Guardar:</span>
                <span className="text-base font-black text-[#4cd7f6] font-mono-telemetry">
                  {remainingMinutesCeil} minutos
                </span>
              </div>

              <div>
                <label className="text-xs text-[#869397] block mb-1">
                  Motivo / Observación:
                </label>
                <input
                  type="text"
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Ej: Interrupción por merienda / Vuelta más tarde"
                  className="w-full px-3 py-2 bg-[#131b2e] border border-[#2d3449] rounded text-white text-xs focus:outline-none focus:border-[#4cd7f6]"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('cancel_menu')}
                  className="flex-1 py-2 rounded-lg bg-[#222a3d] text-white text-xs font-semibold"
                >
                  Atrás
                </button>
                <button
                  type="button"
                  onClick={handleConfirmSavePending}
                  className="flex-[2] py-2.5 rounded-lg bg-[#06b6d4] hover:bg-[#0891b2] text-[#003640] text-xs font-black uppercase tracking-wider"
                >
                  Confirmar y Guardar Saldo
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
