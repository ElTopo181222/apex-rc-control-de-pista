import { Car, RentalHistoryItem, PendingCredit, PricingConfig, OperatorSettings, PromoPackage, CashShift } from '../types';

const STORAGE_KEYS = {
  CARS: 'apex_rc_cars_v1',
  HISTORY: 'apex_rc_history_v1',
  PENDING: 'apex_rc_pending_v1',
  PRICING: 'apex_rc_pricing_v1',
  SETTINGS: 'apex_rc_settings_v1',
  OPERATORS: 'apex_rc_operators_v1',
  CURRENT_OPERATOR: 'apex_rc_current_operator_v1',
  PROMOS: 'apex_rc_promos_v1',
  SHIFTS: 'apex_rc_shifts_v1',
  THEME: 'apex_rc_theme_v1',
};

export const DEFAULT_OPERATORS: string[] = [];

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
    carCount: 3,
    badge: '3 AUTOS',
  },
  {
    id: 'promo-2',
    title: 'Doble Turno 40 min',
    description: 'Práctica + Clasificación continuas',
    durationMinutes: 40,
    price: 7500,
    carCount: 1,
    badge: 'POPULAR',
  },
  {
    id: 'promo-3',
    title: 'Pase Piloto VIP 1 Hora',
    description: 'Incluye cambio de modelo en boxes',
    durationMinutes: 60,
    price: 11000,
    carCount: 1,
    badge: 'PRO',
  }
];

export const DEFAULT_SETTINGS: OperatorSettings = {
  operatorName: '',
  trackName: 'APEX TRACK CONSOLE',
  soundAlarmEnabled: true,
  alarmVolume: 0.8,
};

export const INITIAL_CARS: Car[] = [];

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

export const INITIAL_HISTORY: RentalHistoryItem[] = [];

export const INITIAL_PENDING: PendingCredit[] = [];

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

export function loadPromos(): PromoPackage[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROMOS);
    return raw ? JSON.parse(raw) : DEFAULT_PROMOS;
  } catch (err) {
    console.error('Failed to load promos', err);
    return DEFAULT_PROMOS;
  }
}

export function savePromos(promos: PromoPackage[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.PROMOS, JSON.stringify(promos));
  } catch (err) {
    console.error('Failed to save promos', err);
  }
}

export function loadShifts(): CashShift[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SHIFTS);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error('Failed to load cash shifts', err);
    return [];
  }
}

export function saveShifts(shifts: CashShift[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SHIFTS, JSON.stringify(shifts));
  } catch (err) {
    console.error('Failed to save cash shifts', err);
  }
}

export type Theme = 'dark' | 'light';

export function loadTheme(): Theme {
  try {
    return localStorage.getItem(STORAGE_KEYS.THEME) === 'light' ? 'light' : 'dark';
  } catch (err) {
    console.error('Failed to load theme', err);
    return 'dark';
  }
}

export function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  } catch (err) {
    console.error('Failed to save theme', err);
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
    promos: loadPromos(),
    shifts: loadShifts(),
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
    if (data.promos) savePromos(data.promos);
    if (data.shifts) saveShifts(data.shifts);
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
  savePromos(DEFAULT_PROMOS);
  saveShifts([]);
  saveCurrentOperator(null);
}
