import React, { useState } from 'react';
import { X, Play, Clock, CreditCard, Banknote, Sparkles, User, ArrowRightLeft, ShieldCheck, Tag } from 'lucide-react';
import { Car, PaymentMethod, PricingConfig, PromoPackage } from '../types';
import { formatCurrency } from '../utils/storage';
import { BlockMinutes, getActiveBlocks, quoteRental } from '../utils/pricing';

interface RentCarModalProps {
  car: Car;
  pricing: PricingConfig;
  promos: PromoPackage[];
  otherAvailableCars: Car[];
  operatorName?: string;
  onClose: () => void;
  onConfirm: (data: {
    clientName: string;
    minutes: number;
    price: number;
    paymentMethod: PaymentMethod;
    notes?: string;
    extraCarIds?: string[];
  }) => void;
  pendingCount?: number;
  onOpenPendingSelector?: () => void;
}

export const RentCarModal: React.FC<RentCarModalProps> = ({
  car,
  pricing,
  promos,
  otherAvailableCars,
  operatorName,
  onClose,
  onConfirm,
  pendingCount = 0,
  onOpenPendingSelector,
}) => {
  const [selectedDuration, setSelectedDuration] = useState<number>(() => (pricing[30] > 0 ? 30 : getActiveBlocks(pricing)[0]?.minutes ?? 30));
  const [mode, setMode] = useState<'standard' | 'custom' | 'promo'>('standard');
  const [customMinutes, setCustomMinutes] = useState<string>('20');
  const [selectedPromo, setSelectedPromo] = useState<PromoPackage | null>(null);
  const [clientName, setClientName] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Efectivo');
  const [notes, setNotes] = useState<string>('');

  const [extraCarIds, setExtraCarIds] = useState<string[]>([]);

  const extraCarsNeeded = mode === 'promo' && selectedPromo ? selectedPromo.carCount - 1 : 0;
  const canSubmit =
    mode === 'promo'
      ? selectedPromo !== null && extraCarIds.length === extraCarsNeeded
      : mode === 'custom' || getActiveBlocks(pricing).length > 0;

  const selectPromo = (promo: PromoPackage | null) => {
    setSelectedPromo(promo);
    setExtraCarIds(promo ? otherAvailableCars.slice(0, promo.carCount - 1).map((c) => c.id) : []);
  };

  const toggleExtraCar = (id: string) => {
    if (extraCarIds.includes(id)) setExtraCarIds(extraCarIds.filter((c) => c !== id));
    else if (extraCarIds.length < extraCarsNeeded) setExtraCarIds([...extraCarIds, id]);
  };

  // Calculate price
  let totalPrice = 0;
  let finalMinutes = 30;

  if (mode === 'standard') {
    finalMinutes = selectedDuration;
    totalPrice = pricing[selectedDuration as BlockMinutes] || 0;
  } else if (mode === 'custom') {
    const mins = Math.max(1, parseInt(customMinutes, 10) || 15);
    finalMinutes = mins;
    totalPrice = quoteRental(pricing, mins);
  } else if (mode === 'promo' && selectedPromo) {
    finalMinutes = selectedPromo.durationMinutes;
    totalPrice = selectedPromo.price;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    const finalClient = clientName.trim() || `Piloto ${car.number}`;
    onConfirm({
      clientName: finalClient,
      minutes: finalMinutes,
      price: totalPrice,
      paymentMethod,
      notes: mode === 'promo' && selectedPromo ? `Promo: ${selectedPromo.title}` : notes,
      extraCarIds: mode === 'promo' ? extraCarIds : [],
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-lg bg-pit-panel border border-pit-line-strong rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-pit-line bg-pit-card">
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 text-xs font-black tracking-wider bg-pit-primary text-pit-on-primary rounded font-mono-telemetry">
              {car.number}
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-pit-strong tracking-wide">
                  {car.name}
                </h3>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-semibold border border-emerald-500/30">
                  Listo para Pista
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-pit-muted font-medium">
                <span>{car.category}</span>
                {operatorName && (
                  <>
                    <span>•</span>
                    <span className="text-pit-accent flex items-center gap-1">
                      <User className="w-3 h-3" />
                      Op: {operatorName}
                    </span>
                  </>
                )}
              </div>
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
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Driver Name & Pending quick-assign */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-pit-body flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-pit-accent" />
                Nombre del Piloto / Cliente
              </label>
              {pendingCount > 0 && onOpenPendingSelector && (
                <button
                  type="button"
                  onClick={onOpenPendingSelector}
                  className="text-xs text-pit-accent hover:underline font-semibold flex items-center gap-1"
                >
                  <Sparkles className="w-3 h-3" />
                  Asignar de Pendientes ({pendingCount} en espera)
                </button>
              )}
            </div>
            <input
              type="text"
              required
              placeholder="Ej: Nicolás Rossi o Familia Gómez"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-pit-page border border-pit-line-strong rounded-lg text-pit-strong placeholder-pit-faint text-sm focus:outline-none focus:border-pit-accent transition-colors"
            />
          </div>

          {/* Mode Selector Tabs */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold uppercase tracking-wider text-pit-body flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-pit-accent" />
                Duración del Turno
              </label>
              <div className="flex gap-1 text-xs">
                <button
                  type="button"
                  onClick={() => { setMode('standard'); setSelectedPromo(null); }}
                  className={`px-2 py-1 rounded transition-colors ${
                    mode === 'standard' ? 'bg-pit-primary text-pit-on-primary font-bold' : 'text-pit-muted hover:text-pit-strong'
                  }`}
                >
                  Estándar
                </button>
                <button
                  type="button"
                  onClick={() => { setMode('custom'); setSelectedPromo(null); }}
                  className={`px-2 py-1 rounded transition-colors ${
                    mode === 'custom' ? 'bg-pit-primary text-pit-on-primary font-bold' : 'text-pit-muted hover:text-pit-strong'
                  }`}
                >
                  Otro Tiempo
                </button>
                <button
                  type="button"
                  onClick={() => { setMode('promo'); if (!selectedPromo) selectPromo(promos[0] ?? null); }}
                  className={`px-2 py-1 rounded transition-colors flex items-center gap-1 ${
                    mode === 'promo' ? 'bg-pit-hot text-pit-on-hot-soft font-bold' : 'text-pit-muted hover:text-pit-strong'
                  }`}
                >
                  <Tag className="w-3 h-3" />
                  Promos
                </button>
              </div>
            </div>

            {/* Standard Presets Grid */}
            {mode === 'standard' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {getActiveBlocks(pricing).length === 0 && (
                  <p className="col-span-full text-sm text-pit-muted">No hay precios cargados. Agregalos desde Configuración.</p>
                )}
                {getActiveBlocks(pricing).map(({ minutes: mins, price }) => {
                  const isSelected = selectedDuration === mins;
                  return (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setSelectedDuration(mins)}
                      className={`relative flex flex-col items-center justify-center p-3 rounded-lg border transition-all ${
                        isSelected
                          ? 'bg-pit-primary text-pit-on-primary border-pit-accent shadow-lg shadow-pit-primary/20'
                          : 'bg-pit-page text-pit-body border-pit-line-strong hover:border-pit-accent/50 hover:bg-pit-card'
                      }`}
                    >
                      {mins === 30 && (
                        <span className="absolute -top-2.5 bg-pit-hot text-pit-on-hot text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded shadow">
                          Popular
                        </span>
                      )}
                      <span className="text-base font-extrabold font-heading">
                        {mins === 60 ? '1 HORA' : `${mins} MIN`}
                      </span>
                      <span className={`text-xs font-semibold mt-1 font-mono-telemetry ${isSelected ? 'text-pit-on-primary-soft' : 'text-pit-accent'}`}>
                        {formatCurrency(price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Custom Minutes Input */}
            {mode === 'custom' && (
              <div className="p-4 bg-pit-page border border-pit-line-strong rounded-lg space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <label className="text-xs text-pit-muted block mb-1">
                      Minutos personalizados:
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={360}
                      step={1}
                      value={customMinutes}
                      onChange={(e) => setCustomMinutes(e.target.value)}
                      className="w-full px-3 py-2 bg-pit-card border border-pit-line-strong rounded text-pit-strong text-lg font-bold font-mono-telemetry focus:outline-none focus:border-pit-accent"
                    />
                  </div>
                  <div className="flex gap-1.5 pt-5">
                    {[10, 20, 40, 90].map((quick) => (
                      <button
                        key={quick}
                        type="button"
                        onClick={() => setCustomMinutes(String(quick))}
                        className="px-2.5 py-1.5 text-xs bg-pit-raised text-pit-body hover:bg-pit-primary hover:text-pit-on-primary font-semibold rounded transition-colors"
                      >
                        {quick}m
                      </button>
                    ))}
                  </div>
                </div>
                <p className="text-[11px] text-pit-muted">
                  Se cobra el bloque que cubre esos minutos. Si supera el bloque más largo, se suma el tiempo extra.
                </p>
              </div>
            )}

            {/* Promo Packages */}
            {mode === 'promo' && (
              <div className="space-y-2">
                {promos.length === 0 && (
                  <p className="text-sm text-pit-muted">No hay promos cargadas. Agregalas desde Configuración.</p>
                )}
                {promos.map((promo) => {
                  const isSelected = selectedPromo?.id === promo.id;
                  return (
                    <div
                      key={promo.id}
                      onClick={() => selectPromo(promo)}
                      className={`p-3 rounded-lg border cursor-pointer transition-all flex items-center justify-between ${
                        isSelected
                          ? 'bg-pit-active border-pit-hot shadow-md shadow-pit-hot/10'
                          : 'bg-pit-page border-pit-line-strong hover:border-pit-line-bright'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-pit-strong">{promo.title}</span>
                          {promo.badge && (
                            <span className="text-[9px] bg-pit-hot/20 text-pit-hot-soft border border-pit-hot/40 px-1.5 py-0.5 rounded font-black">
                              {promo.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-pit-muted">{promo.description}</p>
                      </div>
                      <div className="text-right pl-3">
                        <div className="text-sm font-extrabold text-pit-hot font-mono-telemetry">
                          {formatCurrency(promo.price)}
                        </div>
                        <div className="text-[10px] text-pit-muted">{promo.durationMinutes} min{promo.carCount > 1 ? ` • ${promo.carCount} autos` : ''}</div>
                      </div>
                    </div>
                  );
                })}
                {extraCarsNeeded > 0 && (
                  <div className="p-3 rounded-lg bg-pit-page border border-pit-line-strong space-y-2">
                    <span className="text-xs font-bold text-pit-body block">
                      Además de {car.number}, elegí {extraCarsNeeded} {extraCarsNeeded === 1 ? 'auto' : 'autos'} ({extraCarIds.length}/{extraCarsNeeded})
                    </span>
                    {otherAvailableCars.length < extraCarsNeeded ? (
                      <p className="text-xs font-bold text-red-400">No hay suficientes autos disponibles para esta promo.</p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {otherAvailableCars.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            aria-pressed={extraCarIds.includes(c.id)}
                            onClick={() => toggleExtraCar(c.id)}
                            className={`px-2.5 py-1.5 rounded text-xs font-bold ${
                              extraCarIds.includes(c.id) ? 'bg-pit-primary text-pit-on-primary' : 'bg-pit-raised text-pit-body hover:bg-pit-raised-hover'
                            }`}
                          >
                            {c.number} {c.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Payment Method */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-pit-body flex items-center gap-1.5 mb-2">
              <CreditCard className="w-3.5 h-3.5 text-pit-accent" />
              Método de Pago
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['Efectivo', 'Mercado Pago', 'Tarjeta D/C', 'Transferencia'] as PaymentMethod[]).map((pm) => {
                const isSelected = paymentMethod === pm;
                return (
                  <button
                    key={pm}
                    type="button"
                    onClick={() => setPaymentMethod(pm)}
                    className={`py-2 px-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 border transition-all ${
                      isSelected
                        ? 'bg-pit-primary/20 border-pit-accent text-pit-accent'
                        : 'bg-pit-page border-pit-line-strong text-pit-muted hover:border-pit-accent/40 hover:text-pit-strong'
                    }`}
                  >
                    {pm === 'Efectivo' && <Banknote className="w-3.5 h-3.5 text-emerald-400" />}
                    {pm === 'Mercado Pago' && <Sparkles className="w-3.5 h-3.5 text-pit-accent" />}
                    {pm === 'Tarjeta D/C' && <CreditCard className="w-3.5 h-3.5 text-purple-400" />}
                    {pm === 'Transferencia' && <ArrowRightLeft className="w-3.5 h-3.5 text-blue-400" />}
                    <span className="truncate">{pm}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Price & Summary Box */}
          <div className="p-4 bg-pit-page border border-pit-line rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-pit-muted block">
                Total a Cobrar
              </span>
              <span className="text-2xl font-black text-pit-ok font-mono-telemetry">
                {formatCurrency(totalPrice)}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold tracking-wider text-pit-muted block">
                Tiempo Asignado
              </span>
              <span className="text-lg font-bold text-pit-strong font-mono-telemetry">
                {finalMinutes} min
              </span>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 rounded-lg bg-pit-raised hover:bg-pit-raised-hover text-pit-strong text-sm font-semibold transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className="flex-[2] py-3 px-4 rounded-lg bg-pit-ok hover:bg-pit-ok-hover text-slate-950 text-sm font-black tracking-wide uppercase transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              Iniciar Carrera
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
