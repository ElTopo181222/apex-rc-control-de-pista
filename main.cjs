const { app, BrowserWindow, Notification, ipcMain, shell } = require('electron');
const fs = require('fs');
const path = require('path');
const { saveBackup } = require('./backup.cjs');

// Este id, el "name" de package.json y las claves apex_rc_* conservan el nombre viejo a propósito:
// si cambian, al actualizar se pierden los datos guardados.
// Mismo id que "appId" en package.json: Windows lo exige para mostrar notificaciones
app.setAppUserModelId('com.apexrc.controldepista');
// La alarma tiene que sonar aunque nadie haya tocado la pantalla desde que se abrió la app
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

const backupDir = () => path.join(app.getPath('documents'), 'MDQ Radio Control Respaldos');

// Una escritura por vez, para que dos copias seguidas no se pisen
let backupQueue = Promise.resolve();
ipcMain.handle('backup:save', (_event, json, kind) => {
  const result = backupQueue.then(() => saveBackup(backupDir(), json, kind));
  backupQueue = result.catch(() => {});
  return result;
});
ipcMain.handle('backup:open-folder', async () => {
  const error = await shell.openPath(backupDir());
  if (error) throw new Error(error);
});

// Referencia viva: si se libera la notificación, el clic deja de funcionar
let timeUpNotification = null;
ipcMain.on('time-up', (event, body) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (!win || win.isFocused()) return;
  win.flashFrame(true);
  win.once('focus', () => win.flashFrame(false));
  timeUpNotification = new Notification({ title: '¡Tiempo finalizado!', body: String(body), urgency: 'critical' });
  timeUpNotification.on('click', () => {
    if (win.isDestroyed()) return;
    if (win.isMinimized()) win.restore();
    win.show();
    win.focus();
  });
  timeUpNotification.show();
});

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    icon: path.join(__dirname, 'icon.ico'), // opcional, ver nota abajo
    webPreferences: {
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.cjs'),
      // Con la ventana minimizada los cronómetros tienen que seguir en hora
      backgroundThrottling: false,
    },
  });

  win.loadFile(path.join(__dirname, 'dist', 'index.html'));

  // Descomentar la siguiente línea si en algún momento necesitás
  // ver la consola de errores dentro de la app empaquetada:
  // win.webContents.openDevTools();
}

// Las copias hechas con el nombre anterior de la app pasan a la carpeta nueva
function moveOldBackups() {
  const oldDir = path.join(app.getPath('documents'), 'Apex RC Respaldos');
  try {
    if (fs.existsSync(oldDir) && !fs.existsSync(backupDir())) fs.renameSync(oldDir, backupDir());
  } catch (err) {
    console.error('Could not move old backups', err);
  }
}

app.whenReady().then(() => {
  moveOldBackups();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
