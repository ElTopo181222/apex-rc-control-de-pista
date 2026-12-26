import React, { useState, useMemo } from 'react';
import {
  Calendar,
  Search,
  Clock,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Trash2,
  Check,
  X,
  CreditCard,
  Banknote,
  Sparkles,
  ArrowRightLeft,
  User,
  AlertTriangle,
} from 'lucide-react';
import { RentalHistoryItem, PaymentMethod } from '../types';
import { formatCurrency, formatTimeHours, formatDateLabel, getTodayString } from '../utils/storage';

interface HistorialSectionProps {
  history: RentalHistoryItem[];
  onDeleteHistoryItem: (itemId: string) => void;
  onUpdatePaymentMethod: (itemId: string, newMethod: PaymentMethod) => void;
}

const PAYMENT_METHODS: PaymentMethod[] = ['Efectivo', 'Mercado Pago', 'Tarjeta D/C', 'Transferencia'];

export const HistorialSection: React.FC<HistorialSectionProps> = ({
  history,
  onDeleteHistoryItem,
  onUpdatePaymentMethod,
}) => {
  const [selectedDate, setSelectedDate] = useState<string>(getTodayString());
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [paymentFilter, setPaymentFilter] = useState<string>('all');

  // Modal states for editing payment method and deleting
  const [editingItem, setEditingItem] = useState<RentalHistoryItem | null>(null);
  const [newPaymentMethod, setNewPaymentMethod] = useState<PaymentMethod>('Efectivo');
  const [deletingItem, setDeletingItem] = useState<RentalHistoryItem | null>(null);

  // Available unique dates
  const uniqueDates = useMemo<string[]>(() => {
    const dates: string[] = Array.from(new Set(history.map((h) => h.dateString)));
    if (!dates.includes(getTodayString())) {
      dates.push(getTodayString());
    }
    return dates.sort((a, b) => b.localeCompare(a));
  }, [history]);

  // Group by date and filters
  const filteredItems = useMemo(() => {
    return history.filter((item) => {
      const matchesDate = !selectedDate || item.dateString === selectedDate;
      const matchesSearch =
        item.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.carName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.carNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.ticketId && item.ticketId.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.operatorName && item.operatorName.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesPayment = paymentFilter === 'all' || item.paymentMethod === paymentFilter;
      return matchesDate && matchesSearch && matchesPayment;
    });
  }, [history, selectedDate, searchQuery, paymentFilter]);

  // Stats for the selected date
  const dayStats = useMemo(() => {
    const items = history.filter((h) => h.dateString === selectedDate);
    const totalSessions = items.length;
    const totalMinutes = items.reduce((sum, h) => sum + h.minutesRented, 0);
    const totalRevenue = items.reduce((sum, h) => sum + h.pricePaid, 0);

    // Find top car
    const carCounts: Record<string, { count: number; name: string; number: string; minutes: number }> = {};
    items.forEach((h) => {
      if (!carCounts[h.carId]) {
        carCounts[h.carId] = { count: 0, name: h.carName, number: h.carNumber, minutes: 0 };
      }
      carCounts[h.carId].count += 1;
      carCounts[h.carId].minutes += h.minutesRented;
    });

    let topCar = { name: 'Sin datos', number: '-', count: 0, minutes: 0 };
    Object.values(carCounts).forEach((c) => {
      if (c.count > topCar.count) {
        topCar = c;
      }
    });

    return {
      totalSessions,
      totalMinutes,
      totalHours: (totalMinutes / 60).toFixed(1),
      totalRevenue,
      topCar,
    };
  }, [history, selectedDate]);

  // Date navigation
  const currentIndex = uniqueDates.indexOf(selectedDate);
  const handlePrevDay = () => {
    if (currentIndex < uniqueDates.length - 1) {
      setSelectedDate(uniqueDates[currentIndex + 1]);
    }
  };
  const handleNextDay = () => {
    if (currentIndex > 0) {
      setSelectedDate(uniqueDates[currentIndex - 1]);
    }
  };

  const openEditModal = (item: RentalHistoryItem) => {
    setEditingItem(item);
    setNewPaymentMethod(item.paymentMethod);
  };

  const handleSavePaymentMethod = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    onUpdatePaymentMethod(editingItem.id, newPaymentMethod);
    setEditingItem(null);
  };

  const confirmDelete = () => {
    if (!deletingItem) return;
    onDeleteHistoryItem(deletingItem.id);
    setDeletingItem(null);
  };

  const getPaymentBadge = (method: PaymentMethod) => {
    switch (method) {
      case 'Efectivo':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-semibold">
            <Banknote className="w-3 h-3" />
            Efectivo
          </span>
        );
      case 'Mercado Pago':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-pit-primary/10 border border-pit-primary/30 text-pit-accent text-[11px] font-semibold">
            <Sparkles className="w-3 h-3" />
            Mercado Pago
          </span>
        );
      case 'Tarjeta D/C':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-purple-500/10 border border-purple-500/20 text-purple-400 text-[11px] font-semibold">
            <CreditCard className="w-3 h-3" />
            Tarjeta D/C
          </span>
        );
      case 'Transferencia':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[11px] font-semibold">
            <ArrowRightLeft className="w-3 h-3" />
            Transferencia
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded bg-pit-raised text-pit-body text-[11px] font-semibold">
            {method}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Date Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-pit-card border border-pit-line rounded-xl">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-wider text-pit-accent block">
            Auditoría de Pista
          </span>
          <h2 className="text-xl font-black text-pit-strong font-heading">
            Historial de Alquileres
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrevDay}
            disabled={currentIndex >= uniqueDates.length - 1}
            className="p-2 rounded-lg bg-pit-panel border border-pit-line-strong text-pit-body hover:text-pit-strong hover:bg-pit-raised disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            title="Día Anterior"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 px-3 py-1.5 bg-pit-page border border-pit-line-strong rounded-lg">
            <Calendar className="w-4 h-4 text-pit-accent" />
            <span className="text-xs font-bold text-pit-strong capitalize">
              {selectedDate === getTodayString() ? 'Hoy - ' : ''}
              {formatDateLabel(selectedDate)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleNextDay}
            disabled={currentIndex <= 0}
            className="p-2 rounded-lg bg-pit-panel border border-pit-line-strong text-pit-body hover:text-pit-strong hover:bg-pit-raised disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            title="Día Siguiente"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {selectedDate !== getTodayString() && (
            <button
              type="button"
              onClick={() => setSelectedDate(getTodayString())}
              className="px-2.5 py-1.5 text-xs font-bold bg-pit-primary/20 text-pit-accent border border-pit-accent/40 rounded-lg hover:bg-pit-primary/30 transition-colors"
            >
              Ir a Hoy
            </button>
          )}
        </div>
      </div>

      {/* Metrics Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-pit-card border border-pit-line rounded-xl">
          <span className="text-xs uppercase font-bold text-pit-muted block mb-1">
            Total Sesiones
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-pit-accent font-mono-telemetry">
              {dayStats.totalSessions}
            </span>
            <span className="text-xs text-pit-muted">alquileres</span>
          </div>
        </div>

        <div className="p-4 bg-pit-card border border-pit-line rounded-xl">
          <span className="text-xs uppercase font-bold text-pit-muted block mb-1">
            Tiempo en Pista
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-pit-ok font-mono-telemetry">
              {dayStats.totalMinutes}
            </span>
            <span className="text-xs text-pit-muted">min ({dayStats.totalHours} hs)</span>
          </div>
        </div>

        <div className="p-4 bg-pit-card border border-pit-line rounded-xl">
          <span className="text-xs uppercase font-bold text-pit-muted block mb-1">
            Auto Más Alquilado
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-black text-pit-strong truncate font-heading">
              {dayStats.topCar.number} {dayStats.topCar.name}
            </span>
          </div>
          <span className="text-[11px] text-pit-muted block mt-0.5">
            {dayStats.topCar.count} salidas a pista
          </span>
        </div>

        <div className="p-4 bg-pit-card border border-pit-line rounded-xl">
          <span className="text-xs uppercase font-bold text-pit-muted block mb-1">
            Recaudación del Día
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-pit-ok font-mono-telemetry">
              {formatCurrency(dayStats.totalRevenue)}
            </span>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-pit-card border border-pit-line rounded-xl">
        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-pit-muted" />
          <input
            type="text"
            placeholder="Buscar por cliente, auto, operador o ticket..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 bg-pit-page border border-pit-line-strong rounded-lg text-xs text-pit-strong placeholder-pit-faint focus:outline-none focus:border-pit-accent"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <span className="text-xs text-pit-muted">Medio de Pago:</span>
          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-pit-page border border-pit-line-strong rounded-lg text-xs text-pit-strong focus:outline-none focus:border-pit-accent"
          >
            <option value="all">Todos los métodos</option>
            <option value="Efectivo">Efectivo</option>
            <option value="Mercado Pago">Mercado Pago</option>
            <option value="Tarjeta D/C">Tarjeta D/C</option>
            <option value="Transferencia">Transferencia</option>
          </select>
        </div>
      </div>

      {/* Table of Rentals */}
      <div className="bg-pit-card border border-pit-line rounded-xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-pit-line bg-pit-panel text-[11px] font-bold text-pit-muted uppercase tracking-wider">
                <th className="py-3 px-4">Horario</th>
                <th className="py-3 px-4">Auto Asignado</th>
                <th className="py-3 px-4">Piloto / Cliente</th>
                <th className="py-3 px-4 text-center">Duración</th>
                <th className="py-3 px-4">Operador</th>
                <th className="py-3 px-4">Método de Pago</th>
                <th className="py-3 px-4">Estado</th>
                <th className="py-3 px-4 text-right">Precio Pagado</th>
                <th className="py-3 px-4 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-pit-line text-xs">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-pit-muted">
                    No se registraron alquileres que coincidan con la búsqueda para esta fecha.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-pit-panel/70 transition-colors group">
                    {/* Horario */}
                    <td className="py-3 px-4 font-mono-telemetry font-bold text-pit-strong whitespace-nowrap">
                      {formatTimeHours(item.startTime)} - {formatTimeHours(item.endTime)}
                    </td>

                    {/* Auto */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded bg-pit-primary/20 text-pit-accent font-mono-telemetry font-black text-[11px]">
                          {item.carNumber}
                        </span>
                        <span className="font-bold text-pit-strong">{item.carName}</span>
                      </div>
                    </td>

                    {/* Cliente */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-medium text-pit-body">{item.clientName}</span>
                      {item.ticketId && (
                        <span className="text-[10px] text-pit-muted block font-mono-telemetry">
                          #{item.ticketId}
                        </span>
                      )}
                    </td>

                    {/* Duracion */}
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 font-mono-telemetry font-bold text-pit-strong bg-pit-page px-2 py-1 rounded border border-pit-line">
                        <Clock className="w-3 h-3 text-pit-accent" />
                        {item.minutesRented} min
                      </span>
                    </td>

                    {/* Operador */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 text-xs text-pit-body">
                        <User className="w-3.5 h-3.5 text-pit-accent" />
                        <span>{item.operatorName || 'Mostrador'}</span>
                      </span>
                    </td>

                    {/* Metodo de Pago */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      {getPaymentBadge(item.paymentMethod)}
                    </td>

                    {/* Estado */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      {item.status === 'completado' ? (
                        <span className="text-[11px] text-emerald-400 font-semibold">
                          Completado
                        </span>
                      ) : item.status === 'tiempo_guardado' ? (
                        <span className="text-[11px] text-pit-accent font-semibold">
                          Saldo guardado ({item.savedRemainingMinutes}m)
                        </span>
                      ) : (
                        <span className="text-[11px] text-amber-400 font-semibold">
                          Cancelado c/ cobro
                        </span>
                      )}
                    </td>

                    {/* Monto */}
                    <td className="py-3 px-4 text-right font-mono-telemetry font-bold text-pit-ok whitespace-nowrap text-sm">
                      {formatCurrency(item.pricePaid)}
                    </td>

                    {/* Acciones */}
                    <td className="py-3 px-4 whitespace-nowrap text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="p-1.5 rounded-lg bg-pit-raised hover:bg-pit-primary hover:text-pit-on-primary text-pit-body transition-colors"
                          title="Editar medio de pago"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingItem(item)}
                          className="p-1.5 rounded-lg bg-red-950/20 hover:bg-red-950/40 text-red-400 transition-colors"
                          title="Eliminar registro"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 1: EDITAR MEDIO DE PAGO */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-pit-panel border border-pit-line-strong rounded-xl shadow-2xl overflow-hidden p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-pit-line">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-pit-primary/10 border border-pit-primary/30 flex items-center justify-center text-pit-accent">
                  <Edit2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-pit-strong">Editar Medio de Pago</h3>
                  <span className="text-[11px] text-pit-muted font-mono-telemetry">
                    Ticket #{editingItem.ticketId || editingItem.id}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="p-1.5 rounded-lg text-pit-muted hover:text-pit-strong hover:bg-pit-raised"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Info Summary of this rental */}
            <div className="p-3 bg-pit-page border border-pit-line rounded-lg space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-pit-muted">Cliente:</span>
                <span className="font-bold text-pit-strong">{editingItem.clientName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-pit-muted">Auto:</span>
                <span className="font-semibold text-pit-accent">
                  {editingItem.carNumber} {editingItem.carName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-pit-muted">Monto Cobrado:</span>
                <span className="font-bold font-mono-telemetry text-pit-ok">
                  {formatCurrency(editingItem.pricePaid)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-pit-muted">Medio actual:</span>
                <span className="text-pit-strong font-semibold">{editingItem.paymentMethod}</span>
              </div>
            </div>

            {/* New Payment Method Selector */}
            <form onSubmit={handleSavePaymentMethod} className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-pit-body block mb-2">
                  Seleccionar nuevo medio de pago:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {PAYMENT_METHODS.map((method) => {
                    const isSelected = newPaymentMethod === method;
                    return (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setNewPaymentMethod(method)}
                        className={`p-3 rounded-lg border text-left flex items-center justify-between transition-all ${
                          isSelected
                            ? 'bg-pit-primary/10 border-pit-primary text-pit-strong shadow-sm'
                            : 'bg-pit-page border-pit-line text-pit-muted hover:border-pit-line-strong hover:text-pit-strong'
                        }`}
                      >
                        <div className="flex items-center gap-2 text-xs font-bold">
                          {method === 'Efectivo' && <Banknote className="w-3.5 h-3.5 text-emerald-400" />}
                          {method === 'Mercado Pago' && <Sparkles className="w-3.5 h-3.5 text-pit-accent" />}
                          {method === 'Tarjeta D/C' && <CreditCard className="w-3.5 h-3.5 text-purple-400" />}
                          {method === 'Transferencia' && <ArrowRightLeft className="w-3.5 h-3.5 text-blue-400" />}
                          <span>{method}</span>
                        </div>
                        {isSelected && <Check className="w-3.5 h-3.5 text-pit-accent" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-2 pt-2 border-t border-pit-line">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="flex-1 py-2.5 rounded-lg bg-pit-raised text-pit-strong text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-[2] py-2.5 rounded-lg bg-pit-primary hover:bg-pit-primary-hover text-pit-on-primary text-xs font-black uppercase tracking-wider"
                >
                  Guardar Medio de Pago
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: CONFIRMAR ELIMINACIÓN DE REGISTRO */}
      {deletingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-pit-panel border border-red-500/40 rounded-xl p-6 shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="text-base font-bold text-pit-strong">¿Eliminar este registro del historial?</h3>
              <p className="text-xs text-pit-muted">
                Se eliminará el ticket de <strong>{deletingItem.clientName}</strong> por un monto de{' '}
                <strong className="text-emerald-400 font-mono-telemetry">{formatCurrency(deletingItem.pricePaid)}</strong>{' '}
                ({deletingItem.carNumber} {deletingItem.carName}, {deletingItem.paymentMethod}).
              </p>
            </div>

            <div className="p-3 bg-red-950/20 border border-red-500/20 rounded-lg text-xs text-red-300 space-y-1">
              <p className="font-bold flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                Impacto en caja y recaudación:
              </p>
              <p className="text-[11px] text-pit-body">
                El valor de {formatCurrency(deletingItem.pricePaid)} se descontará inmediatamente de los totales de Recaudación del día. Usar solo si fue un error de carga o duplicado.
              </p>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingItem(null)}
                className="flex-1 py-2.5 rounded-lg bg-pit-raised text-pit-strong text-xs font-semibold"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="flex-1 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
              >
                Sí, Eliminar Registro
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
