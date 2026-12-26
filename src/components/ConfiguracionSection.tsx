import React, { useState } from 'react';
import { Plus, Trash2, Edit3, DollarSign, Car as CarIcon, Volume2, Save, RotateCcw, Download, Upload, CheckCircle2, Wrench, ShieldCheck, AlertTriangle } from 'lucide-react';
import { Car, PricingConfig, OperatorSettings, PromoPackage } from '../types';
import { desktop, BackupStatus } from '../utils/desktop';
import { PromosEditor } from './PromosEditor';
import { playRaceFinishAlarm } from '../utils/audio';
import { exportBackupJSON, restoreBackupJSON, resetAllData, formatCurrency } from '../utils/storage';

interface ConfiguracionSectionProps {
  cars: Car[];
  pricing: PricingConfig;
  settings: OperatorSettings;
  onUpdateCars: (cars: Car[]) => void;
  onUpdatePricing: (pricing: PricingConfig) => void;
  promos: PromoPackage[];
  onUpdatePromos: (promos: PromoPackage[]) => void;
  onUpdateSettings: (settings: OperatorSettings) => void;
  onRefreshAllData: () => void;
  backupStatus: BackupStatus;
}

export const ConfiguracionSection: React.FC<ConfiguracionSectionProps> = ({
  cars,
  pricing,
  settings,
  onUpdateCars,
  onUpdatePricing,
  promos,
  onUpdatePromos,
  onUpdateSettings,
  onRefreshAllData,
  backupStatus,
}) => {
  // Pricing state
  const [localPricing, setLocalPricing] = useState<PricingConfig>(pricing);
  const [pricingSaved, setPricingSaved] = useState(false);

  // Settings state
  const [localSettings, setLocalSettings] = useState<OperatorSettings>(settings);
  const [settingsSaved, setSettingsSaved] = useState(false);

  // Car Modal
  const [showCarModal, setShowCarModal] = useState(false);
  const [editingCar, setEditingCar] = useState<Car | null>(null);
  const [carNumber, setCarNumber] = useState('');
  const [carName, setCarName] = useState('');
  const [carCategory, setCarCategory] = useState('On-Road Touring');
  const [carStatus, setCarStatus] = useState<'disponible' | 'mantenimiento'>('disponible');
  const [maintNote, setMaintNote] = useState('');
  const [carToDelete, setCarToDelete] = useState<Car | null>(null);
  const [carErrorAlert, setCarErrorAlert] = useState<string | null>(null);

  // Backup file ref
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Save Pricing
  const handleSavePricing = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdatePricing(localPricing);
    setPricingSaved(true);
    setTimeout(() => setPricingSaved(false), 2000);
  };

  // Save Operator Settings
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings(localSettings);
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2000);
  };

  // Add / Edit Car
  const openNewCarModal = () => {
    setEditingCar(null);
    const nextNum = `#${String(cars.length + 1).padStart(2, '0')}`;
    setCarNumber(nextNum);
    setCarName('');
    setCarCategory('On-Road Touring');
    setCarStatus('disponible');
    setMaintNote('');
    setShowCarModal(true);
  };

  const openEditCarModal = (car: Car) => {
    setEditingCar(car);
    setCarNumber(car.number);
    setCarName(car.name);
    setCarCategory(car.category);
    setCarStatus(car.status === 'mantenimiento' ? 'mantenimiento' : 'disponible');
    setMaintNote(car.maintenanceNote || '');
    setShowCarModal(true);
  };

  const handleSaveCar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!carName.trim()) return;

    if (editingCar) {
      const updated = cars.map((c) => {
        if (c.id === editingCar.id) {
          return {
            ...c,
            number: carNumber.trim(),
            name: carName.trim(),
            category: carCategory.trim(),
            status: c.status === 'ocupado' ? 'ocupado' : carStatus,
            maintenanceNote: carStatus === 'mantenimiento' ? maintNote : '',
          };
        }
        return c;
      });
      onUpdateCars(updated);
    } else {
      const newCar: Car = {
        id: `car-${Date.now()}`,
        number: carNumber.trim(),
        name: carName.trim(),
        category: carCategory.trim(),
        transponderId: `TX-${Math.floor(1000 + Math.random() * 9000)}`,
        status: carStatus,
        maintenanceNote: carStatus === 'mantenimiento' ? maintNote : '',
        currentRental: null,
      };
      onUpdateCars([...cars, newCar]);
    }
    setShowCarModal(false);
  };

  const handleDeleteCarClick = (carId: string) => {
    const car = cars.find((c) => c.id === carId);
    if (!car) return;
    if (car.status === 'ocupado') {
      setCarErrorAlert('No podés eliminar un auto que está corriendo en pista actualmente. Finalizá el turno primero.');
      return;
    }
    setCarToDelete(car);
  };

  const confirmDeleteCar = () => {
    if (carToDelete) {
      onUpdateCars(cars.filter((c) => c.id !== carToDelete.id));
      setCarToDelete(null);
    }
  };

  // Sound Test
  const handleTestAlarm = () => {
    playRaceFinishAlarm(localSettings.alarmVolume);
  };

  // Export
  const handleExportBackup = () => {
    const json = exportBackupJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `backup_apex_rc_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Guarda una copia aparte antes de pisar los datos; si falla, no se sigue
  const backupBeforeOverwrite = async (): Promise<boolean> => {
    if (!desktop) return true;
    try {
      await desktop.saveBackup(exportBackupJSON(), 'previo');
      return true;
    } catch (err) {
      console.error('Backup before overwrite failed', err);
      alert('No se pudo guardar una copia de los datos actuales, así que no se cambió nada.');
      return false;
    }
  };

  // Import
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      const content = event.target?.result as string;
      if (content) {
        if (!(await backupBeforeOverwrite())) return;
        const ok = restoreBackupJSON(content);
        if (ok) {
          alert('¡Copia de seguridad restaurada con éxito!');
          onRefreshAllData();
        } else {
          alert('Error al leer el archivo de backup JSON.');
        }
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-pit-card border border-pit-line rounded-xl">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-wider text-pit-accent block">
            Estación de Pit Lane & Tarifario
          </span>
          <h2 className="text-xl font-black text-pit-strong font-heading">
            Configuración del Sistema
          </h2>
        </div>
        <span className="text-xs text-pit-muted">
          {cars.length} autos en flota • Modo 100% Offline
        </span>
      </div>

      {/* SECTION 1: PARQUE AUTOMOTOR (FLEET MANAGEMENT) */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-pit-strong flex items-center gap-2">
              <CarIcon className="w-5 h-5 text-pit-accent" />
              Parque Automotor RC ({cars.length} unidades)
            </h3>
            <p className="text-xs text-pit-muted">
              Agregá o quitá autos por rotura, mantenimiento o incorporación de nuevas unidades.
            </p>
          </div>

          <button
            type="button"
            onClick={openNewCarModal}
            className="py-2.5 px-4 rounded-lg bg-pit-primary hover:bg-pit-primary-hover text-pit-on-primary text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow transition-all active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" />
            Agregar Nuevo Auto a la Flota
          </button>
        </div>

        {/* Cars List Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {cars.map((car) => {
            const isMaint = car.status === 'mantenimiento';
            const isOccupied = car.status === 'ocupado';
            return (
              <div
                key={car.id}
                className="p-4 bg-pit-card border border-pit-line rounded-xl space-y-3 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-black font-mono-telemetry text-pit-strong">
                        {car.number}
                      </span>
                      <div>
                        <h4 className="text-sm font-bold text-pit-strong">{car.name}</h4>
                        <span className="text-[11px] text-pit-muted block">{car.category}</span>
                      </div>
                    </div>

                    <span className={`text-[10px] px-2 py-0.5 rounded font-black uppercase tracking-wider ${
                      isOccupied
                        ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                        : isMaint
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    }`}>
                      {isOccupied ? 'En Pista' : isMaint ? 'En Taller' : 'Activo'}
                    </span>
                  </div>

                  {car.maintenanceNote && (
                    <div className="mt-2 pt-2 border-t border-pit-line text-xs">
                      <p className="text-[11px] text-amber-300 italic">
                        Nota: {car.maintenanceNote}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex gap-2 pt-2 border-t border-pit-line">
                  <button
                    type="button"
                    onClick={() => openEditCarModal(car)}
                    className="flex-1 py-1.5 px-2 rounded bg-pit-raised hover:bg-pit-raised-hover text-pit-strong text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCarClick(car.id)}
                    className="py-1.5 px-2.5 rounded bg-red-950/20 hover:bg-red-950/40 text-red-400 text-xs font-semibold flex items-center justify-center transition-colors"
                    title="Eliminar auto"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: CONFIGURACIÓN DE PRECIOS */}
      <div className="p-6 bg-pit-card border border-pit-line rounded-xl space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-pit-strong flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-pit-ok" />
              Tarifario de Bloques de Tiempo
            </h3>
            <p className="text-xs text-pit-muted">
              Ajustá los precios para los turnos estándar de 15, 30, 45 y 60 minutos.
            </p>
          </div>
          {pricingSaved && (
            <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" />
              ¡Precios Guardados!
            </span>
          )}
        </div>

        <form onSubmit={handleSavePricing} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* 15 min */}
            <div className="p-4 bg-pit-page border border-pit-line rounded-xl space-y-2">
              <span className="text-xs uppercase font-bold text-pit-muted block">
                Turno 15 Minutos
              </span>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-pit-muted font-mono-telemetry">$</span>
                <input
                  type="number"
                  min={0}
                  step={100}
                  value={localPricing[15]}
                  onChange={(e) => setLocalPricing({ ...localPricing, 15: parseInt(e.target.value, 10) || 0 })}
                  className="w-full pl-8 pr-3 py-2 bg-pit-card border border-pit-line-strong rounded-lg text-pit-strong font-mono-telemetry font-bold text-base focus:outline-none focus:border-pit-accent"
                />
              </div>
            </div>

            {/* 30 min */}
            <div className="p-4 bg-pit-page border border-pit-line rounded-xl space-y-2">
              <span className="text-xs uppercase font-bold text-pit-muted block">
                Turno 30 Minutos (Popular)
              </span>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-pit-muted font-mono-telemetry">$</span>
                <input
                  type="number"
                  min={0}
                  step={100}
                  value={localPricing[30]}
                  onChange={(e) => setLocalPricing({ ...localPricing, 30: parseInt(e.target.value, 10) || 0 })}
                  className="w-full pl-8 pr-3 py-2 bg-pit-card border border-pit-line-strong rounded-lg text-pit-strong font-mono-telemetry font-bold text-base focus:outline-none focus:border-pit-accent"
                />
              </div>
            </div>

            {/* 45 min */}
            <div className="p-4 bg-pit-page border border-pit-line rounded-xl space-y-2">
              <span className="text-xs uppercase font-bold text-pit-muted block">
                Turno 45 Minutos
              </span>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-pit-muted font-mono-telemetry">$</span>
                <input
                  type="number"
                  min={0}
                  step={100}
                  value={localPricing[45]}
                  onChange={(e) => setLocalPricing({ ...localPricing, 45: parseInt(e.target.value, 10) || 0 })}
                  className="w-full pl-8 pr-3 py-2 bg-pit-card border border-pit-line-strong rounded-lg text-pit-strong font-mono-telemetry font-bold text-base focus:outline-none focus:border-pit-accent"
                />
              </div>
            </div>

            {/* 60 min */}
            <div className="p-4 bg-pit-page border border-pit-line rounded-xl space-y-2">
              <span className="text-xs uppercase font-bold text-pit-muted block">
                Turno 1 Hora (60 Minutos)
              </span>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-pit-muted font-mono-telemetry">$</span>
                <input
                  type="number"
                  min={0}
                  step={100}
                  value={localPricing[60]}
                  onChange={(e) => setLocalPricing({ ...localPricing, 60: parseInt(e.target.value, 10) || 0 })}
                  className="w-full pl-8 pr-3 py-2 bg-pit-card border border-pit-line-strong rounded-lg text-pit-strong font-mono-telemetry font-bold text-base focus:outline-none focus:border-pit-accent"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
            <div className="w-full sm:w-72">
              <label className="text-xs text-pit-muted block mb-1">
                Precio por minuto adicional fuera de bloque:
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-pit-muted font-mono-telemetry">$</span>
                <input
                  type="number"
                  min={0}
                  step={50}
                  value={localPricing.extraPerMinute}
                  onChange={(e) => setLocalPricing({ ...localPricing, extraPerMinute: parseInt(e.target.value, 10) || 0 })}
                  className="w-full pl-8 pr-3 py-1.5 bg-pit-page border border-pit-line-strong rounded-lg text-pit-strong font-mono-telemetry font-bold text-sm focus:outline-none focus:border-pit-accent"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full sm:w-auto py-2.5 px-6 rounded-lg bg-pit-ok hover:bg-pit-ok-hover text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow"
            >
              <Save className="w-4 h-4" />
              Guardar Precios
            </button>
          </div>
        </form>
      </div>

      <PromosEditor promos={promos} onUpdatePromos={onUpdatePromos} />

      {/* SECTION 3: SONIDO & OPERADOR */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Audio Siren Box */}
        <div className="p-6 bg-pit-card border border-pit-line rounded-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-pit-strong flex items-center gap-2">
              <Volume2 className="w-5 h-5 text-pit-accent" />
              Alarma Sonora de Fin de Tiempo
            </h3>
          </div>
          <p className="text-xs text-pit-muted">
            Suena automáticamente cuando el cronómetro de cualquier auto en pista llega a 00:00 (generado por sintetizador de audio del navegador, 100% offline).
          </p>

          <div className="p-4 bg-pit-page border border-pit-line rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-pit-strong">Alarma habilitada:</span>
              <input
                type="checkbox"
                checked={localSettings.soundAlarmEnabled}
                onChange={(e) => {
                  const updated = { ...localSettings, soundAlarmEnabled: e.target.checked };
                  setLocalSettings(updated);
                  onUpdateSettings(updated);
                }}
                className="w-4 h-4 accent-pit-primary cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-pit-muted mb-1">
                <span>Volumen:</span>
                <span className="font-mono-telemetry">{Math.round(localSettings.alarmVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="1.0"
                step="0.05"
                value={localSettings.alarmVolume}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  const updated = { ...localSettings, alarmVolume: val };
                  setLocalSettings(updated);
                  onUpdateSettings(updated);
                }}
                className="w-full accent-pit-primary cursor-pointer"
              />
            </div>

            <button
              type="button"
              onClick={handleTestAlarm}
              className="w-full py-2 px-3 rounded-lg bg-pit-raised hover:bg-pit-raised-hover text-pit-accent text-xs font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <Volume2 className="w-4 h-4" />
              Probar Alarma Sonora Ahora
            </button>
          </div>
        </div>

        {/* Data Persistence & Backups */}
        <div className="p-6 bg-pit-card border border-pit-line rounded-xl space-y-4">
          <h3 className="text-base font-bold text-pit-strong flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-pit-ok" />
            Copia de Seguridad Offline
          </h3>
          <p className="text-xs text-pit-muted">
            Todos los datos residen en el almacenamiento local de este navegador. Podés descargar un archivo de respaldo o importarlo en otro dispositivo.
          </p>

          {desktop && (
            <div className="p-3 bg-pit-page border border-pit-line rounded-lg text-xs space-y-1">
              {backupStatus.error ? (
                <p className="font-bold text-red-400">Falló el respaldo automático: {backupStatus.error}</p>
              ) : (
                <p className="font-bold text-pit-strong">
                  Respaldo automático{' '}
                  {backupStatus.at
                    ? `guardado a las ${new Date(backupStatus.at).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}`
                    : 'activo'}
                </p>
              )}
              <p className="text-pit-muted">Una copia por día en Documentos \ Apex RC Respaldos. Se conservan las últimas 60.</p>
              {backupStatus.file && (
                <button type="button" onClick={() => desktop?.openBackupFolder()} className="font-bold text-pit-accent underline">
                  Abrir carpeta de respaldos
                </button>
              )}
            </div>
          )}

          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={handleExportBackup}
              className="w-full py-2.5 px-4 rounded-lg bg-pit-raised hover:bg-pit-raised-hover text-pit-strong text-xs font-bold flex items-center justify-center gap-2 transition-colors border border-pit-line-bright"
            >
              <Download className="w-4 h-4 text-pit-accent" />
              Descargar Respaldo Completo (JSON)
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-2.5 px-4 rounded-lg bg-pit-panel hover:bg-pit-raised text-pit-body text-xs font-bold flex items-center justify-center gap-2 transition-colors border border-pit-line-strong"
            >
              <Upload className="w-4 h-4 text-emerald-400" />
              Restaurar Respaldo desde Archivo
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".json"
              className="hidden"
            />

            <button
              type="button"
              onClick={async () => {
                if (window.confirm('¿Deseás borrar todos los datos (operadores, autos, historial, saldos y cajas) y volver a los precios y promos por defecto?')) {
                  if (!(await backupBeforeOverwrite())) return;
                  resetAllData();
                  onRefreshAllData();
                }
              }}
              className="w-full py-2 px-4 rounded-lg bg-red-950/20 hover:bg-red-950/40 text-red-300 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reiniciar Datos a Valores por Defecto
            </button>
          </div>
        </div>
      </div>

      {/* Add/Edit Car Modal */}
      {showCarModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-pit-panel border border-pit-line-strong rounded-xl shadow-2xl overflow-hidden p-6 space-y-4">
            <h3 className="text-base font-bold text-pit-strong flex items-center gap-2">
              <CarIcon className="w-5 h-5 text-pit-accent" />
              {editingCar ? `Editar ${editingCar.number}` : 'Agregar Auto a la Flota'}
            </h3>

            <form onSubmit={handleSaveCar} className="space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-1">
                  <label className="text-xs text-pit-muted block mb-1">Número:</label>
                  <input
                    type="text"
                    required
                    placeholder="#09"
                    value={carNumber}
                    onChange={(e) => setCarNumber(e.target.value)}
                    className="w-full px-3 py-2 bg-pit-page border border-pit-line-strong rounded-lg text-pit-strong font-mono-telemetry font-bold text-sm focus:outline-none focus:border-pit-accent"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-xs text-pit-muted block mb-1">Nombre / Modelo:</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Raptor 4S Buggy"
                    value={carName}
                    onChange={(e) => setCarName(e.target.value)}
                    className="w-full px-3 py-2 bg-pit-page border border-pit-line-strong rounded-lg text-pit-strong font-bold text-sm focus:outline-none focus:border-pit-accent"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-pit-muted block mb-1">Categoría / Tipo de Pista:</label>
                <select
                  value={carCategory}
                  onChange={(e) => setCarCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-pit-page border border-pit-line-strong rounded-lg text-pit-strong text-xs focus:outline-none focus:border-pit-accent"
                >
                  <option value="On-Road Touring">On-Road Touring</option>
                  <option value="Drift Spec">Drift Spec</option>
                  <option value="Off-Road Pro">Off-Road Pro</option>
                  <option value="Monster 4x4">Monster 4x4</option>
                  <option value="Open Wheel F1">Open Wheel F1</option>
                  <option value="Desert Off-Road">Desert Off-Road</option>
                  <option value="Short Course Trophy">Short Course Trophy</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-pit-muted block mb-1">Estado de Servicio:</label>
                <select
                  value={carStatus}
                  onChange={(e) => setCarStatus(e.target.value as 'disponible' | 'mantenimiento')}
                  className="w-full px-3 py-2 bg-pit-page border border-pit-line-strong rounded-lg text-pit-strong text-xs focus:outline-none focus:border-pit-accent"
                >
                  <option value="disponible">Activo / Disponible para Alquilar</option>
                  <option value="mantenimiento">En Taller / Mantenimiento (No disponible)</option>
                </select>
              </div>

              {carStatus === 'mantenimiento' && (
                <div>
                  <label className="text-xs text-amber-400 block mb-1">Nota de rotura / reparación:</label>
                  <input
                    type="text"
                    placeholder="Ej: Cambio de corona dentada o servo roto"
                    value={maintNote}
                    onChange={(e) => setMaintNote(e.target.value)}
                    className="w-full px-3 py-2 bg-pit-page border border-amber-500/40 rounded-lg text-pit-strong text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>
              )}

              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCarModal(false)}
                  className="flex-1 py-2.5 rounded-lg bg-pit-raised text-pit-strong text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-[2] py-2.5 rounded-lg bg-pit-primary hover:bg-pit-primary-hover text-pit-on-primary text-xs font-black uppercase tracking-wider"
                >
                  {editingCar ? 'Guardar Cambios' : 'Incorporar Auto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Car In-App Confirmation Modal */}
      {carToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-pit-panel border border-red-500/30 rounded-xl p-6 shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div className="text-center space-y-1">
              <h3 className="text-base font-bold text-pit-strong">¿Dar de baja auto de la flota?</h3>
              <p className="text-xs text-pit-muted">
                ¿Confirmás dar de baja el auto <strong>{carToDelete.number} {carToDelete.name}</strong> ({carToDelete.category})? Esta acción lo quitará de la grilla de pista.
              </p>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCarToDelete(null)}
                className="flex-1 py-2.5 rounded-lg bg-pit-raised text-pit-strong text-xs font-semibold"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDeleteCar}
                className="flex-1 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
              >
                Sí, Eliminar Auto
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Car Error Alert Dialog */}
      {carErrorAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-pit-panel border border-amber-500/30 rounded-xl p-6 shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="text-center space-y-1">
              <h3 className="text-base font-bold text-pit-strong">Operación no permitida</h3>
              <p className="text-xs text-pit-body">
                {carErrorAlert}
              </p>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setCarErrorAlert(null)}
                className="w-full py-2.5 rounded-lg bg-pit-raised hover:bg-pit-raised-hover text-pit-strong text-xs font-bold"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
