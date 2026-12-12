import { cpSync, mkdirSync, rmSync } from 'node:fs';

rmSync('public', { recursive: true, force: true });
mkdirSync('public');
for (const file of ['index.html', 'game.js', 'style.css']) cpSync(file, `public/${file}`);
console.log('Created static build in public/.');
