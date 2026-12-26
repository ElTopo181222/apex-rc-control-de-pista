import React from 'react';
import { BellRing, Check, Plus, AlertOctagon } from 'lucide-react';
import { Car } from '../types';

interface TimeUpModalProps {
  car: Car;
  onDismiss: () => void;
  onAddExtraTime: (extraMinutes: number) => void;
}

export const TimeUpModal: React.FC<TimeUpModalProps> = ({
  car,
  onDismiss,
  onAddExtraTime,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in zoom-in-95 duration-200">
      <div className="w-full max-w-md bg-[#131b2e] border-2 border-red-500 rounded-2xl shadow-[0_0_50px_rgba(239,68,68,0.5)] overflow-hidden text-center p-6 space-y-5 animate-pulse-border-red">
        {/* Animated Alarm Icon */}
        <div className="w-20 h-20 mx-auto rounded-full bg-red-500/20 border-2 border-red-500 flex items-center justify-center animate-bounce">
          <BellRing className="w-10 h-10 text-red-500 animate-pulse" />
        </div>

        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/20 text-red-400 text-xs font-black uppercase tracking-wider mb-2">
            <AlertOctagon className="w-3.5 h-3.5" />
            Bandera a Cuadros
          </div>
          <h2 className="text-2xl font-black text-white font-heading tracking-tight">
            {car.number} {car.name}
          </h2>
          <p className="text-lg font-extrabold text-red-400 mt-1 uppercase">
            ¡Tiempo Finalizado!
          </p>
        </div>

        {car.currentRental && (
          <div className="p-3.5 bg-[#0b1326] rounded-xl border border-[#222a3d] text-sm text-left space-y-1">
            <div className="flex justify-between">
              <span className="text-[#869397]">Piloto:</span>
              <span className="font-bold text-white">{car.currentRental.clientName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#869397]">Tiempo de Carrera:</span>
              <span className="font-bold text-white font-mono-telemetry">{car.currentRental.totalMinutes} min</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#869397]">Transponder:</span>
              <span className="text-[#4cd7f6] font-mono-telemetry">{car.transponderId || 'TX-PIT'}</span>
            </div>
          </div>
        )}

        <div className="space-y-2 pt-2">
          <button
            type="button"
            onClick={onDismiss}
            className="w-full py-3.5 px-4 rounded-xl bg-[#10b981] hover:bg-[#059669] text-slate-950 font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 transition-all"
          >
            <Check className="w-5 h-5 stroke-[3]" />
            Confirmar y Liberar a Boxes
          </button>

          <button
            type="button"
            onClick={() => onAddExtraTime(10)}
            className="w-full py-2.5 px-4 rounded-xl bg-[#222a3d] hover:bg-[#2d3449] text-[#4cd7f6] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Agregar +10 Minutos Extra
          </button>
        </div>
      </div>
    </div>
  );
};
