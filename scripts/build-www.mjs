// Copies the website files into www/, which is what the phone app (Capacitor) packages.
import { cpSync, rmSync, mkdirSync } from 'node:fs';
const files = ['index.html', 'tw.css', 'manifest.json', 'icon-32.png', 'icon-180.png', 'icon-512.png', 'fonts'];
rmSync('www', { recursive: true, force: true });
mkdirSync('www');
for (const f of files) cpSync(f, 'www/' + f, { recursive: true });
console.log('www/ ready:', files.join(', '));
