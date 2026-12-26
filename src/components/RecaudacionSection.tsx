import React, { useState, useMemo } from 'react';
import { Calendar, ChevronLeft, ChevronRight, DollarSign, Download, Banknote, Sparkles, CreditCard, TrendingUp, Clock, CheckCircle } from 'lucide-react';
import { RentalHistoryItem } from '../types';
import { formatCurrency, formatTimeHours, formatDateLabel, getTodayString } from '../utils/storage';

interface RecaudacionSectionProps {
  history: RentalHistoryItem[];
}

export const RecaudacionSection: React.FC<RecaudacionSectionProps> = ({ history }) => {
  const [selectedDate, setSelectedDate] = useState<string>(getTodayString());

  // Unique dates in history
  const uniqueDates = useMemo<string[]>(() => {
    const dates: string[] = Array.from(new Set(history.map((h) => h.dateString)));
    if (!dates.includes(getTodayString())) {
      dates.push(getTodayString());
    }
    return dates.sort((a, b) => b.localeCompare(a));
  }, [history]);

  // Rentals for the selected day
  const dayRentals = useMemo(() => {
    return history.filter((h) => h.dateString === selectedDate);
  }, [history, selectedDate]);

  // Calculations
  const stats = useMemo(() => {
    const totalRevenue = dayRentals.reduce((sum, r) => sum + r.pricePaid, 0);
    const totalCount = dayRentals.length;
    const averageTicket = totalCount > 0 ? Math.round(totalRevenue / totalCount) : 0;
    const totalMinutes = dayRentals.reduce((sum, r) => sum + r.minutesRented, 0);
    const totalHours = (totalMinutes / 60).toFixed(1);

    // Payment methods breakdown
    let cashTotal = 0;
    let mpTotal = 0;
    let cardTotal = 0;

    dayRentals.forEach((r) => {
      if (r.paymentMethod === 'Efectivo') cashTotal += r.pricePaid;
      else if (r.paymentMethod === 'Mercado Pago' || r.paymentMethod === 'Transferencia') mpTotal += r.pricePaid;
      else if (r.paymentMethod === 'Tarjeta D/C') cardTotal += r.pricePaid;
    });

    const cashPercent = totalRevenue > 0 ? Math.round((cashTotal / totalRevenue) * 100) : 0;
    const mpPercent = totalRevenue > 0 ? Math.round((mpTotal / totalRevenue) * 100) : 0;
    const cardPercent = totalRevenue > 0 ? Math.round((cardTotal / totalRevenue) * 100) : 0;

    return {
      totalRevenue,
      totalCount,
      averageTicket,
      totalHours,
      cashTotal,
      cashPercent,
      mpTotal,
      mpPercent,
      cardTotal,
      cardPercent,
    };
  }, [dayRentals]);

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

  // Export to CSV
  const handleExportCSV = () => {
    const headers = ['Hora Inicio', 'Hora Fin', 'Auto', 'Cliente', 'Duracion (min)', 'Metodo Pago', 'Monto Pagado'];
    const rows = dayRentals.map((r) => [
      formatTimeHours(r.startTime),
      formatTimeHours(r.endTime),
      `"${r.carNumber} - ${r.carName}"`,
      `"${r.clientName}"`,
      r.minutesRented,
      r.paymentMethod,
      r.pricePaid,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `recaudacion_apex_rc_${selectedDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Day Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-pit-card border border-pit-line rounded-xl">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-wider text-pit-ok block">
            Caja Diaria & Facturación
          </span>
          <h2 className="text-xl font-black text-pit-strong font-heading">
            Recaudación y Cierre de Caja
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

          <button
            type="button"
            onClick={handleExportCSV}
            className="px-3 py-1.5 rounded-lg bg-pit-raised hover:bg-pit-raised-hover text-pit-strong text-xs font-bold flex items-center gap-1.5 transition-colors border border-pit-line-bright"
          >
            <Download className="w-3.5 h-3.5 text-pit-accent" />
            Exportar CSV
          </button>
        </div>
      </div>

      {/* Big Highlighted Revenue Board */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Highlighted Total Box */}
        <div className="p-5 bg-gradient-to-br from-pit-primary/20 to-pit-card border-2 border-pit-accent/50 rounded-xl shadow-lg shadow-cyan-500/10 flex flex-col justify-between">
          <div>
            <span className="text-xs uppercase font-black tracking-widest text-pit-accent block mb-1">
              RECAUDACIÓN TOTAL DEL DÍA
            </span>
            <div className="text-4xl sm:text-4xl font-black text-pit-strong font-mono-telemetry tracking-tight">
              {formatCurrency(stats.totalRevenue)}
            </div>
          </div>
          <div className="mt-3 text-[11px] text-pit-muted flex items-center gap-1.5">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
            Caja auditada en tiempo real
          </div>
        </div>

        {/* Alquileres Cobrados */}
        <div className="p-5 bg-pit-card border border-pit-line rounded-xl flex flex-col justify-between">
          <span className="text-xs uppercase font-bold text-pit-muted block">
            Alquileres Cobrados
          </span>
          <div className="text-3xl font-black text-pit-strong font-mono-telemetry my-1">
            {stats.totalCount}
            <span className="text-sm font-medium text-pit-muted ml-2">carreras</span>
          </div>
          <span className="text-[11px] text-pit-muted">
            Operaciones cerradas hoy
          </span>
        </div>

        {/* Ticket Promedio */}
        <div className="p-5 bg-pit-card border border-pit-line rounded-xl flex flex-col justify-between">
          <span className="text-xs uppercase font-bold text-pit-muted block">
            Ticket Promedio
          </span>
          <div className="text-3xl font-black text-pit-ok font-mono-telemetry my-1">
            {formatCurrency(stats.averageTicket)}
          </div>
          <span className="text-[11px] text-pit-muted">
            Por turno de alquiler
          </span>
        </div>

        {/* Tiempo de Pista Vendido */}
        <div className="p-5 bg-pit-card border border-pit-line rounded-xl flex flex-col justify-between">
          <span className="text-xs uppercase font-bold text-pit-muted block">
            Tiempo de Pista Vendido
          </span>
          <div className="text-3xl font-black text-pit-hot font-mono-telemetry my-1">
            {stats.totalHours}
            <span className="text-sm font-medium text-pit-muted ml-2">horas</span>
          </div>
          <span className="text-[11px] text-pit-muted">
            Uso efectivo de la pista
          </span>
        </div>
      </div>

      {/* Desglose por Canales de Cobro */}
      <div className="p-5 bg-pit-card border border-pit-line rounded-xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-pit-strong uppercase tracking-wider">
            Desglose de Caja por Método de Pago
          </h3>
          <span className="text-xs text-pit-muted">
            Distribución 100%
          </span>
        </div>

        {/* Visual Progress Bar */}
        <div className="w-full h-3 bg-pit-page rounded-full overflow-hidden flex">
          <div
            style={{ width: `${stats.cashPercent}%` }}
            className="bg-emerald-500 h-full transition-all"
            title={`Efectivo: ${stats.cashPercent}%`}
          />
          <div
            style={{ width: `${stats.mpPercent}%` }}
            className="bg-pit-primary h-full transition-all"
            title={`Mercado Pago: ${stats.mpPercent}%`}
          />
          <div
            style={{ width: `${stats.cardPercent}%` }}
            className="bg-purple-500 h-full transition-all"
            title={`Tarjeta D/C: ${stats.cardPercent}%`}
          />
        </div>

        {/* 3 Channel Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          {/* Efectivo */}
          <div className="p-3 bg-pit-page border border-pit-line rounded-lg">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-pit-muted flex items-center gap-1.5 font-semibold">
                <Banknote className="w-3.5 h-3.5 text-emerald-400" />
                Efectivo en Gaveta
              </span>
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold font-mono-telemetry text-[10px]">
                {stats.cashPercent}%
              </span>
            </div>
            <div className="text-xl font-bold text-pit-strong font-mono-telemetry">
              {formatCurrency(stats.cashTotal)}
            </div>
          </div>

          {/* Mercado Pago */}
          <div className="p-3 bg-pit-page border border-pit-line rounded-lg">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-pit-muted flex items-center gap-1.5 font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-pit-accent" />
                Mercado Pago / Transf.
              </span>
              <span className="px-1.5 py-0.5 rounded bg-pit-primary/20 text-pit-accent font-bold font-mono-telemetry text-[10px]">
                {stats.mpPercent}%
              </span>
            </div>
            <div className="text-xl font-bold text-pit-strong font-mono-telemetry">
              {formatCurrency(stats.mpTotal)}
            </div>
          </div>

          {/* Tarjeta Débito / Crédito */}
          <div className="p-3 bg-pit-page border border-pit-line rounded-lg">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-pit-muted flex items-center gap-1.5 font-semibold">
                <CreditCard className="w-3.5 h-3.5 text-purple-400" />
                Débito / Crédito (POS)
              </span>
              <span className="px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-400 font-bold font-mono-telemetry text-[10px]">
                {stats.cardPercent}%
              </span>
            </div>
            <div className="text-xl font-bold text-pit-strong font-mono-telemetry">
              {formatCurrency(stats.cardTotal)}
            </div>
          </div>
        </div>
      </div>

      {/* Table of Closed Rentals */}
      <div className="bg-pit-card border border-pit-line rounded-xl overflow-hidden shadow-lg">
        <div className="p-4 border-b border-pit-line bg-pit-panel flex items-center justify-between">
          <h3 className="text-sm font-bold text-pit-strong uppercase tracking-wider">
            Detalle de Alquileres Facturados ({dayRentals.length} registros)
          </h3>
          <span className="text-xs text-pit-muted">
            {formatDateLabel(selectedDate)}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-pit-line bg-pit-panel/80 text-[11px] font-bold text-pit-muted uppercase tracking-wider">
                <th className="py-3 px-4">Hora</th>
                <th className="py-3 px-4">Auto Asignado</th>
                <th className="py-3 px-4">Piloto / Cliente</th>
                <th className="py-3 px-4 text-center">Tiempo</th>
                <th className="py-3 px-4">Método de Pago</th>
                <th className="py-3 px-4 text-right">Monto Cobrado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-pit-line text-xs">
              {dayRentals.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-pit-muted">
                    No se han registrado alquileres cerrados en esta fecha todavía.
                  </td>
                </tr>
              ) : (
                dayRentals.map((rental) => (
                  <tr key={rental.id} className="hover:bg-pit-panel/70 transition-colors">
                    <td className="py-3 px-4 font-mono-telemetry font-bold text-pit-strong whitespace-nowrap">
                      {formatTimeHours(rental.startTime)} hs
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded bg-pit-primary/20 text-pit-accent font-mono-telemetry font-black text-[11px]">
                          {rental.carNumber}
                        </span>
                        <span className="font-bold text-pit-strong">{rental.carName}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-semibold text-pit-body">{rental.clientName}</span>
                    </td>
                    <td className="py-3 px-4 text-center font-mono-telemetry font-bold text-pit-strong whitespace-nowrap">
                      {rental.minutesRented} min
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded bg-pit-raised text-pit-body text-[11px] font-semibold">
                        {rental.paymentMethod}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono-telemetry font-black text-pit-ok whitespace-nowrap text-sm">
                      {formatCurrency(rental.pricePaid)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {dayRentals.length > 0 && (
              <tfoot>
                <tr className="bg-pit-panel border-t-2 border-pit-line-strong font-bold text-sm">
                  <td colSpan={3} className="py-4 px-4 text-pit-strong uppercase tracking-wider">
                    TOTAL GENERAL DEL DÍA
                  </td>
                  <td className="py-4 px-4 text-center text-pit-strong font-mono-telemetry">
                    {dayRentals.reduce((sum, r) => sum + r.minutesRented, 0)} min
                  </td>
                  <td className="py-4 px-4 text-pit-muted text-xs">
                    {dayRentals.length} comprobantes
                  </td>
                  <td className="py-4 px-4 text-right text-xl font-black text-pit-ok font-mono-telemetry">
                    {formatCurrency(stats.totalRevenue)}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
};
