export type CarStatus = 'disponible' | 'ocupado' | 'mantenimiento';

export type PaymentMethod = 'Efectivo' | 'Mercado Pago' | 'Tarjeta D/C' | 'Transferencia';

export interface Payment {
  at: number;
  amount: number;
  operatorName: string;
}

export interface ActiveRental {
  id: string;
  carId: string;
  carNumber: string;
  carName: string;
  clientName: string;
  startTime: number; // timestamp in ms
  endTime: number; // timestamp in ms
  initialMinutes: number;
  extraMinutes: number;
  totalMinutes: number;
  pricePaid: number;
  paymentMethod: PaymentMethod;
  notes?: string;
  alertAcknowledged?: boolean;
  payments?: Payment[];
  pausedAt?: number; // con valor mientras la pista está pausada
  operatorName?: string;
}

export interface Car {
  id: string;
  number: string; // e.g. "#01"
  name: string; // e.g. "Thunder GT"
  category: string; // e.g. "On-Road Touring"
  status: CarStatus;
  currentRental: ActiveRental | null;
  transponderId?: string; // e.g. "TX-9021"
  maintenanceNote?: string;
}

export interface RentalHistoryItem {
  id: string;
  carId: string;
  carNumber: string;
  carName: string;
  clientName: string;
  startTime: number;
  endTime: number;
  minutesRented: number;
  pricePaid: number;
  paymentMethod: PaymentMethod;
  status: 'completado' | 'cancelado_con_cobro' | 'tiempo_guardado';
  savedRemainingMinutes?: number;
  dateString: string; // YYYY-MM-DD
  payments?: Payment[];
  ticketId?: string;
  operatorName?: string;
}

export interface PendingCredit {
  id: string;
  ticketId: string;
  clientName: string;
  remainingMinutes: number;
  originalCarNumber: string;
  originalCarName: string;
  savedAt: number;
  note?: string;
  claimed: boolean;
  claimedAt?: number;
  assignedCarId?: string;
}

export interface PricingConfig {
  15: number;
  30: number;
  45: number;
  60: number;
  extraPerMinute: number | null; // null = automático, según el bloque más caro por minuto
}

export interface PromoPackage {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  price: number; // total de la promo, no por auto
  carCount: number;
  badge?: string;
}

export interface CashMovement {
  id: string;
  type: 'retiro' | 'ingreso';
  amount: number;
  note: string;
  at: number;
  operatorName: string;
}

export interface CashShift {
  id: string;
  operatorName: string;
  openedAt: number;
  openingCash: number;
  movements: CashMovement[];
  // Se completan al cerrar la caja
  closedAt?: number;
  closedBy?: string;
  countedCash?: number;
  closingNote?: string;
  expectedCash?: number;
  total?: number;
  byMethod?: Record<PaymentMethod, number>;
  byOperator?: Record<string, number>;
}

export interface OperatorSettings {
  operatorName: string;
  trackName: string;
  soundAlarmEnabled: boolean;
  alarmVolume: number; // 0.1 to 1.0
}
