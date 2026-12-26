// 用法: electron scripts/shot.js [前缀]   → shots/<前缀>-<skin>.png
const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');
const SKINS = ['minimal', 'glass', 'pixel', 'hud', 'cassette', 'hourglass', 'flip', 'stopwatch'];
const prefix = process.argv[2] || 'r1';
const only = process.argv[3] ? process.argv[3].split(',') : null;
const withSet = process.argv[4] === 'set';
const lang = process.env.SHOT_LANG || 'zh';

app.whenReady().then(async () => {
  const win = new BrowserWindow({
    width: 280, height: 320, show: false, resizable: false,
    webPreferences: { nodeIntegration: true, contextIsolation: false, backgroundThrottling: false }
  });
  await win.webContents.session.clearStorageData({ storages: ['localstorage'] });
  await win.loadFile(path.join(__dirname, '..', 'index.html'));
  await win.webContents.executeJavaScript(`document.querySelector('input[name=lang][value=${lang}').click(); 1`);
  const dir = path.join(__dirname, '..', 'shots');
  fs.mkdirSync(dir, { recursive: true });
  for (const s of SKINS) {
    if (only && !only.includes(s)) continue;
    await win.webContents.executeJavaScript(`document.querySelector('input[name=skin][value=${s}]').click(); document.getElementById('settings').hidden = true; document.getElementById('open').click(); document.getElementById('close').click(); document.querySelectorAll('#flip .card').forEach(c=>c.classList.remove('flip')); 1`);
    await new Promise(r => setTimeout(r, 450));
    // 玻璃皮肤的真实质感来自系统 vibrancy，截图时垫一层桌面色模拟透出效果
    await win.webContents.executeJavaScript(`document.documentElement.style.background = ${JSON.stringify(s === 'glass' ? 'linear-gradient(135deg,#2c3e66,#6b3f66 50%,#a8623a)' : '')}; 1`);
    if (withSet) await win.webContents.executeJavaScript(`document.getElementById('open').click(); 1`);
    await new Promise(r => setTimeout(r, 120));
    const img = await win.webContents.capturePage();
    const file = path.join(dir, `${prefix}-${s}.png`);
    fs.writeFileSync(file, img.toPNG());
    console.log('shot', path.relative(process.cwd(), file), img.getSize().width + 'x' + img.getSize().height);
  }
  app.quit();
});
