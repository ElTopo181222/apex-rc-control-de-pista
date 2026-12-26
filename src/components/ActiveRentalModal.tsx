import React, { useState } from 'react';
import { X, Plus, User, Clock, AlertTriangle, Bookmark, CheckCircle2, DollarSign } from 'lucide-react';
import { Car, ActiveRental, PricingConfig } from '../types';
import { formatCurrency, formatTimeHours } from '../utils/storage';
import { getActiveBlocks, getPerMinute, quoteAddedTime } from '../utils/pricing';

interface ActiveRentalModalProps {
  car: Car;
  rental: ActiveRental;
  pricing: PricingConfig;
  initialTab: 'info' | 'add_time';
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
  pricing,
  initialTab,
  remainingSeconds,
  onClose,
  onAddExtraTime,
  onSaveRemainingAndRelease,
  onCancelDefinitive,
  onFinishNormal,
}) => {
  const [activeTab, setActiveTab] = useState<'info' | 'add_time' | 'cancel_menu' | 'save_pending'>(initialTab);
  const [extraMinsInput, setExtraMinsInput] = useState<number>(getActiveBlocks(pricing)[0]?.minutes ?? 10);
  const [chargeExtra, setChargeExtra] = useState<boolean>(true);
  const [customCharge, setCustomCharge] = useState<string | null>(null); // null = precio calculado
  const extraCharge = !chargeExtra
    ? 0
    : customCharge === null
    ? quoteAddedTime(pricing, rental, extraMinsInput)
    : Math.max(0, Math.round(Number(customCharge) || 0));
  const selectExtraMinutes = (minutes: number) => {
    setExtraMinsInput(minutes);
    setCustomCharge(null);
  };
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
    onAddExtraTime(extraMinsInput, extraCharge);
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
      <div className="w-full max-w-lg bg-pit-panel border border-pit-line-strong rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-pit-line bg-pit-card">
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 text-xs font-black tracking-wider bg-pit-danger text-white rounded font-mono-telemetry animate-pulse">
              EN PISTA {car.number}
            </span>
            <div>
              <h3 className="text-base font-bold text-pit-strong tracking-wide">{car.name}</h3>
              <p className="text-xs text-pit-muted">{car.category} • {car.channelRf}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-pit-muted hover:text-pit-strong rounded-lg hover:bg-pit-raised transition-colors"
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
              : 'bg-pit-page border-pit-line'
          }`}>
            <span className="text-xs uppercase tracking-widest font-bold text-pit-muted block mb-1">
              {remainingSeconds <= 0 ? '¡CARRERA FINALIZADA!' : 'TIEMPO RESTANTE DE TURNO'}
            </span>
            <div className={`text-5xl sm:text-6xl font-black font-mono-telemetry tracking-tight ${
              remainingSeconds <= 60 ? 'text-red-400 animate-pulse' : 'text-pit-accent'
            }`}>
              {formatSecondsToClock(remainingSeconds)}
            </div>

            <div className="mt-4 pt-3 border-t border-pit-line flex items-center justify-around text-xs">
              <div>
                <span className="text-pit-muted block">Piloto</span>
                <span className="font-bold text-pit-strong text-sm">{rental.clientName}</span>
              </div>
              <div className="w-[1px] h-6 bg-pit-raised" />
              <div>
                <span className="text-pit-muted block">Inicio</span>
                <span className="font-bold text-pit-strong font-mono-telemetry">{formatTimeHours(rental.startTime)}</span>
              </div>
              <div className="w-[1px] h-6 bg-pit-raised" />
              <div>
                <span className="text-pit-muted block">Total</span>
                <span className="font-bold text-pit-strong font-mono-telemetry">{rental.totalMinutes} min</span>
              </div>
              <div className="w-[1px] h-6 bg-pit-raised" />
              <div>
                <span className="text-pit-muted block">Cobrado</span>
                <span className="font-bold text-pit-ok font-mono-telemetry">{formatCurrency(rental.pricePaid)}</span>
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
                  className="py-3 px-4 rounded-lg bg-pit-primary/15 border border-pit-accent/40 text-pit-accent hover:bg-pit-primary/25 text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Agregar Tiempo Extra
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('cancel_menu')}
                  className="py-3 px-4 rounded-lg bg-pit-danger/15 border border-pit-danger/40 text-pit-danger-soft hover:bg-pit-danger/25 text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <AlertTriangle className="w-4 h-4" />
                  Cancelar / Pausar
                </button>
              </div>

              <button
                type="button"
                onClick={onFinishNormal}
                className="w-full py-3 px-4 rounded-lg bg-pit-ok hover:bg-pit-ok-hover text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
                Finalizar Tanda y Liberar Auto a Boxes
              </button>
            </div>
          )}

          {/* TAB: ADD TIME */}
          {activeTab === 'add_time' && (
            <div className="p-4 bg-pit-page border border-pit-line-strong rounded-xl space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-pit-strong flex items-center gap-2">
                  <Plus className="w-4 h-4 text-pit-accent" />
                  Extender Tiempo de Carrera
                </h4>
                <button
                  type="button"
                  onClick={() => setActiveTab('info')}
                  className="text-xs text-pit-muted hover:text-pit-strong"
                >
                  Volver
                </button>
              </div>

              {/* Preset buttons */}
              <div className="grid grid-cols-2 gap-2">
                {getActiveBlocks(pricing).map(({ minutes: mins }) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => selectExtraMinutes(mins)}
                    className={`py-2 text-xs font-bold rounded border transition-colors ${
                      extraMinsInput === mins
                        ? 'bg-pit-primary text-pit-on-primary border-pit-accent'
                        : 'bg-pit-panel text-pit-strong border-pit-line-strong hover:bg-pit-raised'
                    }`}
                  >
                    +{mins} min
                    <span className="block font-mono-telemetry">{formatCurrency(quoteAddedTime(pricing, rental, mins))}</span>
                  </button>
                ))}
              </div>

              {/* Custom input */}
              <div>
                <label className="text-xs text-pit-muted block mb-1">
                  Otra cantidad de minutos ({formatCurrency(Math.round(getPerMinute(pricing)))} por minuto):
                </label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={extraMinsInput}
                  onChange={(e) => selectExtraMinutes(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="w-full px-3 py-2 bg-pit-card border border-pit-line-strong rounded text-pit-strong text-sm font-bold font-mono-telemetry focus:outline-none focus:border-pit-accent"
                />
              </div>

              {/* Toggle charge */}
              <div className="flex items-center justify-between p-3 bg-pit-card rounded-lg border border-pit-line">
                <div className="text-xs">
                  <span className="font-bold text-pit-strong block">Cobrar adicional</span>
                  <span className="text-pit-muted">
                    {chargeExtra ? `Diferencia por ${rental.totalMinutes + extraMinsInput} min en total` : 'Sin cargo adicional ($ 0)'}
                  </span>
                </div>
                {chargeExtra && (
                  <div className="ml-auto mr-3 flex items-center gap-1.5 text-sm font-bold text-pit-strong">
                    $
                    <input
                      type="number"
                      min={0}
                      step={1}
                      aria-label="Monto a cobrar"
                      value={customCharge ?? extraCharge}
                      onChange={(e) => setCustomCharge(e.target.value)}
                      className="w-28 px-2 py-1.5 bg-pit-page border border-pit-line-strong rounded text-pit-strong text-sm font-bold font-mono-telemetry focus:outline-none focus:border-pit-accent"
                    />
                  </div>
                )}
                <input
                  type="checkbox"
                  checked={chargeExtra}
                  onChange={(e) => setChargeExtra(e.target.checked)}
                  className="w-4 h-4 accent-pit-primary cursor-pointer"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('info')}
                  className="flex-1 py-2 rounded-lg bg-pit-raised text-pit-strong text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleConfirmAddTime}
                  className="flex-[2] py-2 rounded-lg bg-pit-primary hover:bg-pit-primary-hover text-pit-on-primary text-xs font-black uppercase tracking-wide"
                >
                  Confirmar +{extraMinsInput} min • {formatCurrency(extraCharge)}
                </button>
              </div>
            </div>
          )}

          {/* TAB: CANCEL / PAUSE OPTIONS */}
          {activeTab === 'cancel_menu' && (
            <div className="p-4 bg-pit-page border border-pit-line-strong rounded-xl space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-pit-strong flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-pit-hot" />
                  Opciones de Cancelación / Pausa
                </h4>
                <button
                  type="button"
                  onClick={() => setActiveTab('info')}
                  className="text-xs text-pit-muted hover:text-pit-strong"
                >
                  Volver
                </button>
              </div>

              <p className="text-xs text-pit-muted">
                Seleccioná qué querés hacer con el turno en curso:
              </p>

              {/* Option A: Guardar tiempo restante en Pendientes */}
              <button
                type="button"
                onClick={() => setActiveTab('save_pending')}
                className="w-full p-3.5 bg-pit-panel hover:bg-pit-raised border border-pit-primary/40 hover:border-pit-primary rounded-lg text-left transition-all group"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-pit-accent group-hover:underline flex items-center gap-1.5">
                    <Bookmark className="w-3.5 h-3.5" />
                    (A) Guardar tiempo restante a nombre de cliente
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded bg-pit-primary/20 text-pit-accent font-mono-telemetry font-bold">
                    {remainingMinutesCeil} min restantes
                  </span>
                </div>
                <p className="text-[11px] text-pit-muted">
                  El auto vuelve inmediatamente a "Disponible" y el tiempo no consumido se guarda en la sección <strong>Pendientes</strong> para reasignarlo después.
                </p>
              </button>

              {/* Option B: Cancelar definitivamente cobrando precio completo */}
              <button
                type="button"
                onClick={onCancelDefinitive}
                className="w-full p-3.5 bg-pit-panel hover:bg-red-950/30 border border-pit-danger/40 hover:border-pit-danger rounded-lg text-left transition-all group"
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
                <p className="text-[11px] text-pit-muted">
                  Cierra la sesión de inmediato, libera el auto y registra el ingreso completo en Historial y Recaudación.
                </p>
              </button>
            </div>
          )}

          {/* TAB: SAVE PENDING STEP */}
          {activeTab === 'save_pending' && (
            <div className="p-4 bg-pit-page border border-pit-primary/50 rounded-xl space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-pit-strong flex items-center gap-2">
                  <Bookmark className="w-4 h-4 text-pit-accent" />
                  Guardar en Pendientes
                </h4>
                <button
                  type="button"
                  onClick={() => setActiveTab('cancel_menu')}
                  className="text-xs text-pit-muted hover:text-pit-strong"
                >
                  Volver
                </button>
              </div>

              <div>
                <label className="text-xs text-pit-muted block mb-1">
                  Nombre del Cliente / Titular:
                </label>
                <input
                  type="text"
                  required
                  value={clientNameForPending}
                  onChange={(e) => setClientNameForPending(e.target.value)}
                  className="w-full px-3 py-2 bg-pit-card border border-pit-line-strong rounded text-pit-strong text-sm font-bold focus:outline-none focus:border-pit-accent"
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-pit-card rounded-lg border border-pit-line">
                <span className="text-xs text-pit-muted">Tiempo a Guardar:</span>
                <span className="text-base font-black text-pit-accent font-mono-telemetry">
                  {remainingMinutesCeil} minutos
                </span>
              </div>

              <div>
                <label className="text-xs text-pit-muted block mb-1">
                  Motivo / Observación:
                </label>
                <input
                  type="text"
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Ej: Interrupción por merienda / Vuelta más tarde"
                  className="w-full px-3 py-2 bg-pit-card border border-pit-line-strong rounded text-pit-strong text-xs focus:outline-none focus:border-pit-accent"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('cancel_menu')}
                  className="flex-1 py-2 rounded-lg bg-pit-raised text-pit-strong text-xs font-semibold"
                >
                  Atrás
                </button>
                <button
                  type="button"
                  onClick={handleConfirmSavePending}
                  className="flex-[2] py-2.5 rounded-lg bg-pit-primary hover:bg-pit-primary-hover text-pit-on-primary text-xs font-black uppercase tracking-wider"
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
