#!/usr/bin/env node
// Exports every icon in src/components/Icons.tsx as a transparent 512x512 glowing PNG.
// usage: node export_icons.mjs <studio-dir> <out-dir> [--color "#FF8A1F"] [--no-glow]
import {execFileSync} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync} from 'node:fs';
import {join, resolve} from 'node:path';

const args = process.argv.slice(2);
if (args.includes('--help') || args.length < 2) {
	console.log('usage: node export_icons.mjs <studio-dir> <out-dir> [--color "#FFFFFF"] [--no-glow]');
	process.exit(args.includes('--help') ? 0 : 1);
}
const studio = resolve(args[0]);
const out = resolve(args[1]);
const ci = args.indexOf('--color');
const color = ci > 0 ? args[ci + 1] : '#FFFFFF';
const glow = !args.includes('--no-glow');
mkdirSync(out, {recursive: true});

const src = readFileSync(join(studio, 'src/components/Icons.tsx'), 'utf8');
const names = [...src.matchAll(/^\t([a-z0-9]+): </gm)].map((m) => m[1]);
const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const bundle = join(studio, 'build');
if (!existsSync(bundle)) execFileSync(npx, ['remotion', 'bundle', '--out-dir', 'build'], {cwd: studio, stdio: 'inherit', shell: process.platform === 'win32'});
for (const name of names) {
	const props = JSON.stringify({name, color, glow});
	execFileSync(npx, ['remotion', 'still', 'build', 'GlowIcon', join(out, `${name}.png`), `--props=${props}`, '--image-format=png', '--log=error'], {cwd: studio, stdio: 'inherit', shell: process.platform === 'win32'});
	console.log(`✓ ${name}.png`);
}
console.log(`\n${names.length} icons → ${out}`);
