// npm run build: 打包 DMG → ad-hoc 签名 → 覆盖安装到 /Applications
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
process.chdir(root);
const env = { ...process.env, CSC_IDENTITY_AUTO_DISCOVERY: 'false' };
const eb = path.join(root, 'node_modules', '.bin', 'electron-builder');
const run = (cmd, args) => execFileSync(cmd, args, { stdio: 'inherit', env, cwd: root });
fs.rmSync(path.join(root, 'dist'), { recursive: true, force: true });
run(eb, ['--mac']);
const appDir = path.join(root, 'dist', 'mac-arm64', '番茄时钟.app');
run('codesign', ['--force', '--deep', '--sign', '-', appDir]);
run(eb, ['--mac', 'dmg', '--prepackaged', appDir]);
try { execFileSync('pkill', ['-f', '/Applications/番茄时钟.app/Contents/MacOS'], { stdio: 'ignore' }); } catch {}
const dest = '/Applications/番茄时钟.app';
fs.rmSync(dest, { recursive: true, force: true });
run('ditto', [appDir, dest]);
run('codesign', ['--verify', '--deep', dest]);
console.log('installed:', dest);
