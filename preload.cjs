const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('apexDesktop', {
  saveBackup: (json, kind) => ipcRenderer.invoke('backup:save', json, kind),
  openBackupFolder: () => ipcRenderer.invoke('backup:open-folder'),
  notifyTimeUp: (body) => ipcRenderer.send('time-up', body),
});
