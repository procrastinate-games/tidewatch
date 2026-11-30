// Puts the exported game and the catalog files together in dist/.
import { cpSync, existsSync, rmSync } from 'node:fs';

if (!existsSync('game/index.html')) {
  throw new Error('game/ holds no build. Export it from the Godot project first.');
}
rmSync('dist', { recursive: true, force: true });
cpSync('game', 'dist', { recursive: true, filter: (path) => !path.endsWith('.gitkeep') });
cpSync('public', 'dist', { recursive: true });
console.log('dist/ is ready.');
