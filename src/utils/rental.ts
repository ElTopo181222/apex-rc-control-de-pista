import { ActiveRental, Car, CashShift, Payment, PaymentMethod, RentalHistoryItem } from '../types';

// Milisegundos restantes: con la pista pausada el reloj queda congelado en pausedAt.
export function getRemainingMs(rental: ActiveRental, now: number): number {
  return rental.endTime - (rental.pausedAt ?? now);
}

// Autos que ya dieron la alarma y nadie confirmó, en el orden en que vencieron.
export function getUnconfirmedTimeUps(cars: Car[]): string[] {
  const now = Date.now();
  return cars
    .filter((c) => c.currentRental?.alertAcknowledged && getRemainingMs(c.currentRental, now) <= 0)
    .sort((a, b) => a.currentRental!.endTime - b.currentRental!.endTime)
    .map((c) => c.id);
}

export function isTrackPaused(cars: Car[]): boolean {
  return cars.some((c) => c.currentRental?.pausedAt != null);
}

// Reparte un total entre varios autos sin perder pesos por redondeo.
export function splitPrice(total: number, count: number): number[] {
  const base = Math.floor(total / count);
  return Array.from({ length: count }, (_, i) => (i === 0 ? total - base * (count - 1) : base));
}

// Los registros anteriores a la caja por turno no tienen el detalle de cobros.
function getPayments(r: ActiveRental | RentalHistoryItem): Payment[] {
  return r.payments ?? [{ at: r.startTime, amount: r.pricePaid, operatorName: r.operatorName || 'Mostrador' }];
}

export interface ShiftSummary {
  total: number;
  byMethod: Record<PaymentMethod, number>;
  byOperator: Record<string, number>;
  cashIn: number;
  cashOut: number;
  expectedCash: number;
}

// Incluye los turnos que siguen en pista, porque se cobran al iniciar.
export function summarizeShift(shift: CashShift, history: RentalHistoryItem[], cars: Car[], until: number): ShiftSummary {
  const byMethod: Record<PaymentMethod, number> = { Efectivo: 0, 'Mercado Pago': 0, 'Tarjeta D/C': 0, Transferencia: 0 };
  const byOperator: Record<string, number> = {};
  let total = 0;
  const rentals = [...history, ...cars.flatMap((c) => (c.currentRental ? [c.currentRental] : []))];
  for (const r of rentals) {
    for (const p of getPayments(r)) {
      if (p.amount === 0 || p.at < shift.openedAt || p.at > until) continue;
      total += p.amount;
      byMethod[r.paymentMethod] += p.amount;
      byOperator[p.operatorName] = (byOperator[p.operatorName] || 0) + p.amount;
    }
  }
  const sum = (type: 'ingreso' | 'retiro') =>
    shift.movements.filter((m) => m.type === type).reduce((acc, m) => acc + m.amount, 0);
  const cashIn = sum('ingreso');
  const cashOut = sum('retiro');
  return { total, byMethod, byOperator, cashIn, cashOut, expectedCash: shift.openingCash + byMethod.Efectivo + cashIn - cashOut };
}
