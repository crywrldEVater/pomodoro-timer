const { app, BrowserWindow, ipcMain, Notification, nativeTheme, powerMonitor, screen } = require('electron');
const fs = require('fs');
const path = require('path');

let win;
const W = 280, H = 320;
const posFile = () => path.join(app.getPath('userData'), 'window.json');

function loadPos() {
  try {
    const b = JSON.parse(fs.readFileSync(posFile(), 'utf8'));
    const ok = screen.getAllDisplays().some(d => {
      const a = d.workArea;
      return b.x + W > a.x + 40 && b.x < a.x + a.width - 40 && b.y >= a.y - 10 && b.y < a.y + a.height - 40;
    });
    if (ok && Number.isFinite(b.x) && Number.isFinite(b.y)) return { x: b.x, y: b.y };
  } catch {}
  return null;
}
function savePos() {
  if (!win || win.isDestroyed()) return;
  const [x, y] = win.getPosition();
  try { fs.writeFileSync(posFile(), JSON.stringify({ x, y })); } catch {}
}

function createWindow() {
  win = new BrowserWindow({
    width: W, height: H, ...(loadPos() || {}),
    resizable: false, maximizable: false, fullscreenable: false,
    title: '番茄时钟', backgroundColor: '#00000000',
    vibrancy: 'under-window', visualEffectState: 'active',
    webPreferences: { nodeIntegration: true, contextIsolation: false, backgroundThrottling: false }
  });
  win.loadFile('index.html');
  win.on('moved', savePos);
  win.on('close', savePos);
  win.on('closed', () => { win = null; });
}

ipcMain.on('notify', (_e, { title, body }) => {
  if (Notification.isSupported()) new Notification({ title, body }).show();
});
ipcMain.on('top', (_e, on) => { if (win) win.setAlwaysOnTop(!!on); });
// 仅磨砂玻璃皮肤开启原生毛玻璃
ipcMain.on('glass', (_e, on) => {
  if (!win) return;
  nativeTheme.themeSource = on ? 'dark' : 'system';
  win.setVibrancy(on ? 'under-window' : null);
  win.setBackgroundColor(on ? '#00000000' : '#ffffff');
});

app.whenReady().then(() => {
  createWindow();
  powerMonitor.on('resume', () => { if (win) win.webContents.send('resume'); });
});
app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) createWindow(); });
app.on('window-all-closed', () => app.quit());
