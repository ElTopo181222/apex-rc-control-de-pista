import React, { useState } from 'react';
import { X, Play, Clock, CreditCard, Banknote, Sparkles, User, ArrowRightLeft, ShieldCheck, Tag } from 'lucide-react';
import { Car, PaymentMethod, PricingConfig, PromoPackage } from '../types';
import { DEFAULT_PROMOS, formatCurrency } from '../utils/storage';

interface RentCarModalProps {
  car: Car;
  pricing: PricingConfig;
  operatorName?: string;
  onClose: () => void;
  onConfirm: (data: {
    clientName: string;
    minutes: number;
    price: number;
    paymentMethod: PaymentMethod;
    notes?: string;
  }) => void;
  pendingCount?: number;
  onOpenPendingSelector?: () => void;
}

export const RentCarModal: React.FC<RentCarModalProps> = ({
  car,
  pricing,
  operatorName,
  onClose,
  onConfirm,
  pendingCount = 0,
  onOpenPendingSelector,
}) => {
  const [selectedDuration, setSelectedDuration] = useState<number>(30);
  const [mode, setMode] = useState<'standard' | 'custom' | 'promo'>('standard');
  const [customMinutes, setCustomMinutes] = useState<string>('20');
  const [selectedPromo, setSelectedPromo] = useState<PromoPackage | null>(null);
  const [clientName, setClientName] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Efectivo');
  const [notes, setNotes] = useState<string>('');

  // Calculate price
  let totalPrice = 0;
  let finalMinutes = 30;

  if (mode === 'standard') {
    finalMinutes = selectedDuration;
    totalPrice = pricing[selectedDuration as 15 | 30 | 45 | 60] || 0;
  } else if (mode === 'custom') {
    const mins = Math.max(1, parseInt(customMinutes, 10) || 15);
    finalMinutes = mins;
    if (mins <= 15) {
      totalPrice = pricing[15];
    } else if (mins <= 30) {
      totalPrice = pricing[30];
    } else if (mins <= 45) {
      totalPrice = pricing[45];
    } else if (mins <= 60) {
      totalPrice = pricing[60];
    } else {
      totalPrice = pricing[60] + (mins - 60) * pricing.extraPerMinute;
    }
  } else if (mode === 'promo' && selectedPromo) {
    finalMinutes = selectedPromo.durationMinutes;
    totalPrice = selectedPromo.price;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalClient = clientName.trim() || `Piloto ${car.number}`;
    onConfirm({
      clientName: finalClient,
      minutes: finalMinutes,
      price: totalPrice,
      paymentMethod,
      notes: mode === 'promo' && selectedPromo ? `Promo: ${selectedPromo.title}` : notes,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-lg bg-[#171f33] border border-[#2d3449] rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#222a3d] bg-[#131b2e]">
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 text-xs font-black tracking-wider bg-[#06b6d4] text-[#003640] rounded font-mono-telemetry">
              {car.number}
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white tracking-wide">
                  {car.name}
                </h3>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-semibold border border-emerald-500/30">
                  Listo para Pista
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#869397] font-medium">
                <span>{car.category}</span>
                {operatorName && (
                  <>
                    <span>•</span>
                    <span className="text-[#4cd7f6] flex items-center gap-1">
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
            className="p-1.5 text-[#869397] hover:text-white rounded-lg hover:bg-[#222a3d] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Driver Name & Pending quick-assign */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-[#dae2fd] flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#4cd7f6]" />
                Nombre del Piloto / Cliente
              </label>
              {pendingCount > 0 && onOpenPendingSelector && (
                <button
                  type="button"
                  onClick={onOpenPendingSelector}
                  className="text-xs text-[#4cd7f6] hover:underline font-semibold flex items-center gap-1"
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
              className="w-full px-3.5 py-2.5 bg-[#0b1326] border border-[#2d3449] rounded-lg text-white placeholder-[#5d6878] text-sm focus:outline-none focus:border-[#4cd7f6] transition-colors"
            />
          </div>

          {/* Mode Selector Tabs */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#dae2fd] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#4cd7f6]" />
                Duración del Turno
              </label>
              <div className="flex gap-1 text-xs">
                <button
                  type="button"
                  onClick={() => { setMode('standard'); setSelectedPromo(null); }}
                  className={`px-2 py-1 rounded transition-colors ${
                    mode === 'standard' ? 'bg-[#06b6d4] text-[#003640] font-bold' : 'text-[#869397] hover:text-white'
                  }`}
                >
                  Estándar
                </button>
                <button
                  type="button"
                  onClick={() => { setMode('custom'); setSelectedPromo(null); }}
                  className={`px-2 py-1 rounded transition-colors ${
                    mode === 'custom' ? 'bg-[#06b6d4] text-[#003640] font-bold' : 'text-[#869397] hover:text-white'
                  }`}
                >
                  Otro Tiempo
                </button>
                <button
                  type="button"
                  onClick={() => { setMode('promo'); if (!selectedPromo) setSelectedPromo(DEFAULT_PROMOS[0]); }}
                  className={`px-2 py-1 rounded transition-colors flex items-center gap-1 ${
                    mode === 'promo' ? 'bg-[#f97316] text-[#4a1c00] font-bold' : 'text-[#869397] hover:text-white'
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
                {[15, 30, 45, 60].map((mins) => {
                  const isSelected = selectedDuration === mins;
                  const price = pricing[mins as 15 | 30 | 45 | 60];
                  return (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setSelectedDuration(mins)}
                      className={`relative flex flex-col items-center justify-center p-3 rounded-lg border transition-all ${
                        isSelected
                          ? 'bg-[#06b6d4] text-[#003640] border-[#4cd7f6] shadow-lg shadow-[#06b6d4]/20'
                          : 'bg-[#0b1326] text-[#dae2fd] border-[#2d3449] hover:border-[#4cd7f6]/50 hover:bg-[#131b2e]'
                      }`}
                    >
                      {mins === 30 && (
                        <span className="absolute -top-2.5 bg-[#f97316] text-[#1c0800] text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded shadow">
                          Popular
                        </span>
                      )}
                      <span className="text-base font-extrabold font-heading">
                        {mins === 60 ? '1 HORA' : `${mins} MIN`}
                      </span>
                      <span className={`text-xs font-semibold mt-1 font-mono-telemetry ${isSelected ? 'text-[#00424f]' : 'text-[#4cd7f6]'}`}>
                        {formatCurrency(price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Custom Minutes Input */}
            {mode === 'custom' && (
              <div className="p-4 bg-[#0b1326] border border-[#2d3449] rounded-lg space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <label className="text-xs text-[#869397] block mb-1">
                      Minutos personalizados:
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={360}
                      step={1}
                      value={customMinutes}
                      onChange={(e) => setCustomMinutes(e.target.value)}
                      className="w-full px-3 py-2 bg-[#131b2e] border border-[#2d3449] rounded text-white text-lg font-bold font-mono-telemetry focus:outline-none focus:border-[#4cd7f6]"
                    />
                  </div>
                  <div className="flex gap-1.5 pt-5">
                    {[10, 20, 40, 90].map((quick) => (
                      <button
                        key={quick}
                        type="button"
                        onClick={() => setCustomMinutes(String(quick))}
                        className="px-2.5 py-1.5 text-xs bg-[#222a3d] text-[#dae2fd] hover:bg-[#06b6d4] hover:text-[#003640] font-semibold rounded transition-colors"
                      >
                        {quick}m
                      </button>
                    ))}
                  </div>
                </div>
                <p className="text-[11px] text-[#869397]">
                  Calcula tarifa automática según el bloque más cercano + extras por minuto ($ {pricing.extraPerMinute}/min).
                </p>
              </div>
            )}

            {/* Promo Packages */}
            {mode === 'promo' && (
              <div className="space-y-2">
                {DEFAULT_PROMOS.map((promo) => {
                  const isSelected = selectedPromo?.id === promo.id;
                  return (
                    <div
                      key={promo.id}
                      onClick={() => setSelectedPromo(promo)}
                      className={`p-3 rounded-lg border cursor-pointer transition-all flex items-center justify-between ${
                        isSelected
                          ? 'bg-[#1e2a44] border-[#f97316] shadow-md shadow-[#f97316]/10'
                          : 'bg-[#0b1326] border-[#2d3449] hover:border-[#3d494c]'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white">{promo.title}</span>
                          {promo.badge && (
                            <span className="text-[9px] bg-[#f97316]/20 text-[#ffb690] border border-[#f97316]/40 px-1.5 py-0.5 rounded font-black">
                              {promo.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#869397]">{promo.description}</p>
                      </div>
                      <div className="text-right pl-3">
                        <div className="text-sm font-extrabold text-[#f97316] font-mono-telemetry">
                          {formatCurrency(promo.price)}
                        </div>
                        <div className="text-[10px] text-[#869397]">{promo.durationMinutes} min</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Payment Method */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-[#dae2fd] flex items-center gap-1.5 mb-2">
              <CreditCard className="w-3.5 h-3.5 text-[#4cd7f6]" />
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
                        ? 'bg-[#06b6d4]/20 border-[#4cd7f6] text-[#4cd7f6]'
                        : 'bg-[#0b1326] border-[#2d3449] text-[#869397] hover:border-[#4cd7f6]/40 hover:text-white'
                    }`}
                  >
                    {pm === 'Efectivo' && <Banknote className="w-3.5 h-3.5 text-emerald-400" />}
                    {pm === 'Mercado Pago' && <Sparkles className="w-3.5 h-3.5 text-[#4cd7f6]" />}
                    {pm === 'Tarjeta D/C' && <CreditCard className="w-3.5 h-3.5 text-purple-400" />}
                    {pm === 'Transferencia' && <ArrowRightLeft className="w-3.5 h-3.5 text-blue-400" />}
                    <span className="truncate">{pm}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Price & Summary Box */}
          <div className="p-4 bg-[#0b1326] border border-[#222a3d] rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#869397] block">
                Total a Cobrar
              </span>
              <span className="text-2xl font-black text-[#10b981] font-mono-telemetry">
                {formatCurrency(totalPrice)}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#869397] block">
                Tiempo Asignado
              </span>
              <span className="text-lg font-bold text-white font-mono-telemetry">
                {finalMinutes} min
              </span>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 rounded-lg bg-[#222a3d] hover:bg-[#2d3449] text-white text-sm font-semibold transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-[2] py-3 px-4 rounded-lg bg-[#10b981] hover:bg-[#059669] text-slate-950 text-sm font-black tracking-wide uppercase transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 active:scale-[0.98]"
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
