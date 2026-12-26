import React, { useState } from 'react';
import { X, Play, Car as CarIcon, Clock, User, AlertCircle } from 'lucide-react';
import { Car, PendingCredit } from '../types';

interface AssignPendingModalProps {
  pendingCredit: PendingCredit;
  availableCars: Car[];
  onClose: () => void;
  onAssignToCar: (carId: string) => void;
}

export const AssignPendingModal: React.FC<AssignPendingModalProps> = ({
  pendingCredit,
  availableCars,
  onClose,
  onAssignToCar,
}) => {
  const [selectedCarId, setSelectedCarId] = useState<string>(
    availableCars.length > 0 ? availableCars[0].id : ''
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCarId) return;
    onAssignToCar(selectedCarId);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-lg bg-pit-panel border border-pit-line-strong rounded-xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-pit-line bg-pit-card">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-pit-accent block">
              Reasignar Tiempo Guardado
            </span>
            <h3 className="text-base font-bold text-pit-strong">
              Ticket #{pendingCredit.ticketId} • {pendingCredit.clientName}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-pit-muted hover:text-pit-strong rounded-lg hover:bg-pit-raised transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Credit Info Box */}
          <div className="p-4 bg-pit-page border border-pit-line rounded-xl flex items-center justify-between">
            <div>
              <span className="text-xs text-pit-muted flex items-center gap-1.5 mb-1">
                <User className="w-3.5 h-3.5 text-pit-accent" />
                Titular del saldo
              </span>
              <span className="text-base font-bold text-pit-strong block">
                {pendingCredit.clientName}
              </span>
              <span className="text-xs text-pit-muted">
                Original: {pendingCredit.originalCarNumber} {pendingCredit.originalCarName}
              </span>
            </div>
            <div className="text-right">
              <span className="text-xs text-pit-muted flex items-center justify-end gap-1.5 mb-1">
                <Clock className="w-3.5 h-3.5 text-pit-ok" />
                Tiempo a reanudar
              </span>
              <span className="text-2xl font-black text-pit-ok font-mono-telemetry block">
                {pendingCredit.remainingMinutes} min
              </span>
            </div>
          </div>

          {/* Car Picker */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-pit-body block mb-2">
              Seleccionar Auto Disponible en Boxes
            </label>

            {availableCars.length === 0 ? (
              <div className="p-6 bg-red-950/20 border border-red-500/30 rounded-xl text-center space-y-2">
                <AlertCircle className="w-8 h-8 text-red-400 mx-auto" />
                <p className="text-sm font-bold text-red-300">
                  No hay autos disponibles en este momento.
                </p>
                <p className="text-xs text-pit-muted">
                  Esperá que finalice una carrera en curso o habilitá un auto desde Configuración.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto pr-1">
                {availableCars.map((car) => {
                  const isSelected = selectedCarId === car.id;
                  return (
                    <div
                      key={car.id}
                      onClick={() => setSelectedCarId(car.id)}
                      className={`p-3 rounded-lg border cursor-pointer transition-all flex items-center gap-3 ${
                        isSelected
                          ? 'bg-pit-primary/15 border-pit-accent shadow-md shadow-cyan-500/10'
                          : 'bg-pit-page border-pit-line hover:border-pit-line-bright'
                      }`}
                    >
                      <div className="w-9 h-9 rounded bg-pit-card flex items-center justify-center font-mono-telemetry font-bold text-xs text-pit-accent border border-pit-line-strong">
                        {car.number}
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-bold text-pit-strong block truncate">
                          {car.name}
                        </span>
                        <span className="text-[10px] text-pit-muted block truncate">
                          {car.category} • {car.batteryVoltage || 'OK'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 rounded-lg bg-pit-raised text-pit-strong text-sm font-semibold hover:bg-pit-raised-hover transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={availableCars.length === 0 || !selectedCarId}
              className="flex-[2] py-3 px-4 rounded-lg bg-pit-ok disabled:opacity-40 disabled:cursor-not-allowed hover:bg-pit-ok-hover text-slate-950 font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              Asignar y Salir a Pista
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
