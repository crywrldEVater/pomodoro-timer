// 用法: electron scripts/check.js  → 输出各皮肤（含设置面板）溢出/热区问题，0 条为通过
const { app, BrowserWindow } = require('electron');
const path = require('path');
const SKINS = ['minimal', 'glass', 'pixel', 'hud', 'cassette', 'hourglass', 'flip', 'stopwatch'];

function checker() {
  const issues = [];
  const name = el => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).join('.') : '');
  const visible = el => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const els = [document.body, ...document.querySelectorAll('body *')].filter(el => !['SCRIPT', 'STYLE'].includes(el.tagName) && visible(el));
  for (const el of els) {
    const r = el.getBoundingClientRect();
    if (el.scrollWidth > el.clientWidth) issues.push(`横向溢出 ${name(el)} scrollW=${el.scrollWidth} clientW=${el.clientWidth}`);
    if (el.scrollHeight > el.clientHeight) issues.push(`纵向溢出 ${name(el)} scrollH=${el.scrollHeight} clientH=${el.clientHeight}`);
    const p = el.parentElement;
    if (p && p !== document.documentElement) {
      const pr = p.getBoundingClientRect();
      if (r.left < pr.left - 0.5 || r.top < pr.top - 0.5 || r.right > pr.right + 0.5 || r.bottom > pr.bottom + 0.5)
        issues.push(`超出父元素 ${name(el)} 在 ${name(p)} 内`);
      if (getComputedStyle(p).overflow !== 'visible' && (el.scrollWidth > p.clientWidth || el.scrollHeight > p.clientHeight))
        issues.push(`被父容器裁剪 ${name(el)} in ${name(p)}`);
    }
    if (r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5)
      issues.push(`超出窗口 ${name(el)} rect=${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.right)},${Math.round(r.bottom)}`);
  }
  for (const el of document.querySelectorAll('button, label, a')) {
    if (!visible(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 32 || r.height < 32) issues.push(`热区不足 ${name(el)} ${r.width.toFixed(0)}x${r.height.toFixed(0)}`);
  }
  return { size: `${innerWidth}x${innerHeight}`, issues };
}

app.whenReady().then(async () => {
  const win = new BrowserWindow({
    width: 280, height: 320, show: false, resizable: false,
    webPreferences: { nodeIntegration: true, contextIsolation: false, backgroundThrottling: false }
  });
  await win.webContents.session.clearStorageData({ storages: ['localstorage'] });
  await win.loadFile(path.join(__dirname, '..', 'index.html'));
  let n = 0;
  for (const l of ['zh', 'en']) {
    await win.webContents.executeJavaScript(`document.querySelector('input[name=lang][value=${l}]').click(); 1`);
    for (const s of SKINS) {
      await win.webContents.executeJavaScript(`document.querySelector('input[name=skin][value=${s}]').click(); document.getElementById('settings').hidden = true; 1`);
      await new Promise(r => setTimeout(r, 250));
      const main = await win.webContents.executeJavaScript(`(${checker})()`);
      await win.webContents.executeJavaScript(`document.getElementById('open').click(); 1`);
      await new Promise(r => setTimeout(r, 80));
      const set = await win.webContents.executeJavaScript(`(${checker})()`);
      for (const [tag, res] of [[`${l}/${s}`, main], [`${l}/${s}+settings`, set]]) {
        if (res.issues.length) { console.log(`[${tag}] (${res.size})`); for (const i of res.issues) console.log('  - ' + i); }
        n += res.issues.length;
      }
    }
  }
  console.log(n === 0 ? 'PASS: 0 issues (2 langs x 8 skins x main+settings)' : `FAIL: ${n} issues`);
  app.exit(n ? 1 : 0);
});
