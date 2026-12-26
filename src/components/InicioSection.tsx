import React, { useState } from 'react';
import { Play, Pause, Plus, Clock, AlertTriangle, User, Search, ShieldAlert, Sparkles } from 'lucide-react';
import { Car, ActiveRental } from '../types';
import { formatTimeHours } from '../utils/storage';
import { getRemainingMs } from '../utils/rental';

interface InicioSectionProps {
  cars: Car[];
  currentTime: number;
  trackPaused: boolean;
  onToggleTrackPause: () => void;
  onSelectAvailableCar: (car: Car) => void;
  onSelectActiveCar: (car: Car) => void;
  onQuickAddTime: (car: Car, minutes: number) => void;
  onOpenPendingSection: () => void;
  pendingCreditsCount: number;
}

export const InicioSection: React.FC<InicioSectionProps> = ({
  cars,
  currentTime,
  trackPaused,
  onToggleTrackPause,
  onSelectAvailableCar,
  onSelectActiveCar,
  onQuickAddTime,
  onOpenPendingSection,
  pendingCreditsCount,
}) => {
  const [filter, setFilter] = useState<'all' | 'disponible' | 'ocupado' | 'mantenimiento'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCars = cars.filter((car) => {
    const matchesFilter = filter === 'all' ? true : car.status === filter;
    const matchesSearch =
      car.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      car.number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      car.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (car.currentRental?.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);
    return matchesFilter && matchesSearch;
  });

  const totalCount = cars.length;
  const availableCount = cars.filter((c) => c.status === 'disponible').length;
  const occupiedCount = cars.filter((c) => c.status === 'ocupado').length;
  const maintCount = cars.filter((c) => c.status === 'mantenimiento').length;

  const getRemainingSeconds = (rental: ActiveRental | null) => {
    if (!rental) return 0;
    const diffMs = getRemainingMs(rental, currentTime);
    return Math.max(0, Math.floor(diffMs / 1000));
  };

  const formatCountdown = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Filter & Search bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-pit-card border border-pit-line rounded-xl">
        {/* Status Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              filter === 'all'
                ? 'bg-pit-primary text-pit-on-primary shadow'
                : 'bg-pit-panel text-pit-muted hover:text-pit-strong hover:bg-pit-raised'
            }`}
          >
            Todos ({totalCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter('disponible')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap ${
              filter === 'disponible'
                ? 'bg-pit-ok text-slate-950 shadow'
                : 'bg-pit-panel text-emerald-400 hover:bg-pit-raised'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            Disponibles ({availableCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter('ocupado')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap ${
              filter === 'ocupado'
                ? 'bg-pit-danger text-white shadow'
                : 'bg-pit-panel text-red-400 hover:bg-pit-raised'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            En Pista ({occupiedCount})
          </button>
          {maintCount > 0 && (
            <button
              type="button"
              onClick={() => setFilter('mantenimiento')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap ${
                filter === 'mantenimiento'
                  ? 'bg-pit-warn text-slate-950 shadow'
                  : 'bg-pit-panel text-amber-400 hover:bg-pit-raised'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              Taller / Boxes ({maintCount})
            </button>
          )}
        </div>

        {/* Search & Pending Alert */}
        <div className="flex items-center gap-3">
          {occupiedCount > 0 && (
            <button
              type="button"
              onClick={onToggleTrackPause}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap ${
                trackPaused ? 'bg-pit-ok hover:bg-pit-ok-hover text-slate-950' : 'bg-pit-raised hover:bg-pit-raised-hover text-pit-strong'
              }`}
            >
              {trackPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              {trackPaused ? 'Reanudar pista' : 'Pausar pista'}
            </button>
          )}
          {pendingCreditsCount > 0 && (
            <button
              type="button"
              onClick={onOpenPendingSection}
              className="px-3 py-1.5 bg-pit-hot/15 hover:bg-pit-hot/25 border border-pit-hot/40 text-pit-hot-soft rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-pit-hot" />
              {pendingCreditsCount} saldos pendientes
            </button>
          )}

          <div className="relative w-full md:w-56">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-pit-muted" />
            <input
              type="text"
              placeholder="Buscar auto o piloto..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-pit-page border border-pit-line-strong rounded-lg text-xs text-pit-strong placeholder-pit-faint focus:outline-none focus:border-pit-accent"
            />
          </div>
        </div>
      </div>

      {trackPaused && (
        <p className="p-3 text-center text-sm font-bold text-amber-400 bg-amber-500/10 border border-amber-500/40 rounded-xl">
          Pista pausada: los tiempos están detenidos. Los turnos que inicies ahora arrancan al reanudar.
        </p>
      )}

      {cars.length === 0 && (
        <p className="p-8 text-center text-sm text-pit-muted border border-dashed border-pit-line-strong rounded-xl">
          Todavía no hay autos cargados. Agregalos desde Configuración.
        </p>
      )}

      {/* Grid of Car Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredCars.map((car) => {
          const isOccupied = car.status === 'ocupado' && car.currentRental;
          const isMaint = car.status === 'mantenimiento';
          const remainingSecs = isOccupied ? getRemainingSeconds(car.currentRental) : 0;
          const isCriticalTime = isOccupied && remainingSecs <= 60;
          const isTimeUp = isOccupied && remainingSecs <= 0;

          // Progress percentage
          let progressPercent = 0;
          if (isOccupied && car.currentRental) {
            const totalSecs = car.currentRental.totalMinutes * 60;
            const elapsed = totalSecs - remainingSecs;
            progressPercent = Math.min(100, Math.max(0, (elapsed / totalSecs) * 100));
          }

          return (
            <div
              key={car.id}
              className={`rounded-xl border transition-all relative overflow-hidden flex flex-col justify-between ${
                isOccupied
                  ? isCriticalTime
                    ? 'bg-pit-critical border-red-500 shadow-lg shadow-red-500/20'
                    : 'bg-pit-panel border-pit-line-hot shadow-md hover:border-pit-hot/70'
                  : isMaint
                  ? 'bg-pit-maint border-pit-line-warn opacity-80'
                  : 'bg-pit-panel border-pit-line hover:border-pit-primary/60 hover:shadow-lg hover:shadow-cyan-500/5'
              }`}
            >
              {/* Top Accent Indicator Stripe */}
              <div
                className={`h-1 w-full ${
                  isOccupied
                    ? isCriticalTime
                      ? 'bg-red-500 animate-pulse'
                      : 'bg-pit-hot'
                    : isMaint
                    ? 'bg-amber-500'
                    : 'bg-pit-ok'
                }`}
              />

              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                {/* Header: Number, Name, Status Badge */}
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-black font-mono-telemetry text-pit-strong tracking-tight">
                        {car.number}
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-pit-strong leading-tight">
                          {car.name}
                        </h3>
                        <span className="text-[11px] text-pit-muted font-medium block">
                          {car.category}
                        </span>
                      </div>
                    </div>

                    {/* Status Pill */}
                    <div>
                      {isOccupied ? (
                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                          isCriticalTime
                            ? 'bg-red-500/20 text-red-400 border border-red-500/40 animate-pulse'
                            : 'bg-pit-hot/20 text-pit-hot-soft border border-pit-hot/40'
                        }`}>
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                          En Pista
                        </span>
                      ) : isMaint ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-400 border border-amber-500/40">
                          Taller
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          Disponible
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Body Area */}
                {isOccupied && car.currentRental ? (
                  <div
                    onClick={() => onSelectActiveCar(car)}
                    className="p-3 bg-pit-page border border-pit-line hover:border-pit-accent/40 rounded-lg cursor-pointer transition-colors space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-pit-muted flex items-center gap-1">
                        <User className="w-3 h-3 text-pit-accent" />
                        <strong className="text-pit-strong font-semibold truncate max-w-[130px]">
                          {car.currentRental.clientName}
                        </strong>
                      </span>
                      <span className="text-[10px] text-pit-muted font-mono-telemetry">
                        Ini: {formatTimeHours(car.currentRental.startTime)}
                      </span>
                    </div>

                    {/* Countdown Display */}
                    <div className="text-center py-1">
                      <span className={`text-3xl font-black font-mono-telemetry tracking-tight ${
                        isTimeUp
                          ? 'text-red-500 animate-pulse'
                          : isCriticalTime
                          ? 'text-red-400'
                          : 'text-pit-accent'
                      }`}>
                        {formatCountdown(remainingSecs)}
                      </span>
                      <span className="block text-[9px] uppercase tracking-wider text-pit-muted font-bold mt-0.5">
                        {isTimeUp ? '¡TIEMPO AGOTADO!' : car.currentRental.pausedAt != null ? 'En pausa' : 'Tiempo Restante'}
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full h-1.5 bg-pit-panel rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-1000 ${
                          isCriticalTime ? 'bg-red-500' : 'bg-pit-primary'
                        }`}
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>
                ) : isMaint ? (
                  <div className="p-3 bg-pit-page rounded-lg border border-pit-line text-xs text-pit-muted space-y-1">
                    <div className="flex items-center gap-1.5 text-amber-400 font-bold">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Auto en mantenimiento
                    </div>
                    <p className="text-[11px] text-pit-muted line-clamp-2">
                      {car.maintenanceNote || 'Revisión técnica preventiva de chasis y transmisión.'}
                    </p>
                  </div>
                ) : (
                  <div
                    onClick={() => onSelectAvailableCar(car)}
                    className="p-3.5 bg-pit-page border border-dashed border-pit-line-strong hover:border-pit-ok rounded-lg cursor-pointer transition-all flex flex-col items-center justify-center text-center group"
                  >
                    <div className="w-8 h-8 rounded-full bg-emerald-500/15 group-hover:bg-emerald-500/25 flex items-center justify-center text-emerald-400 mb-1 transition-colors">
                      <Play className="w-4 h-4 fill-emerald-400" />
                    </div>
                    <span className="text-xs font-bold text-pit-strong group-hover:text-emerald-300">
                      Iniciar Alquiler
                    </span>
                    <span className="text-[10px] text-pit-muted">
                      Tocar para elegir tiempo y cobrar
                    </span>
                  </div>
                )}
              </div>

              {/* Bottom Quick-Action Bar */}
              <div className="px-3 py-2 bg-pit-card border-t border-pit-line flex items-center gap-2">
                {isOccupied ? (
                  <>
                    <button
                      type="button"
                      onClick={() => onQuickAddTime(car, 10)}
                      className="flex-1 py-1 px-2 rounded bg-pit-raised hover:bg-pit-raised-hover text-pit-accent text-[11px] font-bold flex items-center justify-center gap-1 transition-colors"
                      title="Agregar 10 min al turno"
                    >
                      <Plus className="w-3 h-3" />
                      +10m
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectActiveCar(car)}
                      className="flex-1 py-1 px-2 rounded bg-pit-hot/20 hover:bg-pit-hot/30 border border-pit-hot/30 text-pit-hot-soft text-[11px] font-bold flex items-center justify-center gap-1 transition-colors"
                    >
                      Opciones
                    </button>
                  </>
                ) : isMaint ? (
                  <button
                    type="button"
                    onClick={() => onSelectAvailableCar(car)}
                    className="w-full py-1 px-2 rounded bg-pit-raised hover:bg-pit-raised-hover text-amber-400 text-[11px] font-bold flex items-center justify-center gap-1 transition-colors"
                  >
                    Ver en Configuración
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSelectAvailableCar(car)}
                    className="w-full py-1.5 px-3 rounded bg-pit-ok hover:bg-pit-ok-hover text-slate-950 text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 shadow transition-all"
                  >
                    <Play className="w-3.5 h-3.5 fill-slate-950" />
                    Alquilar Auto
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
