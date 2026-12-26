import { Car, RentalHistoryItem, PendingCredit, PricingConfig, OperatorSettings, PromoPackage } from '../types';

const STORAGE_KEYS = {
  CARS: 'apex_rc_cars_v1',
  HISTORY: 'apex_rc_history_v1',
  PENDING: 'apex_rc_pending_v1',
  PRICING: 'apex_rc_pricing_v1',
  SETTINGS: 'apex_rc_settings_v1',
  OPERATORS: 'apex_rc_operators_v1',
  CURRENT_OPERATOR: 'apex_rc_current_operator_v1',
};

export const DEFAULT_OPERATORS: string[] = ['Lucas M.', 'Martín G.', 'Valeria S.'];

export const DEFAULT_PRICING: PricingConfig = {
  15: 3500,
  30: 6000,
  45: 8500,
  60: 10500,
  extraPerMinute: 200,
};

export const DEFAULT_PROMOS: PromoPackage[] = [
  {
    id: 'promo-1',
    title: 'Combo Cumpleaños 3x2',
    description: '3 autos simultáneos (30 min cada uno)',
    durationMinutes: 30,
    price: 12000,
    badge: '3 AUTOS',
  },
  {
    id: 'promo-2',
    title: 'Doble Turno 40 min',
    description: 'Práctica + Clasificación continuas',
    durationMinutes: 40,
    price: 7500,
    badge: 'POPULAR',
  },
  {
    id: 'promo-3',
    title: 'Pase Piloto VIP 1 Hora',
    description: 'Incluye cambio de modelo en boxes',
    durationMinutes: 60,
    price: 11000,
    badge: 'PRO',
  }
];

export const DEFAULT_SETTINGS: OperatorSettings = {
  operatorName: 'Lucas M.',
  trackName: 'APEX TRACK CONSOLE',
  soundAlarmEnabled: true,
  alarmVolume: 0.8,
};

export const INITIAL_CARS: Car[] = [
  {
    id: 'car-01',
    number: '#01',
    name: 'Thunder GT',
    category: 'On-Road Touring',
    status: 'ocupado',
    transponderId: 'TX-9021',
    currentRental: {
      id: 'rent-initial-1',
      carId: 'car-01',
      carNumber: '#01',
      carName: 'Thunder GT',
      clientName: 'Matías Valenzuela',
      startTime: Date.now() - 12 * 60 * 1000, // started 12 min ago
      endTime: Date.now() + 18 * 60 * 1000, // 18 min remaining
      initialMinutes: 30,
      extraMinutes: 0,
      totalMinutes: 30,
      pricePaid: 6000,
      paymentMethod: 'Mercado Pago',
      notes: 'Turno tarde',
      operatorName: 'Lucas M.',
    }
  },
  {
    id: 'car-02',
    number: '#02',
    name: 'Viper 4WD',
    category: 'Drift Spec',
    status: 'disponible',
    transponderId: 'TX-9022',
    currentRental: null,
  },
  {
    id: 'car-03',
    number: '#03',
    name: 'Red Bull Buggy',
    category: 'Off-Road Pro',
    status: 'ocupado',
    transponderId: 'TX-9023',
    currentRental: {
      id: 'rent-initial-2',
      carId: 'car-03',
      carNumber: '#03',
      carName: 'Red Bull Buggy',
      clientName: 'Nicolás Rossi',
      startTime: Date.now() - 10 * 60 * 1000,
      endTime: Date.now() + 5 * 60 * 1000, // 5 min remaining
      initialMinutes: 15,
      extraMinutes: 0,
      totalMinutes: 15,
      pricePaid: 3500,
      paymentMethod: 'Efectivo',
      notes: '',
      operatorName: 'Martín G.',
    }
  },
  {
    id: 'car-04',
    number: '#04',
    name: 'Drift King S15',
    category: 'RWD Drift',
    status: 'disponible',
    transponderId: 'TX-9024',
    currentRental: null,
  },
  {
    id: 'car-05',
    number: '#05',
    name: 'Monster Truck V8',
    category: 'Monster 4x4',
    status: 'disponible',
    transponderId: 'TX-9025',
    currentRental: null,
  },
  {
    id: 'car-06',
    number: '#06',
    name: 'Apex Formula 1',
    category: 'Open Wheel F1',
    status: 'disponible',
    transponderId: 'TX-9026',
    currentRental: null,
  },
  {
    id: 'car-07',
    number: '#07',
    name: 'Losi Baja Rey 2.0',
    category: 'Desert Off-Road',
    status: 'disponible',
    transponderId: 'TX-9027',
    currentRental: null,
  },
  {
    id: 'car-08',
    number: '#08',
    name: 'Traxxas Slash 4x4',
    category: 'Short Course Trophy',
    status: 'mantenimiento',
    transponderId: 'TX-9028',
    maintenanceNote: 'Revisión de servo de dirección y piñón',
    currentRental: null,
  },
];

export function getTodayString(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatCurrency(amount: number): string {
  return `$ ${amount.toLocaleString('es-AR')}`;
}

export function formatTimeHours(timestamp: number): string {
  const d = new Date(timestamp);
  return d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
}

export function formatDateLabel(dateString: string): string {
  const [year, month, day] = dateString.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  return d.toLocaleDateString('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

export const INITIAL_HISTORY: RentalHistoryItem[] = [
  {
    id: 'hist-1',
    carId: 'car-02',
    carNumber: '#02',
    carName: 'Viper 4WD',
    clientName: 'Carolina Méndez',
    startTime: Date.now() - 75 * 60 * 1000,
    endTime: Date.now() - 60 * 60 * 1000,
    minutesRented: 15,
    pricePaid: 3500,
    paymentMethod: 'Efectivo',
    status: 'completado',
    dateString: getTodayString(),
    ticketId: 'TCK-9401',
    operatorName: 'Lucas M.',
  },
  {
    id: 'hist-2',
    carId: 'car-04',
    carNumber: '#04',
    carName: 'Drift King S15',
    clientName: 'Julián Ortega',
    startTime: Date.now() - 120 * 60 * 1000,
    endTime: Date.now() - 80 * 60 * 1000,
    minutesRented: 40,
    pricePaid: 7500,
    paymentMethod: 'Tarjeta D/C',
    status: 'completado',
    dateString: getTodayString(),
    ticketId: 'TCK-9402',
    operatorName: 'Lucas M.',
  },
  {
    id: 'hist-3',
    carId: 'car-06',
    carNumber: '#06',
    carName: 'Apex Formula 1',
    clientName: 'Agustín Rossi',
    startTime: Date.now() - 200 * 60 * 1000,
    endTime: Date.now() - 140 * 60 * 1000,
    minutesRented: 60,
    pricePaid: 10500,
    paymentMethod: 'Mercado Pago',
    status: 'completado',
    dateString: getTodayString(),
    ticketId: 'TCK-9403',
    operatorName: 'Martín G.',
  },
  {
    id: 'hist-4',
    carId: 'car-05',
    carNumber: '#05',
    carName: 'Monster Truck V8',
    clientName: 'Lucas Ferreyra',
    startTime: Date.now() - 260 * 60 * 1000,
    endTime: Date.now() - 245 * 60 * 1000,
    minutesRented: 15,
    pricePaid: 3500,
    paymentMethod: 'Efectivo',
    status: 'cancelado_con_cobro',
    dateString: getTodayString(),
    ticketId: 'TCK-9404',
    operatorName: 'Martín G.',
  },
  {
    id: 'hist-5',
    carId: 'car-01',
    carNumber: '#01',
    carName: 'Thunder GT',
    clientName: 'Gonzalo Bianchi',
    startTime: Date.now() - 320 * 60 * 1000,
    endTime: Date.now() - 290 * 60 * 1000,
    minutesRented: 30,
    pricePaid: 6000,
    paymentMethod: 'Mercado Pago',
    status: 'completado',
    dateString: getTodayString(),
    ticketId: 'TCK-9405',
    operatorName: 'Lucas M.',
  },
];

export const INITIAL_PENDING: PendingCredit[] = [
  {
    id: 'pend-1',
    ticketId: 'TK-8842',
    clientName: 'Mateo González',
    remainingMinutes: 18,
    originalCarNumber: '#02',
    originalCarName: 'Viper 4WD',
    savedAt: Date.now() - 45 * 60 * 1000,
    note: 'Interrupción por merienda, regresa en un rato',
    claimed: false,
  },
  {
    id: 'pend-2',
    ticketId: 'TK-8839',
    clientName: 'Lucas Fernández (Padre e hijo)',
    remainingMinutes: 25,
    originalCarNumber: '#06',
    originalCarName: 'Apex Formula 1',
    savedAt: Date.now() - 110 * 60 * 1000,
    note: 'Crédito pendiente por tanda pausada',
    claimed: false,
  },
  {
    id: 'pend-3',
    ticketId: 'TK-8812',
    clientName: 'Sofía Valenzuela',
    remainingMinutes: 12,
    originalCarNumber: '#05',
    originalCarName: 'Monster Truck V8',
    savedAt: Date.now() - 180 * 60 * 1000,
    note: 'Restante de tanda de 30 min',
    claimed: false,
  }
];

export function loadCars(): Car[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CARS);
    if (!raw) {
      saveCars(INITIAL_CARS);
      return INITIAL_CARS;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to load cars from localStorage', err);
    return INITIAL_CARS;
  }
}

export function saveCars(cars: Car[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CARS, JSON.stringify(cars));
  } catch (err) {
    console.error('Failed to save cars to localStorage', err);
  }
}

export function loadHistory(): RentalHistoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
    if (!raw) {
      saveHistory(INITIAL_HISTORY);
      return INITIAL_HISTORY;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to load history from localStorage', err);
    return INITIAL_HISTORY;
  }
}

export function saveHistory(history: RentalHistoryItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
  } catch (err) {
    console.error('Failed to save history to localStorage', err);
  }
}

export function loadPending(): PendingCredit[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PENDING);
    if (!raw) {
      savePending(INITIAL_PENDING);
      return INITIAL_PENDING;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to load pending credits', err);
    return INITIAL_PENDING;
  }
}

export function savePending(pending: PendingCredit[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.PENDING, JSON.stringify(pending));
  } catch (err) {
    console.error('Failed to save pending credits', err);
  }
}

export function loadPricing(): PricingConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PRICING);
    if (!raw) {
      savePricing(DEFAULT_PRICING);
      return DEFAULT_PRICING;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to load pricing config', err);
    return DEFAULT_PRICING;
  }
}

export function savePricing(pricing: PricingConfig): void {
  try {
    localStorage.setItem(STORAGE_KEYS.PRICING, JSON.stringify(pricing));
  } catch (err) {
    console.error('Failed to save pricing config', err);
  }
}

export function loadSettings(): OperatorSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) {
      saveSettings(DEFAULT_SETTINGS);
      return DEFAULT_SETTINGS;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to load settings', err);
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: OperatorSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (err) {
    console.error('Failed to save settings', err);
  }
}

export function loadOperators(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.OPERATORS);
    if (!raw) {
      saveOperators(DEFAULT_OPERATORS);
      return DEFAULT_OPERATORS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return DEFAULT_OPERATORS;
  } catch (err) {
    console.error('Failed to load operators', err);
    return DEFAULT_OPERATORS;
  }
}

export function saveOperators(operators: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.OPERATORS, JSON.stringify(operators));
  } catch (err) {
    console.error('Failed to save operators', err);
  }
}

export function loadCurrentOperator(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEYS.CURRENT_OPERATOR) || null;
  } catch (err) {
    console.error('Failed to load current operator', err);
    return null;
  }
}

export function saveCurrentOperator(name: string | null): void {
  try {
    if (name) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_OPERATOR, name);
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_OPERATOR);
    }
  } catch (err) {
    console.error('Failed to save current operator', err);
  }
}

export function exportBackupJSON(): string {
  const data = {
    exportedAt: new Date().toISOString(),
    cars: loadCars(),
    history: loadHistory(),
    pending: loadPending(),
    pricing: loadPricing(),
    settings: loadSettings(),
    operators: loadOperators(),
  };
  return JSON.stringify(data, null, 2);
}

export function restoreBackupJSON(jsonString: string): boolean {
  try {
    const data = JSON.parse(jsonString);
    if (data.cars) saveCars(data.cars);
    if (data.history) saveHistory(data.history);
    if (data.pending) savePending(data.pending);
    if (data.pricing) savePricing(data.pricing);
    if (data.settings) saveSettings(data.settings);
    if (data.operators) saveOperators(data.operators);
    return true;
  } catch (e) {
    console.error('Failed to restore backup', e);
    return false;
  }
}

export function resetAllData(): void {
  saveCars(INITIAL_CARS);
  saveHistory(INITIAL_HISTORY);
  savePending(INITIAL_PENDING);
  savePricing(DEFAULT_PRICING);
  saveSettings(DEFAULT_SETTINGS);
  saveOperators(DEFAULT_OPERATORS);
  saveCurrentOperator(null);
}
