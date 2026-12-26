import React, { useEffect, useRef, useState } from 'react';
import { BellRing, Check, AlertOctagon } from 'lucide-react';
import { Car, PricingConfig } from '../types';
import { formatCurrency } from '../utils/storage';
import { getActiveBlocks, quoteAddedTime } from '../utils/pricing';

interface TimeUpModalProps {
  car: Car;
  waitingCars: Car[];
  pricing: PricingConfig;
  onDismiss: () => void;
  onOtherTime: () => void;
  onAddExtraTime: (extraMinutes: number, extraCharge: number) => void;
}

export const TimeUpModal: React.FC<TimeUpModalProps> = ({
  car,
  waitingCars,
  pricing,
  onDismiss,
  onOtherTime,
  onAddExtraTime,
}) => {
  // Con varios avisos seguidos, un doble clic no debe liberar también el auto siguiente
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 600);
    return () => clearTimeout(timer);
  }, []);

  // Al elegir, la tarjeta muestra el resultado y sale; recién entonces entra el aviso siguiente
  const [result, setResult] = useState<{ text: string; extra?: { minutes: number; price: number } } | null>(null);
  const handlersRef = useRef({ onDismiss, onAddExtraTime });
  handlersRef.current = { onDismiss, onAddExtraTime };
  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => {
      if (result.extra) handlersRef.current.onAddExtraTime(result.extra.minutes, result.extra.price);
      else handlersRef.current.onDismiss();
    }, 1000);
    return () => clearTimeout(timer);
  }, [result]);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in zoom-in-95 duration-200">
      <div
        className={`relative w-full max-w-md bg-pit-card border-2 rounded-2xl shadow-[0_0_50px_rgba(239,68,68,0.5)] overflow-hidden text-center p-6 space-y-5 animate-pulse-border-red ${
          result ? 'border-emerald-500 animate-timeup-exit' : 'border-red-500 animate-timeup-enter'
        }`}
      >
        {result && (
          <div role="status" className="absolute inset-0 z-10 bg-pit-card flex flex-col items-center justify-center gap-3 p-6">
            <div className="w-24 h-24 rounded-full bg-pit-ok flex items-center justify-center animate-timeup-check">
              <Check className="w-14 h-14 stroke-[3] text-slate-950" />
            </div>
            <p className="text-2xl font-black text-pit-strong font-heading">{result.text}</p>
            {waitingCars.length > 0 && (
              <p className="text-base font-bold text-amber-400">Sigue otro aviso: {waitingCars[0].number}</p>
            )}
          </div>
        )}
        {/* Animated Alarm Icon */}
        <div className="w-20 h-20 mx-auto rounded-full bg-red-500/20 border-2 border-red-500 flex items-center justify-center animate-bounce">
          <BellRing className="w-10 h-10 text-red-500 animate-pulse" />
        </div>

        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/20 text-red-400 text-xs font-black uppercase tracking-wider mb-2">
            <AlertOctagon className="w-3.5 h-3.5" />
            Bandera a Cuadros
          </div>
          <h2 className="text-2xl font-black text-pit-strong font-heading tracking-tight">
            {car.number} {car.name}
          </h2>
          <p className="text-lg font-extrabold text-red-400 mt-1 uppercase">
            ¡Tiempo Finalizado!
          </p>
        </div>

        {car.currentRental && (
          <div className="p-3.5 bg-pit-page rounded-xl border border-pit-line text-sm text-left space-y-1">
            <div className="flex justify-between">
              <span className="text-pit-muted">Piloto:</span>
              <span className="font-bold text-pit-strong">{car.currentRental.clientName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-pit-muted">Tiempo de Carrera:</span>
              <span className="font-bold text-pit-strong font-mono-telemetry">{car.currentRental.totalMinutes} min</span>
            </div>
            <div className="flex justify-between">
              <span className="text-pit-muted">Transponder:</span>
              <span className="text-pit-accent font-mono-telemetry">{car.transponderId || 'TX-PIT'}</span>
            </div>
          </div>
        )}

        {waitingCars.length > 0 && (
          <p className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/40 text-sm font-bold text-amber-400">
            También terminó: {waitingCars.map((c) => `${c.number} ${c.name}`).join(', ')}
          </p>
        )}

        <div className="space-y-2 pt-2">
          <button
            type="button"
            onClick={() => setResult({ text: `${car.number} liberado` })}
            disabled={!ready}
            className="w-full py-3.5 px-4 rounded-xl bg-pit-ok hover:bg-pit-ok-hover text-slate-950 font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 transition-all"
          >
            <Check className="w-5 h-5 stroke-[3]" />
            Confirmar y Liberar {car.number}
          </button>

          <div className="grid grid-cols-2 gap-2">
            {car.currentRental && getActiveBlocks(pricing).map(({ minutes }) => {
              const price = quoteAddedTime(pricing, car.currentRental!, minutes);
              return (
              <button
                key={minutes}
                type="button"
                onClick={() => setResult({ text: `+${minutes} minutos para ${car.number}`, extra: { minutes, price } })}
                disabled={!ready}
                className="py-2.5 px-4 rounded-xl bg-pit-raised hover:bg-pit-raised-hover text-pit-accent font-bold text-sm transition-colors"
              >
                +{minutes} min
                <span className="block text-xs text-pit-strong font-mono-telemetry">Cobrar {formatCurrency(price)}</span>
              </button>
              );
            })}
            <button
              type="button"
              onClick={onOtherTime}
              disabled={!ready}
              className="col-span-2 py-2.5 px-4 rounded-xl bg-pit-raised hover:bg-pit-raised-hover text-pit-accent font-bold text-sm transition-colors"
            >
              Otro tiempo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
