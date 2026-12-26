import React, { useState } from 'react';
import { Car, CashShift, RentalHistoryItem } from '../types';
import { RecaudacionSection } from './RecaudacionSection';
import { CajaSection } from './CajaSection';
import { ReportesSection } from './ReportesSection';

interface RecaudacionTabsProps {
  history: RentalHistoryItem[];
  cars: Car[];
  shifts: CashShift[];
  operatorName: string;
  onUpdateShifts: (shifts: CashShift[]) => void;
}

const TABS = { dia: 'Por día', caja: 'Caja por turno', reportes: 'Reportes' };

export const RecaudacionTabs: React.FC<RecaudacionTabsProps> = ({ history, cars, shifts, operatorName, onUpdateShifts }) => {
  const [tab, setTab] = useState<keyof typeof TABS>('dia');
  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        {(Object.keys(TABS) as (keyof typeof TABS)[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-xs font-bold ${
              tab === t ? 'bg-pit-primary text-pit-on-primary' : 'bg-pit-card text-pit-muted border border-pit-line hover:text-pit-strong'
            }`}
          >
            {TABS[t]}
          </button>
        ))}
      </div>
      {tab === 'dia' && <RecaudacionSection history={history} />}
      {tab === 'caja' && (
        <CajaSection shifts={shifts} history={history} cars={cars} operatorName={operatorName} onUpdateShifts={onUpdateShifts} />
      )}
      {tab === 'reportes' && <ReportesSection history={history} />}
    </div>
  );
};
