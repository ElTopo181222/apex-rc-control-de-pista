// Funciones de la app de escritorio (preload.cjs). En el navegador no existen.
interface ApexDesktop {
  saveBackup: (json: string, kind: 'diario' | 'previo') => Promise<string>;
  openBackupFolder: () => Promise<void>;
  notifyTimeUp: (body: string) => void;
}

export const desktop = (window as unknown as { apexDesktop?: ApexDesktop }).apexDesktop;

export interface BackupStatus {
  at?: number;
  file?: string;
  error?: string;
}
