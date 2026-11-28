#!/usr/bin/env node
// Renders a ThemeCard for every preset (or the listed ones) and tiles them into one gallery image.
// usage: node theme_gallery.mjs <studio-dir> [out.png] [--only ocean,rose,clean]
// Your src/theme.ts is restored afterwards.
import {execFileSync} from 'node:child_process';
import {mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';

const args = process.argv.slice(2);
if (args.includes('--help') || !args[0]) {
	console.log('usage: node theme_gallery.mjs <studio-dir> [out.png] [--only a,b,c]');
	process.exit(args[0] ? 0 : 1);
}
const studio = resolve(args[0]);
const outPng = resolve(args[1] && !args[1].startsWith('--') ? args[1] : join(studio, 'out/themes.png'));
const oi = args.indexOf('--only');
const presetsSrc = readFileSync(join(studio, 'src/presets.ts'), 'utf8');
let names = [...presetsSrc.matchAll(/^\t([a-z0-9]+): \{/gm)].map((m) => m[1]);
if (oi > 0) names = names.filter((n) => args[oi + 1].split(',').includes(n));

const themePath = join(studio, 'src/theme.ts');
const original = readFileSync(themePath, 'utf8');
const tmp = mkdtempSync(join(tmpdir(), 'themes-'));
const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const win = process.platform === 'win32';
try {
	names.forEach((n, i) => {
		writeFileSync(themePath, `import type {Theme} from './engine/types';\nimport {PRESETS} from './presets';\nexport const THEME: Theme = {...PRESETS.${n}};\n`);
		execFileSync(npx, ['remotion', 'still', 'ThemeCard', join(tmp, `${String(i).padStart(2, '0')}.png`), '--scale=0.5', '--log=error'], {cwd: studio, stdio: 'inherit', shell: win});
		console.log(`✓ ${n}`);
	});
} finally {
	writeFileSync(themePath, original);
}
const cols = Math.min(4, names.length);
const rows = Math.ceil(names.length / cols);
execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-framerate', '1', '-i', join(tmp, '%02d.png'), '-vf', `tile=${cols}x${rows}:padding=12:margin=12:color=0x111111`, '-frames:v', '1', outPng]);
rmSync(tmp, {recursive: true, force: true});
console.log(`\nGallery (${names.join(', ')}) → ${outPng}`);
