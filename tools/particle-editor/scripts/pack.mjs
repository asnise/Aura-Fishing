// Packs the built editor into an Electron app: build/aura-particle-editor/AuraParticleEditor.exe
import { cpSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { rcedit } from 'rcedit';
import { fileURLToPath } from 'node:url';

const tool = fileURLToPath(new URL('../', import.meta.url));
const out = join(tool, '..', '..', 'build', 'aura-particle-editor');
const dist = join(tool, 'node_modules', 'electron', 'dist');
if (!existsSync(join(dist, 'electron.exe'))) {
  console.error('Electron is missing. Run npm install in tools/particle-editor (and node node_modules/electron/install.js).');
  process.exit(1);
}

// Replace the old launcher/Electron files but keep app/ (compiled server) and the Studio plugin.
for (const name of ['AuraParticleEditor.exe', 'resources']) rmSync(join(out, name), { recursive: true, force: true });
cpSync(dist, out, { recursive: true, filter: source => !/[\\/]resources[\\/]default_app\.asar$/.test(source) });
renameSync(join(out, 'electron.exe'), join(out, 'AuraParticleEditor.exe'));

const shell = join(out, 'resources', 'app');
mkdirSync(shell, { recursive: true });
cpSync(join(tool, 'electron', 'main.mjs'), join(shell, 'main.mjs'));
cpSync(join(tool, 'electron', 'icon.ico'), join(shell, 'icon.ico'));
const { version } = JSON.parse(readFileSync(join(tool, 'package.json'), 'utf8'));
writeFileSync(join(shell, 'package.json'), JSON.stringify({
  name: 'aura-particle-editor', productName: 'Aura Particle Editor', version, type: 'module', main: 'main.mjs',
}, null, 2) + '\n');
// Embed the icon and product info in the EXE (taskbar, Explorer, Alt+Tab).
await rcedit(join(out, 'AuraParticleEditor.exe'), {
  icon: join(tool, 'electron', 'icon.ico'),
  'version-string': { ProductName: 'Aura Particle Editor', FileDescription: 'Aura Particle Editor', CompanyName: 'Aura Fishing', OriginalFilename: 'AuraParticleEditor.exe', InternalName: 'AuraParticleEditor' },
  'file-version': version, 'product-version': version,
});
console.log('Electron app ready: ' + join(out, 'AuraParticleEditor.exe'));
