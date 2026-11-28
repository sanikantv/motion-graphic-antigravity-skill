#!/usr/bin/env node
// Creates the user's motion studio (a Remotion project) from the skill's template, then installs it.
// usage: node create_project.mjs [dest=motion-studio] [--no-install] [--force]
import {spawnSync} from 'node:child_process';
import {cpSync, existsSync, mkdirSync, writeFileSync} from 'node:fs';
import {dirname, join, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const args = process.argv.slice(2);
if (args.includes('--help')) {
	console.log('usage: node create_project.mjs [dest=motion-studio] [--no-install] [--force]');
	process.exit(0);
}
const here = dirname(fileURLToPath(import.meta.url));
const template = resolve(here, '..', 'template');
const dest = resolve(args.find((a) => !a.startsWith('--')) ?? 'motion-studio');

if (existsSync(join(dest, 'package.json')) && !args.includes('--force')) {
	console.log(`A studio already exists at ${dest}. Reusing it (pass --force to overwrite the template files).`);
} else {
	mkdirSync(dest, {recursive: true});
	const skip = [`${sep}node_modules`, `${sep}out${sep}`, `${sep}build`, `${sep}.DS_Store`, `${sep}video${sep}test-`];
	cpSync(template, dest, {recursive: true, filter: (src) => !skip.some((s) => src.includes(s)) && !src.endsWith(`${sep}out`)});
	for (const d of ['out', 'inputs', 'videos', 'public/images', 'public/video', 'public/audio']) mkdirSync(join(dest, d), {recursive: true});
	writeFileSync(join(dest, '.gitignore'), 'node_modules\nout\nbuild\n.env\n');
	writeFileSync(join(dest, '.env.example'), '# Optional: cloud Whisper captions (openrouter.ai/keys). Copy to .env\nOPENROUTER_API_KEY=\n');
	console.log(`✓ Studio created at ${dest}`);
}

if (!args.includes('--no-install') && !existsSync(join(dest, 'node_modules', 'remotion'))) {
	console.log('Installing Remotion (1–3 minutes, ~300 MB)…');
	const r = spawnSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['install', '--no-fund', '--no-audit'], {cwd: dest, stdio: 'inherit', shell: process.platform === 'win32'});
	if (r.status !== 0) {
		console.error('✗ npm install failed. Check your internet connection, then run: npm install  (inside the studio folder)');
		process.exit(1);
	}
}
console.log(`
Next:
  cd "${dest}"
  npx remotion studio                 live preview in the browser
  npx remotion still Storyboard out/storyboard.png
  npx remotion render Main out/video.mp4 --crf=18`);
