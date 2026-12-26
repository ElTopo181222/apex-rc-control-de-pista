import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import {
  LayoutDashboard,
  History as HistoryIcon,
  DollarSign,
  Bookmark,
  Settings as SettingsIcon,
  Zap,
  Clock,
  Car as CarIcon,
  Radio,
  UserCheck,
  Sparkles,
  Menu,
  X,
  Volume2,
  Sun,
  Moon
} from 'lucide-react';
import {
  Car,
  ActiveRental,
  RentalHistoryItem,
  PendingCredit,
  PricingConfig,
  OperatorSettings,
  PromoPackage,
  CashShift,
  PaymentMethod
} from './types';
import {
  loadCars,
  saveCars,
  loadHistory,
  saveHistory,
  loadPending,
  savePending,
  loadPricing,
  savePricing,
  loadSettings,
  saveSettings,
  loadOperators,
  saveOperators,
  loadCurrentOperator,
  saveCurrentOperator,
  loadPromos,
  savePromos,
  loadShifts,
  saveShifts,
  exportBackupJSON,
  loadTheme,
  saveTheme,
  Theme,
  getTodayString
} from './utils/storage';
import { playRaceFinishAlarm, playUiClickSound } from './utils/audio';
import { desktop, BackupStatus } from './utils/desktop';
import { getRemainingMs, getUnconfirmedTimeUps, isTrackPaused, splitPrice } from './utils/rental';
import { InicioSection } from './components/InicioSection';
import { HistorialSection } from './components/HistorialSection';
import { RecaudacionTabs } from './components/RecaudacionTabs';
import { PendientesSection } from './components/PendientesSection';
import { ConfiguracionSection } from './components/ConfiguracionSection';
import { RentCarModal } from './components/RentCarModal';
import { ActiveRentalModal } from './components/ActiveRentalModal';
import { TimeUpModal } from './components/TimeUpModal';
import { AssignPendingModal } from './components/AssignPendingModal';
import { OperatorLoginModal } from './components/OperatorLoginModal';

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<'inicio' | 'historial' | 'recaudacion' | 'pendientes' | 'configuracion'>('inicio');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Tema visual
  const [theme, setTheme] = useState<Theme>(() => loadTheme());
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    saveTheme(theme);
  }, [theme]);

  // Operator Profiles
  const [operators, setOperators] = useState<string[]>(() => loadOperators());
  const [currentOperator, setCurrentOperator] = useState<string | null>(() => loadCurrentOperator());
  const [showOperatorModal, setShowOperatorModal] = useState<boolean>(() => !loadCurrentOperator());

  // Persistent States
  const [cars, setCars] = useState<Car[]>(() => loadCars());
  const [history, setHistory] = useState<RentalHistoryItem[]>(() => loadHistory());
  const [pendingCredits, setPendingCredits] = useState<PendingCredit[]>(() => loadPending());
  const [pricing, setPricing] = useState<PricingConfig>(() => loadPricing());
  const [settings, setSettings] = useState<OperatorSettings>(() => loadSettings());
  const [promos, setPromos] = useState<PromoPackage[]>(() => loadPromos());
  const [shifts, setShifts] = useState<CashShift[]>(() => loadShifts());

  // Respaldo automático: a los pocos segundos de cada cambio se actualiza la copia del día
  const [backupStatus, setBackupStatus] = useState<BackupStatus>({});
  useEffect(() => {
    // Sin datos no se respalda, para no pisar una copia buena si se vació el almacenamiento
    if (!desktop || (cars.length === 0 && history.length === 0 && pendingCredits.length === 0)) return;
    const timer = setTimeout(async () => {
      try {
        const file = await desktop.saveBackup(exportBackupJSON(), 'diario');
        setBackupStatus({ at: Date.now(), file });
      } catch (err) {
        console.error('Automatic backup failed', err);
        setBackupStatus((prev) => ({ ...prev, error: err instanceof Error ? err.message : String(err) }));
      }
    }, 3000);
    return () => clearTimeout(timer);
  }, [cars, history, pendingCredits, pricing, settings, operators, promos, shifts]);

  // Clock
  const [currentTime, setCurrentTime] = useState<number>(Date.now());

  // Modals
  const [selectedAvailableCar, setSelectedAvailableCar] = useState<Car | null>(null);
  const [selectedActiveCar, setSelectedActiveCar] = useState<Car | null>(null);
  const [openInAddTime, setOpenInAddTime] = useState(false);
  const [alertAddTimeCarId, setAlertAddTimeCarId] = useState<string | null>(null); // eligió "Otro tiempo" en el aviso
  const [timeUpQueue, setTimeUpQueue] = useState<string[]>(() => getUnconfirmedTimeUps(cars)); // autos con aviso pendiente, en orden
  // Se atienden en el orden en que vencieron: el aviso abierto no cambia de auto si vence otro
  const [timeUpCar = null, ...waitingTimeUpCars] = timeUpQueue
    .map((id) => cars.find((c) => c.id === id && c.currentRental))
    .filter((c): c is Car => c !== undefined);
  const dismissTimeUp = (carId: string) => setTimeUpQueue((queue) => queue.filter((id) => id !== carId));
  const [assigningCredit, setAssigningCredit] = useState<PendingCredit | null>(null);

  // Refs to avoid stale closures in timer interval
  const carsRef = useRef(cars);
  carsRef.current = cars;

  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  // Real-time interval for timer accuracy (runs every second)
  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      setCurrentTime(now);

      // Check for finished rentals
      const currentCars = carsRef.current;
      const finished: Car[] = [];

      const updatedCars = currentCars.map((car) => {
        if (car.status === 'ocupado' && car.currentRental) {
          const remainingMs = getRemainingMs(car.currentRental, now);
          if (remainingMs <= 0 && !car.currentRental.alertAcknowledged) {
            finished.push(car);
            return {
              ...car,
              currentRental: {
                ...car.currentRental,
                alertAcknowledged: true,
              },
            };
          }
        }
        return car;
      });

      if (finished.length > 0) {
        // Una sola alarma aunque venzan varios autos juntos
        if (settingsRef.current.soundAlarmEnabled) {
          playRaceFinishAlarm(settingsRef.current.alarmVolume);
        }
        desktop?.notifyTimeUp(finished.map((c) => `${c.number} ${c.name} - ${c.currentRental?.clientName}`).join('\n'));
        setTimeUpQueue((queue) => [...queue, ...finished.map((c) => c.id)]);
        setCars(updatedCars);
        saveCars(updatedCars);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // La alarma se repite hasta que se atiendan todos los avisos
  // Mientras se elige otro tiempo, el aviso se oculta; si se cierra sin agregar, vuelve a aparecer
  const addingTimeFromAlert = timeUpCar !== null && alertAddTimeCarId === timeUpCar.id;
  const hasPendingTimeUp = timeUpCar !== null && !addingTimeFromAlert;
  useEffect(() => {
    if (!hasPendingTimeUp) return;
    const timer = setInterval(() => {
      if (settingsRef.current.soundAlarmEnabled) {
        playRaceFinishAlarm(settingsRef.current.alarmVolume);
      }
    }, 4000);
    return () => clearInterval(timer);
  }, [hasPendingTimeUp]);

  // Operator Profile Handlers
  const handleSelectOperator = (name: string) => {
    setCurrentOperator(name);
    saveCurrentOperator(name);
    setShowOperatorModal(false);
  };

  const handleAddOperator = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const updated = Array.from(new Set([...operators, trimmed]));
    setOperators(updated);
    saveOperators(updated);
    setCurrentOperator(trimmed);
    saveCurrentOperator(trimmed);
    setShowOperatorModal(false);
  };

  const handleDeleteOperator = (name: string) => {
    const updated = operators.filter((op) => op !== name);
    setOperators(updated);
    saveOperators(updated);
    if (currentOperator === name) {
      const nextOp = updated.length > 0 ? updated[0] : null;
      setCurrentOperator(nextOp);
      saveCurrentOperator(nextOp);
      if (!nextOp) {
        setShowOperatorModal(true);
      }
    }
  };

  // Update & persist cars
  const handleUpdateCars = (newCars: Car[]) => {
    setCars(newCars);
    saveCars(newCars);
  };

  // Update & persist pricing
  const handleUpdatePricing = (newPricing: PricingConfig) => {
    setPricing(newPricing);
    savePricing(newPricing);
  };

  // Update & persist settings
  const handleUpdateSettings = (newSettings: OperatorSettings) => {
    setSettings(newSettings);
    saveSettings(newSettings);
  };

  const handleUpdatePromos = (newPromos: PromoPackage[]) => {
    setPromos(newPromos);
    savePromos(newPromos);
  };

  const handleUpdateShifts = (newShifts: CashShift[]) => {
    setShifts(newShifts);
    saveShifts(newShifts);
  };

  // Pausa o reanuda todos los turnos en pista; al reanudar se corre el final lo que duró la pausa
  const trackPaused = isTrackPaused(cars);
  const handleToggleTrackPause = () => {
    playUiClickSound();
    const now = Date.now();
    handleUpdateCars(
      cars.map((c) => {
        const rental = c.currentRental;
        if (!rental) return c;
        if (trackPaused) {
          if (rental.pausedAt == null) return c;
          const { pausedAt, ...rest } = rental;
          return { ...c, currentRental: { ...rest, endTime: rest.endTime + (now - pausedAt) } };
        }
        return rental.endTime > now ? { ...c, currentRental: { ...rental, pausedAt: now } } : c;
      })
    );
  };

  // Refresh all state from local storage (used after backup restore or reset)
  const handleRefreshAllData = () => {
    const loadedCars = loadCars();
    setCars(loadedCars);
    setTimeUpQueue(getUnconfirmedTimeUps(loadedCars));
    setHistory(loadHistory());
    setPendingCredits(loadPending());
    setPricing(loadPricing());
    setSettings(loadSettings());
    setPromos(loadPromos());
    setShifts(loadShifts());
    setOperators(loadOperators());
    setCurrentOperator(loadCurrentOperator());
  };

  // START RENTAL
  const handleStartRental = (data: {
    clientName: string;
    minutes: number;
    price: number;
    paymentMethod: PaymentMethod;
    notes?: string;
    extraCarIds?: string[];
  }) => {
    if (!selectedAvailableCar) return;
    playUiClickSound();

    const now = Date.now();
    const carIds = [selectedAvailableCar.id, ...(data.extraCarIds || [])];
    const prices = splitPrice(data.price, carIds.length);
    const operatorName = currentOperator || settings.operatorName || 'Mostrador';
    const buildRental = (car: Car, price: number): ActiveRental => ({
      id: `rent-${now}-${car.id}`,
      carId: car.id,
      carNumber: car.number,
      carName: car.name,
      clientName: data.clientName,
      startTime: now,
      endTime: now + data.minutes * 60 * 1000,
      initialMinutes: data.minutes,
      extraMinutes: 0,
      totalMinutes: data.minutes,
      pricePaid: price,
      payments: [{ at: now, amount: price, operatorName }],
      ...(trackPaused ? { pausedAt: now } : {}),
      paymentMethod: data.paymentMethod,
      notes: data.notes,
      alertAcknowledged: false,
      operatorName,
    });

    const updatedCars = cars.map((c) => {
      const index = carIds.indexOf(c.id);
      if (index >= 0) {
        return {
          ...c,
          status: 'ocupado' as const,
          currentRental: buildRental(c, prices[index]),
        };
      }
      return c;
    });

    handleUpdateCars(updatedCars);
    setSelectedAvailableCar(null);
  };

  // ADD EXTRA TIME TO ACTIVE CAR
  const handleAddExtraTime = (carId: string, extraMinutes: number, extraCharge: number) => {
    playUiClickSound();
    dismissTimeUp(carId);
    setAlertAddTimeCarId(null);
    setOpenInAddTime(false);
    const updatedCars = cars.map((c) => {
      if (c.id === carId && c.currentRental) {
        const currentEndTime = Math.max(c.currentRental.pausedAt ?? Date.now(), c.currentRental.endTime);
        const newEndTime = currentEndTime + extraMinutes * 60 * 1000;
        return {
          ...c,
          currentRental: {
            ...c.currentRental,
            endTime: newEndTime,
            extraMinutes: c.currentRental.extraMinutes + extraMinutes,
            totalMinutes: c.currentRental.totalMinutes + extraMinutes,
            pricePaid: c.currentRental.pricePaid + extraCharge,
            // Sin detalle previo (turnos de versiones viejas), el cobro inicial cuenta al inicio del turno
            payments: [
              ...(c.currentRental.payments || [
                { at: c.currentRental.startTime, amount: c.currentRental.pricePaid, operatorName: c.currentRental.operatorName || 'Mostrador' },
              ]),
              { at: Date.now(), amount: extraCharge, operatorName: currentOperator || 'Mostrador' },
            ],
            alertAcknowledged: false, // reset alert if time was added after expiration
          },
        };
      }
      return c;
    });

    handleUpdateCars(updatedCars);

    // Refresh selectedActiveCar if currently open
    if (selectedActiveCar && selectedActiveCar.id === carId) {
      const refreshed = updatedCars.find((c) => c.id === carId);
      if (refreshed) setSelectedActiveCar(refreshed);
    }
  };

  // SAVE REMAINING TIME AND RELEASE CAR (OPTION A)
  const handleSaveRemainingAndRelease = (
    carId: string,
    clientName: string,
    remainingMinutes: number,
    note: string
  ) => {
    const car = cars.find((c) => c.id === carId);
    if (!car || !car.currentRental) return;

    dismissTimeUp(carId);
    setAlertAddTimeCarId(null);
    playUiClickSound();
    const ticketId = `TK-${Math.floor(1000 + Math.random() * 9000)}`;

    // 1. Create Pending Credit
    const newCredit: PendingCredit = {
      id: `pend-${Date.now()}`,
      ticketId,
      clientName,
      remainingMinutes,
      originalCarNumber: car.number,
      originalCarName: car.name,
      savedAt: Date.now(),
      note,
      claimed: false,
    };
    const updatedPending = [newCredit, ...pendingCredits];
    setPendingCredits(updatedPending);
    savePending(updatedPending);

    // 2. Add History Record
    const historyItem: RentalHistoryItem = {
      id: `hist-${Date.now()}`,
      carId: car.id,
      carNumber: car.number,
      carName: car.name,
      clientName: car.currentRental.clientName,
      startTime: car.currentRental.startTime,
      endTime: Date.now(),
      minutesRented: car.currentRental.totalMinutes - remainingMinutes,
      pricePaid: car.currentRental.pricePaid,
      payments: car.currentRental.payments,
      paymentMethod: car.currentRental.paymentMethod,
      status: 'tiempo_guardado',
      savedRemainingMinutes: remainingMinutes,
      dateString: getTodayString(),
      ticketId,
      operatorName: car.currentRental.operatorName || currentOperator || 'Mostrador',
    };
    const updatedHistory = [historyItem, ...history];
    setHistory(updatedHistory);
    saveHistory(updatedHistory);

    // 3. Release Car back to 'disponible'
    const updatedCars = cars.map((c) => {
      if (c.id === carId) {
        return {
          ...c,
          status: 'disponible' as const,
          currentRental: null,
        };
      }
      return c;
    });
    handleUpdateCars(updatedCars);

    setSelectedActiveCar(null);
  };

  // CANCEL DEFINITIVE WITH FULL CHARGE (OPTION B)
  const handleCancelDefinitive = (carId: string) => {
    const car = cars.find((c) => c.id === carId);
    if (!car || !car.currentRental) return;

    dismissTimeUp(carId);
    setAlertAddTimeCarId(null);
    playUiClickSound();

    // 1. Add History Record
    const historyItem: RentalHistoryItem = {
      id: `hist-${Date.now()}`,
      carId: car.id,
      carNumber: car.number,
      carName: car.name,
      clientName: car.currentRental.clientName,
      startTime: car.currentRental.startTime,
      endTime: Date.now(),
      minutesRented: car.currentRental.totalMinutes,
      pricePaid: car.currentRental.pricePaid,
      payments: car.currentRental.payments,
      paymentMethod: car.currentRental.paymentMethod,
      status: 'cancelado_con_cobro',
      dateString: getTodayString(),
      ticketId: `TCK-${Math.floor(1000 + Math.random() * 9000)}`,
      operatorName: car.currentRental.operatorName || currentOperator || 'Mostrador',
    };
    const updatedHistory = [historyItem, ...history];
    setHistory(updatedHistory);
    saveHistory(updatedHistory);

    // 2. Release Car
    const updatedCars = cars.map((c) => {
      if (c.id === carId) {
        return {
          ...c,
          status: 'disponible' as const,
          currentRental: null,
        };
      }
      return c;
    });
    handleUpdateCars(updatedCars);

    setSelectedActiveCar(null);
  };

  // FINISH NORMAL
  const handleFinishNormal = (carId: string) => {
    const car = cars.find((c) => c.id === carId);
    if (!car || !car.currentRental) return;

    playUiClickSound();

    dismissTimeUp(carId);
    setAlertAddTimeCarId(null);

    // 1. Add History
    const historyItem: RentalHistoryItem = {
      id: `hist-${Date.now()}`,
      carId: car.id,
      carNumber: car.number,
      carName: car.name,
      clientName: car.currentRental.clientName,
      startTime: car.currentRental.startTime,
      endTime: Date.now(),
      minutesRented: car.currentRental.totalMinutes,
      pricePaid: car.currentRental.pricePaid,
      payments: car.currentRental.payments,
      paymentMethod: car.currentRental.paymentMethod,
      status: 'completado',
      dateString: getTodayString(),
      ticketId: `TCK-${Math.floor(1000 + Math.random() * 9000)}`,
      operatorName: car.currentRental.operatorName || currentOperator || 'Mostrador',
    };
    const updatedHistory = [historyItem, ...history];
    setHistory(updatedHistory);
    saveHistory(updatedHistory);

    // 2. Release Car
    const updatedCars = cars.map((c) => {
      if (c.id === carId) {
        return {
          ...c,
          status: 'disponible' as const,
          currentRental: null,
        };
      }
      return c;
    });
    handleUpdateCars(updatedCars);

    // Si el aviso era de otro auto, no cerrar el panel que estaba en uso
    setSelectedActiveCar((selected) => (selected?.id === carId ? null : selected));
  };

  // ASSIGN PENDING CREDIT TO CAR
  const handleAssignPendingToCar = (targetCarId: string) => {
    if (!assigningCredit) return;
    playUiClickSound();

    const targetCar = cars.find((c) => c.id === targetCarId);
    if (!targetCar) return;

    const now = Date.now();
    const rental: ActiveRental = {
      id: `rent-resume-${Date.now()}`,
      carId: targetCar.id,
      carNumber: targetCar.number,
      carName: targetCar.name,
      clientName: assigningCredit.clientName,
      startTime: now,
      endTime: now + assigningCredit.remainingMinutes * 60 * 1000,
      initialMinutes: assigningCredit.remainingMinutes,
      extraMinutes: 0,
      totalMinutes: assigningCredit.remainingMinutes,
      pricePaid: 0, // already paid previously
      ...(trackPaused ? { pausedAt: now } : {}),
      paymentMethod: 'Efectivo',
      notes: `Reanudación de saldo ticket #${assigningCredit.ticketId}`,
      alertAcknowledged: false,
      operatorName: currentOperator || 'Mostrador',
    };

    // 1. Update Car
    const updatedCars = cars.map((c) => {
      if (c.id === targetCarId) {
        return {
          ...c,
          status: 'ocupado' as const,
          currentRental: rental,
        };
      }
      return c;
    });
    handleUpdateCars(updatedCars);

    // 2. Mark Credit as Claimed
    const updatedPending = pendingCredits.map((c) => {
      if (c.id === assigningCredit.id) {
        return {
          ...c,
          claimed: true,
          claimedAt: Date.now(),
          assignedCarId: targetCarId,
        };
      }
      return c;
    });
    setPendingCredits(updatedPending);
    savePending(updatedPending);

    setAssigningCredit(null);
    setActiveTab('inicio');
  };

  // MANUAL ADD PENDING CREDIT
  const handleAddManualCredit = (data: {
    clientName: string;
    remainingMinutes: number;
    note: string;
  }) => {
    const newCredit: PendingCredit = {
      id: `pend-${Date.now()}`,
      ticketId: `TK-${Math.floor(1000 + Math.random() * 9000)}`,
      clientName: data.clientName,
      remainingMinutes: data.remainingMinutes,
      originalCarNumber: '#--',
      originalCarName: 'Carga mostrador',
      savedAt: Date.now(),
      note: data.note,
      claimed: false,
    };
    const updated = [newCredit, ...pendingCredits];
    setPendingCredits(updated);
    savePending(updated);
  };

  // DELETE PENDING CREDIT
  const handleDeletePendingCredit = (creditId: string) => {
    const updated = pendingCredits.filter((c) => c.id !== creditId);
    setPendingCredits(updated);
    savePending(updated);
  };

  // DELETE HISTORY ITEM
  const handleDeleteHistoryItem = (itemId: string) => {
    playUiClickSound();
    const updated = history.filter((h) => h.id !== itemId);
    setHistory(updated);
    saveHistory(updated);
  };

  // UPDATE HISTORY PAYMENT METHOD
  const handleUpdatePaymentMethod = (itemId: string, newMethod: PaymentMethod) => {
    playUiClickSound();
    const updated = history.map((h) => {
      if (h.id === itemId) {
        return {
          ...h,
          paymentMethod: newMethod,
        };
      }
      return h;
    });
    setHistory(updated);
    saveHistory(updated);
  };

  // Quick helper counts
  const occupiedCount = cars.filter((c) => c.status === 'ocupado').length;
  const availableCount = cars.filter((c) => c.status === 'disponible').length;
  const activePendingCount = pendingCredits.filter((c) => !c.claimed).length;

  // Format current clock time
  const currentFormattedClock = new Date(currentTime).toLocaleTimeString('es-AR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <div className="min-h-screen bg-pit-page text-pit-body flex flex-col font-['Inter_Variable',sans-serif]">
      {/* ====================================================================
          TOP PIT-LANE TELEMETRY HEADER
          ==================================================================== */}
      <header className="sticky top-0 z-40 bg-pit-page/95 backdrop-blur-md border-b border-pit-line px-4 lg:px-8 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Brand & Track Status */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('inicio')}>
              <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-pit-primary to-pit-primary-glow flex items-center justify-center text-slate-950 font-black shadow-lg shadow-cyan-500/20">
                <Zap className="w-5 h-5 fill-slate-950" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-base font-black tracking-tight text-pit-strong font-heading">
                    APEX<span className="text-pit-accent">.RC</span>
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-pit-raised text-pit-muted">
                    v1.1 OFFLINE
                  </span>
                </div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-pit-muted block">
                  Track Management
                </span>
              </div>
            </div>

            {/* Pista Activa indicator */}
            <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{trackPaused ? 'PISTA PAUSADA' : 'PISTA ACTIVA'}</span>
            </div>
          </div>

          {/* Central Live Telemetry Indicators */}
          <div className="hidden md:flex items-center gap-5 text-xs font-mono-telemetry">
            {/* Clock */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-pit-card border border-pit-line text-pit-strong">
              <Clock className="w-3.5 h-3.5 text-pit-accent" />
              <span className="font-bold text-sm tracking-wide">{currentFormattedClock}</span>
            </div>

            {/* En Pista */}
            <div className="flex items-center gap-1.5 text-pit-muted">
              <span className="w-2 h-2 rounded-full bg-pit-hot" />
              <span>En Pista:</span>
              <strong className="text-pit-strong font-bold">{occupiedCount}/{cars.length}</strong>
            </div>

            {/* Disponibles */}
            <div className="flex items-center gap-1.5 text-pit-muted">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>Disponibles:</span>
              <strong className="text-emerald-400 font-bold">{availableCount}</strong>
            </div>
          </div>

          {/* Operator Status & Switcher */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-pit-card hover:bg-pit-panel-hover border border-pit-line text-xs font-bold text-pit-strong transition-colors cursor-pointer"
              title={theme === 'light' ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro (para usar al sol)'}
            >
              {theme === 'light' ? <Moon className="w-3.5 h-3.5 text-pit-accent" /> : <Sun className="w-3.5 h-3.5 text-pit-accent" />}
              <span className="hidden sm:inline">{theme === 'light' ? 'Oscuro' : 'Claro'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowOperatorModal(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-pit-card hover:bg-pit-panel-hover border border-pit-line hover:border-pit-accent/50 text-xs transition-colors cursor-pointer group"
              title="Cambiar operador de turno"
            >
              <UserCheck className="w-3.5 h-3.5 text-pit-accent group-hover:scale-110 transition-transform" />
              <span className="text-pit-muted hidden sm:inline">Operador:</span>
              <span className="font-bold text-pit-strong max-w-[120px] truncate">
                {currentOperator || 'Seleccionar'}
              </span>
              <span className="text-[10px] text-pit-accent underline ml-0.5">
                Cambiar
              </span>
            </button>

            {/* Mobile menu toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 md:hidden rounded-lg bg-pit-card border border-pit-line text-pit-body"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Desktop Navigation Tabs */}
        <div className="hidden md:flex items-center gap-1 max-w-7xl mx-auto mt-3 pt-2 border-t border-pit-line-faint">
          {[
            { id: 'inicio', label: 'Inicio', icon: LayoutDashboard },
            { id: 'historial', label: 'Historial', icon: HistoryIcon },
            { id: 'recaudacion', label: 'Recaudación', icon: DollarSign },
            {
              id: 'pendientes',
              label: 'Pendientes',
              icon: Bookmark,
              badge: activePendingCount > 0 ? activePendingCount : null,
            },
            { id: 'configuracion', label: 'Configuración', icon: SettingsIcon },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-pit-primary text-pit-on-primary shadow-md shadow-cyan-500/10'
                    : 'text-pit-muted hover:text-pit-strong hover:bg-pit-panel'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono-telemetry font-black ${
                      isActive ? 'bg-pit-on-primary text-pit-accent' : 'bg-pit-hot text-slate-950'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden pt-3 border-t border-pit-line space-y-1">
            {[
              { id: 'inicio', label: 'Inicio (Pista)', icon: LayoutDashboard },
              { id: 'historial', label: 'Historial', icon: HistoryIcon },
              { id: 'recaudacion', label: 'Recaudación', icon: DollarSign },
              {
                id: 'pendientes',
                label: 'Pendientes',
                icon: Bookmark,
                badge: activePendingCount > 0 ? activePendingCount : null,
              },
              { id: 'configuracion', label: 'Configuración', icon: SettingsIcon },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id as any);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full px-4 py-2.5 rounded-lg text-xs font-bold flex items-center justify-between transition-colors ${
                    isActive
                      ? 'bg-pit-primary text-pit-on-primary'
                      : 'text-pit-muted hover:bg-pit-card hover:text-pit-strong'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </div>
                  {tab.badge && (
                    <span className="px-1.5 py-0.5 rounded-full bg-pit-hot text-slate-950 text-[10px] font-bold">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* ====================================================================
          MAIN VIEWPORT CONTENT
          ==================================================================== */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-8">
        {activeTab === 'inicio' && (
          <InicioSection
            cars={cars}
            currentTime={currentTime}
            trackPaused={trackPaused}
            onToggleTrackPause={handleToggleTrackPause}
            onSelectAvailableCar={(car) => setSelectedAvailableCar(car)}
            onSelectActiveCar={(car) => {
              setOpenInAddTime(false);
              setSelectedActiveCar(car);
            }}
            onAddTime={(car) => {
              setOpenInAddTime(true);
              setSelectedActiveCar(car);
            }}
            onOpenPendingSection={() => setActiveTab('pendientes')}
            pendingCreditsCount={activePendingCount}
          />
        )}

        {activeTab === 'historial' && (
          <HistorialSection
            history={history}
            onDeleteHistoryItem={handleDeleteHistoryItem}
            onUpdatePaymentMethod={handleUpdatePaymentMethod}
          />
        )}

        {activeTab === 'recaudacion' && (
          <RecaudacionTabs
            history={history}
            cars={cars}
            shifts={shifts}
            operatorName={currentOperator || 'Mostrador'}
            onUpdateShifts={handleUpdateShifts}
          />
        )}

        {activeTab === 'pendientes' && (
          <PendientesSection
            pendingCredits={pendingCredits}
            availableCars={cars.filter((c) => c.status === 'disponible')}
            onOpenAssignModal={(credit) => setAssigningCredit(credit)}
            onAddManualCredit={handleAddManualCredit}
            onDeleteCredit={handleDeletePendingCredit}
          />
        )}

        {activeTab === 'configuracion' && (
          <ConfiguracionSection
            cars={cars}
            pricing={pricing}
            settings={settings}
            onUpdateCars={handleUpdateCars}
            onUpdatePricing={handleUpdatePricing}
            promos={promos}
            onUpdatePromos={handleUpdatePromos}
            onUpdateSettings={handleUpdateSettings}
            onRefreshAllData={handleRefreshAllData}
            backupStatus={backupStatus}
          />
        )}
      </main>

      {/* ====================================================================
          MODALS & DIALOGS
          ==================================================================== */}

      {/* 1. Rent Car Modal */}
      {selectedAvailableCar && (
        <RentCarModal
          car={selectedAvailableCar}
          pricing={pricing}
          promos={promos}
          otherAvailableCars={cars.filter((c) => c.status === 'disponible' && c.id !== selectedAvailableCar.id)}
          operatorName={currentOperator || undefined}
          pendingCount={activePendingCount}
          onClose={() => setSelectedAvailableCar(null)}
          onConfirm={handleStartRental}
          onOpenPendingSelector={() => {
            setSelectedAvailableCar(null);
            setActiveTab('pendientes');
          }}
        />
      )}

      {/* 2. Active Rental Inspection / Extra Time / Cancel Modal */}
      {selectedActiveCar && selectedActiveCar.currentRental && (
        <ActiveRentalModal
          key={`${selectedActiveCar.id}-${addingTimeFromAlert}`}
          car={selectedActiveCar}
          rental={selectedActiveCar.currentRental}
          pricing={pricing}
          initialTab={openInAddTime ? 'add_time' : 'info'}
          remainingSeconds={Math.max(0, Math.floor(getRemainingMs(selectedActiveCar.currentRental, currentTime) / 1000))}
          onClose={() => {
            setSelectedActiveCar(null);
            setAlertAddTimeCarId(null);
          }}
          onAddExtraTime={(extraMinutes, extraCharge) => handleAddExtraTime(selectedActiveCar.id, extraMinutes, extraCharge)}
          onSaveRemainingAndRelease={(clientName, remainingMinutes, note) =>
            handleSaveRemainingAndRelease(selectedActiveCar.id, clientName, remainingMinutes, note)
          }
          onCancelDefinitive={() => handleCancelDefinitive(selectedActiveCar.id)}
          onFinishNormal={() => handleFinishNormal(selectedActiveCar.id)}
        />
      )}

      {/* 3. Finished Race / Time Up Siren Modal */}
      {timeUpCar && !addingTimeFromAlert && (
        <TimeUpModal
          key={timeUpCar.id}
          car={timeUpCar}
          waitingCars={waitingTimeUpCars}
          onOtherTime={() => {
            setAlertAddTimeCarId(timeUpCar.id);
            setOpenInAddTime(true);
            setSelectedActiveCar(timeUpCar);
          }}
          pricing={pricing}
          onDismiss={() => handleFinishNormal(timeUpCar.id)}
          onAddExtraTime={(extraMinutes, extraCharge) => {
            handleAddExtraTime(timeUpCar.id, extraMinutes, extraCharge);
          }}
        />
      )}

      {/* 4. Assign Pending Credit to Available Car Modal */}
      {assigningCredit && (
        <AssignPendingModal
          pendingCredit={assigningCredit}
          availableCars={cars.filter((c) => c.status === 'disponible')}
          onClose={() => setAssigningCredit(null)}
          onAssignToCar={handleAssignPendingToCar}
        />
      )}

      {/* 5. Operator Login / Switcher Modal */}
      <OperatorLoginModal
        isOpen={showOperatorModal || !currentOperator}
        currentOperator={currentOperator}
        operators={operators}
        onSelectOperator={handleSelectOperator}
        onAddOperator={handleAddOperator}
        onDeleteOperator={handleDeleteOperator}
        onClose={currentOperator ? () => setShowOperatorModal(false) : undefined}
      />
    </div>
  );
}
