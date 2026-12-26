import React, { useState } from 'react';
import { Wallet, Lock } from 'lucide-react';
import { Car, CashMovement, CashShift, PaymentMethod, RentalHistoryItem } from '../types';
import { formatCurrency } from '../utils/storage';
import { summarizeShift } from '../utils/rental';

interface CajaSectionProps {
  shifts: CashShift[]; // el más reciente primero
  history: RentalHistoryItem[];
  cars: Car[];
  operatorName: string;
  onUpdateShifts: (shifts: CashShift[]) => void;
}

const inputClass =
  'w-full px-3 py-2 bg-pit-page border border-pit-line-strong rounded-lg text-pit-strong text-sm focus:outline-none focus:border-pit-accent';
const primaryButton =
  'py-2.5 px-4 rounded-lg bg-pit-primary hover:bg-pit-primary-hover text-pit-on-primary text-xs font-black uppercase tracking-wider';

const formatDateTime = (ts: number) =>
  new Date(ts).toLocaleString('es-AR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

const parseAmount = (value: string) => (value.trim() === '' ? NaN : Math.round(Number(value)));

const Difference: React.FC<{ value: number }> = ({ value }) => (
  <strong className={`font-mono-telemetry ${value === 0 ? 'text-pit-ok' : value < 0 ? 'text-red-400' : 'text-amber-400'}`}>
    {value === 0 ? 'Sin diferencia' : `${value < 0 ? 'Falta' : 'Sobra'} ${formatCurrency(Math.abs(value))}`}
  </strong>
);

const Row: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="flex justify-between gap-4 py-1.5 text-sm">
    <span className="text-pit-muted">{label}</span>
    <span className="font-bold text-pit-strong font-mono-telemetry">{children}</span>
  </div>
);

export const CajaSection: React.FC<CajaSectionProps> = ({ shifts, history, cars, operatorName, onUpdateShifts }) => {
  const [openingCash, setOpeningCash] = useState('');
  const [movementType, setMovementType] = useState<CashMovement['type']>('retiro');
  const [movementAmount, setMovementAmount] = useState('');
  const [movementNote, setMovementNote] = useState('');
  const [countedCash, setCountedCash] = useState('');
  const [closingNote, setClosingNote] = useState('');

  const openShift = shifts.find((s) => s.closedAt == null);
  const closedShifts = shifts.filter((s) => s.closedAt != null);
  const summary = openShift ? summarizeShift(openShift, history, cars, Date.now()) : null;
  const counted = parseAmount(countedCash);

  const handleOpen = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseAmount(openingCash);
    if (!(amount >= 0)) return;
    onUpdateShifts([{ id: `caja-${Date.now()}`, operatorName, openedAt: Date.now(), openingCash: amount, movements: [] }, ...shifts]);
    setOpeningCash('');
  };

  const handleMovement = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseAmount(movementAmount);
    if (!openShift || !(amount > 0)) return;
    const movement: CashMovement = {
      id: `mov-${Date.now()}`,
      type: movementType,
      amount,
      note: movementNote.trim(),
      at: Date.now(),
      operatorName,
    };
    onUpdateShifts(shifts.map((s) => (s.id === openShift.id ? { ...s, movements: [...s.movements, movement] } : s)));
    setMovementAmount('');
    setMovementNote('');
  };

  const handleClose = (e: React.FormEvent) => {
    e.preventDefault();
    if (!openShift || !(counted >= 0)) return;
    const closedAt = Date.now();
    // Se guarda el resultado: borrar historial después no altera cajas cerradas.
    const { total, byMethod, byOperator, expectedCash } = summarizeShift(openShift, history, cars, closedAt);
    onUpdateShifts(
      shifts.map((s) =>
        s.id === openShift.id
          ? { ...s, closedAt, closedBy: operatorName, countedCash: counted, closingNote: closingNote.trim(), total, byMethod, byOperator, expectedCash }
          : s
      )
    );
    setCountedCash('');
    setClosingNote('');
  };

  const methodRows = (byMethod: Record<PaymentMethod, number>) =>
    (Object.keys(byMethod) as PaymentMethod[]).map((m) => <Row key={m} label={m}>{formatCurrency(byMethod[m])}</Row>);
  const operatorRows = (byOperator: Record<string, number>) =>
    Object.keys(byOperator).length === 0 ? (
      <p className="text-sm text-pit-muted py-1.5">Sin cobros.</p>
    ) : (
      Object.entries(byOperator).map(([name, amount]) => <Row key={name} label={name}>{formatCurrency(amount)}</Row>)
    );
  const movementRows = (movements: CashMovement[]) =>
    movements.map((m) => (
      <Row key={m.id} label={`${formatDateTime(m.at)} • ${m.type === 'retiro' ? 'Retiro' : 'Ingreso'}${m.note ? ` • ${m.note}` : ''} (${m.operatorName})`}>
        {m.type === 'retiro' ? '−' : '+'} {formatCurrency(m.amount)}
      </Row>
    ));

  const card = 'p-5 bg-pit-card border border-pit-line rounded-xl';
  const title = 'text-sm font-bold text-pit-strong mb-2';

  return (
    <div className="space-y-6">
      {!openShift || !summary ? (
        <form onSubmit={handleOpen} className={`${card} max-w-md space-y-3`}>
          <h3 className="text-base font-bold text-pit-strong flex items-center gap-2">
            <Wallet className="w-5 h-5 text-pit-ok" />
            Abrir caja
          </h3>
          <p className="text-xs text-pit-muted">Se cuentan los cobros hechos desde la apertura.</p>
          <label className="text-xs text-pit-muted block space-y-1">
            <span>Efectivo inicial en la gaveta</span>
            <input type="number" required min={0} step={1} value={openingCash} onChange={(e) => setOpeningCash(e.target.value)} className={inputClass} />
          </label>
          <button type="submit" className={`${primaryButton} w-full`}>Abrir Caja</button>
        </form>
      ) : (
        <>
          <div className="text-sm text-pit-body">
            Caja abierta por <strong className="text-pit-strong">{openShift.operatorName}</strong> ({formatDateTime(openShift.openedAt)}). Incluye
            los turnos que siguen en pista, porque ya se cobraron.
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className={card}>
              <h3 className={title}>Efectivo esperado</h3>
              <Row label="Inicial">{formatCurrency(openShift.openingCash)}</Row>
              <Row label="Cobros en efectivo">+ {formatCurrency(summary.byMethod.Efectivo)}</Row>
              <Row label="Ingresos">+ {formatCurrency(summary.cashIn)}</Row>
              <Row label="Retiros">− {formatCurrency(summary.cashOut)}</Row>
              <div className="border-t border-pit-line mt-1 pt-1">
                <Row label="Debe haber">{formatCurrency(summary.expectedCash)}</Row>
              </div>
            </div>
            <div className={card}>
              <h3 className={title}>Cobros por medio de pago</h3>
              {methodRows(summary.byMethod)}
              <div className="border-t border-pit-line mt-1 pt-1">
                <Row label="Total cobrado">{formatCurrency(summary.total)}</Row>
              </div>
            </div>
            <div className={card}>
              <h3 className={title}>Cobros por operador</h3>
              {operatorRows(summary.byOperator)}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <form onSubmit={handleMovement} className={`${card} space-y-3`}>
              <h3 className={title}>Retiro o ingreso de efectivo</h3>
              <div className="grid grid-cols-2 gap-3">
                <select
                  aria-label="Tipo de movimiento"
                  value={movementType}
                  onChange={(e) => setMovementType(e.target.value as CashMovement['type'])}
                  className={inputClass}
                >
                  <option value="retiro">Retiro</option>
                  <option value="ingreso">Ingreso</option>
                </select>
                <input type="number" required min={1} step={1} placeholder="Monto" value={movementAmount} onChange={(e) => setMovementAmount(e.target.value)} className={inputClass} />
              </div>
              <input type="text" placeholder="Motivo" value={movementNote} onChange={(e) => setMovementNote(e.target.value)} className={inputClass} />
              <button type="submit" className="py-2.5 px-4 rounded-lg bg-pit-raised hover:bg-pit-raised-hover text-pit-strong text-xs font-bold w-full">
                Registrar Movimiento
              </button>
              {movementRows(openShift.movements)}
            </form>

            <form onSubmit={handleClose} className={`${card} space-y-3`}>
              <h3 className={`${title} flex items-center gap-2`}>
                <Lock className="w-4 h-4 text-pit-accent" />
                Cerrar caja
              </h3>
              <label className="text-xs text-pit-muted block space-y-1">
                <span>Efectivo contado en la gaveta</span>
                <input type="number" required min={0} step={1} value={countedCash} onChange={(e) => setCountedCash(e.target.value)} className={inputClass} />
              </label>
              <input type="text" placeholder="Observación (opcional)" value={closingNote} onChange={(e) => setClosingNote(e.target.value)} className={inputClass} />
              {counted >= 0 && (
                <p className="text-sm text-pit-body">
                  Resultado: <Difference value={counted - summary.expectedCash} />
                </p>
              )}
              <button type="submit" className={`${primaryButton} w-full`}>Cerrar Caja</button>
            </form>
          </div>
        </>
      )}

      {closedShifts.length > 0 && (
        <div className={`${card} space-y-2`}>
          <h3 className={title}>Cajas cerradas</h3>
          {closedShifts.map((s) => (
            <details key={s.id} className="border border-pit-line rounded-lg p-3">
              <summary className="cursor-pointer text-sm text-pit-body">
                {formatDateTime(s.openedAt)} a {formatDateTime(s.closedAt!)} • {s.closedBy} • Cobrado{' '}
                <strong className="text-pit-strong font-mono-telemetry">{formatCurrency(s.total!)}</strong> •{' '}
                <Difference value={s.countedCash! - s.expectedCash!} />
              </summary>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-3">
                <div>
                  <Row label="Abrió">{s.operatorName}</Row>
                  <Row label="Inicial">{formatCurrency(s.openingCash)}</Row>
                  <Row label="Esperado">{formatCurrency(s.expectedCash!)}</Row>
                  <Row label="Contado">{formatCurrency(s.countedCash!)}</Row>
                  {s.closingNote && <p className="text-sm text-pit-muted">{s.closingNote}</p>}
                </div>
                <div>{methodRows(s.byMethod!)}</div>
                <div>{operatorRows(s.byOperator!)}</div>
              </div>
              {movementRows(s.movements)}
            </details>
          ))}
        </div>
      )}
    </div>
  );
};
