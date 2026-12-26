import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { RentalHistoryItem } from '../types';
import { formatCurrency } from '../utils/storage';

type Period = 'semana' | 'mes';

const toKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Días del período; offset 0 es el actual, -1 el anterior.
function getPeriodDays(period: Period, offset: number): Date[] {
  const now = new Date();
  if (period === 'mes') {
    const count = new Date(now.getFullYear(), now.getMonth() + offset + 1, 0).getDate();
    return Array.from({ length: count }, (_, i) => new Date(now.getFullYear(), now.getMonth() + offset, i + 1));
  }
  const monday = now.getDate() - ((now.getDay() + 6) % 7) + offset * 7;
  return Array.from({ length: 7 }, (_, i) => new Date(now.getFullYear(), now.getMonth(), monday + i));
}

function getTotals(items: RentalHistoryItem[]) {
  const revenue = items.reduce((sum, r) => sum + r.pricePaid, 0);
  const minutes = items.reduce((sum, r) => sum + r.minutesRented, 0);
  return { revenue, count: items.length, minutes, ticket: items.length ? Math.round(revenue / items.length) : 0 };
}

const formatHours = (minutes: number) => `${(minutes / 60).toLocaleString('es-AR', { maximumFractionDigits: 1 })} h`;

interface Bar {
  label: string;
  title: string;
  value: number;
}

const BarChart: React.FC<{ title: string; bars: Bar[]; format: (n: number) => string; labelEvery?: number }> = ({
  title,
  bars,
  format,
  labelEvery = 1,
}) => {
  const max = Math.max(...bars.map((b) => b.value), 0);
  const peak = bars.findIndex((b) => b.value === max && max > 0);
  return (
    <div className="p-5 bg-pit-card border border-pit-line rounded-xl">
      <h3 className="text-sm font-bold text-pit-strong mb-8">{title}</h3>
      {max === 0 ? (
        <p className="text-sm text-pit-muted pb-4">Sin datos en este período.</p>
      ) : (
        <>
          <div className="flex gap-[2px]">
            {bars.map((b, i) => {
              const align = i < bars.length / 4 ? 'left-0' : i >= (bars.length * 3) / 4 ? 'right-0' : 'left-1/2 -translate-x-1/2';
              return (
                <div key={b.title} tabIndex={0} aria-label={`${b.title}: ${format(b.value)}`} className="group relative flex-1 min-w-0 outline-none">
                  <div className="h-40 flex items-end justify-center border-b border-pit-line">
                    <div
                      className="relative w-full max-w-6 rounded-t bg-pit-primary group-hover:bg-pit-primary-hover group-focus:bg-pit-primary-hover"
                      style={{ height: `${(b.value / max) * 100}%` }}
                    />
                  </div>
                  {i === peak && (
                    <span className={`absolute -top-5 ${align} text-xs font-bold text-pit-strong whitespace-nowrap group-hover:invisible group-focus:invisible`}>
                      {format(b.value)}
                    </span>
                  )}
                  <div className={`hidden group-hover:block group-focus:block absolute z-10 -top-7 ${align} px-2.5 py-1.5 rounded-lg bg-pit-panel border border-pit-line-strong shadow-lg text-xs whitespace-nowrap`}>
                    <strong className="text-pit-strong">{format(b.value)}</strong> <span className="text-pit-muted">{b.title}</span>
                  </div>
                  <span className="block h-4 mt-1 text-center text-[11px] text-pit-muted whitespace-nowrap">{i % labelEvery === 0 ? b.label : ''}</span>
                </div>
              );
            })}
          </div>
          <details className="mt-3 text-xs text-pit-muted">
            <summary className="cursor-pointer">Ver como tabla</summary>
            <table className="mt-2 w-full max-w-sm">
              <tbody>
                {bars.filter((b) => b.value > 0).map((b) => (
                  <tr key={b.title} className="border-b border-pit-line">
                    <td className="py-1">{b.title}</td>
                    <td className="py-1 text-right font-bold text-pit-strong tabular-nums">{format(b.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      )}
    </div>
  );
};

export const ReportesSection: React.FC<{ history: RentalHistoryItem[] }> = ({ history }) => {
  const [period, setPeriod] = useState<Period>('semana');
  const [offset, setOffset] = useState(0);
  const todayKey = toKey(new Date());

  const report = useMemo(() => {
    const days = getPeriodDays(period, offset);
    // Un período en curso se compara solo contra los mismos días del anterior.
    const elapsed = offset === 0 ? days.filter((d) => toKey(d) <= todayKey).length : Infinity;
    const itemsIn = (list: Date[]) => {
      const keys = new Set(list.map(toKey));
      return history.filter((h) => keys.has(h.dateString));
    };
    const items = itemsIn(days);
    const previous = getTotals(itemsIn(getPeriodDays(period, offset - 1).slice(0, elapsed)));

    const byDay = days.map((d) => ({
      label: period === 'semana' ? d.toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric' }) : String(d.getDate()),
      title: d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }),
      value: items.filter((h) => h.dateString === toKey(d)).reduce((sum, h) => sum + h.pricePaid, 0),
    }));

    const byHour = Array.from({ length: 24 }, (_, h) => ({
      label: String(h),
      title: `de ${h} a ${h + 1} h`,
      value: items.filter((r) => new Date(r.startTime).getHours() === h).length,
    }));

    const groups = new Map<string, RentalHistoryItem[]>();
    items.forEach((r) => groups.set(r.carId, [...(groups.get(r.carId) || []), r]));
    const byCar = [...groups.entries()]
      .map(([id, rentals]) => ({ id, name: `${rentals[0].carNumber} ${rentals[0].carName}`, ...getTotals(rentals) }))
      .sort((a, b) => b.revenue - a.revenue);

    return { days, totals: getTotals(items), previous, byDay, byHour, byCar };
  }, [history, period, offset, todayKey]);

  const { days, totals, previous, byDay, byHour, byCar } = report;
  const periodLabel =
    period === 'mes'
      ? days[0].toLocaleDateString('es-AR', { month: 'long', year: 'numeric' })
      : `${days[0].toLocaleDateString('es-AR', { day: 'numeric', month: 'short' })} al ${days[6].toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric' })}`;
  const comparison = offset === 0 ? `mismos días ${period === 'mes' ? 'del mes' : 'de la semana'} anterior` : `${period} anterior`;

  const tiles = [
    { label: 'Recaudación', value: formatCurrency(totals.revenue), now: totals.revenue, before: previous.revenue },
    { label: 'Alquileres', value: String(totals.count), now: totals.count, before: previous.count },
    { label: 'Tiempo de pista', value: formatHours(totals.minutes), now: totals.minutes, before: previous.minutes },
    { label: 'Ticket promedio', value: formatCurrency(totals.ticket), now: totals.ticket, before: previous.ticket },
  ];
  const navButton =
    'p-2 rounded-lg bg-pit-panel border border-pit-line-strong text-pit-body hover:bg-pit-raised disabled:opacity-30 disabled:cursor-not-allowed';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        {(['semana', 'mes'] as Period[]).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => {
              setPeriod(p);
              setOffset(0);
            }}
            className={`px-3 py-2 rounded-lg text-xs font-bold ${
              period === p ? 'bg-pit-primary text-pit-on-primary' : 'bg-pit-panel text-pit-muted border border-pit-line hover:text-pit-strong'
            }`}
          >
            {p === 'semana' ? 'Semanal' : 'Mensual'}
          </button>
        ))}
        <button type="button" title="Período anterior" onClick={() => setOffset(offset - 1)} className={navButton}>
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="text-sm font-bold text-pit-strong">{periodLabel}</span>
        <button type="button" title="Período siguiente" disabled={offset === 0} onClick={() => setOffset(offset + 1)} className={navButton}>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {tiles.map((t) => {
          const change = t.before > 0 ? Math.round(((t.now - t.before) / t.before) * 100) : null;
          return (
            <div key={t.label} className="p-5 bg-pit-card border border-pit-line rounded-xl">
              <span className="text-xs font-bold text-pit-muted block">{t.label}</span>
              <div className="text-2xl font-black text-pit-strong my-1">{t.value}</div>
              <span className="text-[11px] text-pit-muted">
                {change === null ? (
                  `Sin datos: ${comparison}`
                ) : (
                  <>
                    <strong className={change < 0 ? 'text-red-400' : 'text-pit-ok'}>
                      {change < 0 ? '▼' : change > 0 ? '▲' : '='} {Math.abs(change)}%
                    </strong>{' '}
                    vs. {comparison}
                  </>
                )}
              </span>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <BarChart title="Recaudación por día" bars={byDay} format={formatCurrency} labelEvery={period === 'mes' ? 5 : 1} />
        <BarChart title="Alquileres por hora de inicio" bars={byHour} format={(n) => `${n} ${n === 1 ? 'alquiler' : 'alquileres'}`} labelEvery={3} />
      </div>

      <div className="p-5 bg-pit-card border border-pit-line rounded-xl overflow-x-auto">
        <h3 className="text-sm font-bold text-pit-strong mb-3">Autos por recaudación</h3>
        {byCar.length === 0 ? (
          <p className="text-sm text-pit-muted">Sin datos en este período.</p>
        ) : (
          <table className="w-full text-sm text-right tabular-nums">
            <thead className="text-xs text-pit-muted">
              <tr className="border-b border-pit-line">
                <th className="py-2 text-left">Auto</th>
                <th className="py-2">Alquileres</th>
                <th className="py-2">Tiempo</th>
                <th className="py-2">Por hora</th>
                <th className="py-2">Recaudación</th>
              </tr>
            </thead>
            <tbody>
              {byCar.map((c) => (
                <tr key={c.id} className="border-b border-pit-line text-pit-body">
                  <td className="py-2 text-left font-bold text-pit-strong">{c.name}</td>
                  <td className="py-2">{c.count}</td>
                  <td className="py-2">{formatHours(c.minutes)}</td>
                  <td className="py-2">{c.minutes > 0 ? formatCurrency(Math.round(c.revenue / (c.minutes / 60))) : '-'}</td>
                  <td className="py-2 font-bold text-pit-strong">{formatCurrency(c.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
