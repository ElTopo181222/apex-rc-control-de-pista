const fs = require('fs/promises');
const path = require('path');

// 'apex' es el prefijo que usaban las versiones anteriores al cambio de nombre
const DAILY_PATTERN = /^(apex|mdq)_rc_\d{4}-\d{2}-\d{2}\.json$/;
const MAX_DAILY = 60;

const pad = (n) => String(n).padStart(2, '0');

// 'diario' pisa la copia de hoy; 'previo' (antes de reiniciar o restaurar) crea siempre un archivo nuevo.
async function saveBackup(dir, json, kind, now = new Date()) {
  JSON.parse(json);
  const day = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const time = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  const name = kind === 'previo' ? `mdq_rc_${day}_${time}_previo.json` : `mdq_rc_${day}.json`;
  const file = path.join(dir, name);

  await fs.mkdir(dir, { recursive: true });
  // Escribir aparte y renombrar evita dejar un respaldo cortado si se apaga la PC.
  await fs.writeFile(`${file}.tmp`, json, 'utf8');
  await fs.rename(`${file}.tmp`, file);

  const daily = (await fs.readdir(dir)).filter((f) => DAILY_PATTERN.test(f)).sort();
  for (const old of daily.slice(0, -MAX_DAILY)) await fs.unlink(path.join(dir, old));
  return file;
}

module.exports = { saveBackup };
