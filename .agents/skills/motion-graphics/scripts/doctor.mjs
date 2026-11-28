#!/usr/bin/env node
// Setup check: everything the motion-graphics skill can use, what is missing, and the exact fix per OS.
// usage: node doctor.mjs [studio-dir] [--json]
// Never prints API keys (only says whether one was found).
import {spawnSync} from 'node:child_process';
import {existsSync, readFileSync} from 'node:fs';
import {homedir, platform} from 'node:os';
import {join, resolve} from 'node:path';

const args = process.argv.slice(2);
if (args.includes('--help')) {
	console.log('usage: node doctor.mjs [studio-dir] [--json]\nChecks Node, npm, ffmpeg, Remotion studio, yt-dlp, git, Python, Whisper (local or OpenRouter), HyperFrames.');
	process.exit(0);
}
const studio = resolve(args.find((a) => !a.startsWith('--')) ?? 'motion-studio');
const OS = platform() === 'darwin' ? 'mac' : platform() === 'win32' ? 'win' : 'linux';
const win = OS === 'win';

const run = (cmd, a = []) => {
	const r = spawnSync(cmd, a, {encoding: 'utf8', shell: win, timeout: 20000});
	return r.status === 0 ? (r.stdout || r.stderr || '').trim() : null;
};
const firstLine = (s) => (s ?? '').split('\n')[0].trim();
const fix = (m) => m[OS] ?? m.all;

const checks = [];
const add = (name, level, ok, detail, howto) => checks.push({name, level, ok, detail, fix: ok ? '' : howto});

// ── required ──
const [maj, min] = process.versions.node.split('.').map(Number);
const nodeOk = (maj === 20 && min >= 19) || (maj === 22 && min >= 13) || maj >= 24; // Remotion: ^20.19 || ^22.13 || >=24
add('Node.js 20.19+ / 22.13+ / 24+', 'required', nodeOk, `v${process.versions.node}`, fix({mac: 'brew install node   (or download LTS from nodejs.org)', win: 'winget install OpenJS.NodeJS.LTS', linux: 'install Node 22 LTS from nodejs.org or nvm'}));
const npmV = run(win ? 'npm.cmd' : 'npm', ['-v']);
add('npm', 'required', !!npmV, npmV ?? 'not found', 'comes with Node.js: reinstall Node LTS');
const ff = run('ffmpeg', ['-version']);
add('ffmpeg', 'required', !!ff, firstLine(ff)?.replace('ffmpeg version ', '').split(' ')[0] ?? 'not found', fix({mac: 'brew install ffmpeg', win: 'winget install Gyan.FFmpeg   (then reopen the terminal)', linux: 'sudo apt install ffmpeg'}));
const fp = run('ffprobe', ['-version']);
add('ffprobe', 'required', !!fp, fp ? 'ok' : 'not found', 'installed together with ffmpeg');

// ── the studio (Remotion project) ──
const hasStudio = existsSync(join(studio, 'package.json'));
const hasRemotion = existsSync(join(studio, 'node_modules', 'remotion', 'package.json'));
let rv = '';
if (hasRemotion) rv = JSON.parse(readFileSync(join(studio, 'node_modules', 'remotion', 'package.json'), 'utf8')).version;
add('Remotion studio', 'required', hasStudio && hasRemotion, hasStudio ? (hasRemotion ? `remotion ${rv} in ${studio}` : `${studio} (npm install not run)`) : `no studio at ${studio}`,
	hasStudio ? `cd "${studio}" && npm install` : 'node <skill>/scripts/create_project.mjs motion-studio');

// ── optional tools ──
const git = run('git', ['--version']);
add('git', 'optional', !!git, git ?? 'not found', fix({mac: 'xcode-select --install', win: 'winget install Git.Git', linux: 'sudo apt install git'}));
const ytdlp = run('yt-dlp', ['--version']);
add('yt-dlp (download your own clips / references)', 'optional', !!ytdlp, ytdlp ?? 'not found', fix({mac: 'brew install yt-dlp', win: 'winget install yt-dlp.yt-dlp', linux: 'pipx install yt-dlp'}));
const py = run(win ? 'python' : 'python3', ['--version']);
add('Python 3 (local Whisper)', 'optional', !!py, py ?? 'not found', fix({mac: 'brew install python', win: 'winget install Python.Python.3.12', linux: 'sudo apt install python3 python3-pip'}));
const hf = run('hyperframes', ['--version']) ?? (existsSync(join(homedir(), '.hyperframes')) ? 'installed' : null);
add('HyperFrames (2nd engine: HTML + GSAP, cloud render)', 'optional', !!hf, hf ?? 'not set up (optional: Remotion is the main engine)', 'npx hyperframes doctor   (runs on demand, needs Node 22+; see resources/HYPERFRAMES.md)');

// ── transcription (captions from your voice) ──
const envFiles = [join(process.cwd(), '.env'), join(studio, '.env'), join(homedir(), '.motion-graphics.env')];
const keyName = /^\s*(OPENROUTER_API_KEY|OpenRouter_API_Key)\s*=\s*\S+/im;
const keyFile = envFiles.find((f) => existsSync(f) && keyName.test(readFileSync(f, 'utf8')));
const hasKey = !!process.env.OPENROUTER_API_KEY || !!keyFile;
add('Whisper (cloud): OpenRouter key', 'optional', hasKey, hasKey ? `key found${keyFile ? ` in ${keyFile}` : ' in env'} (not shown)` : 'no OPENROUTER_API_KEY',
	`get a key at openrouter.ai/keys, then put OPENROUTER_API_KEY=sk-or-... in "${join(studio, '.env')}" (≈ $0.0002 per minute of audio)`);
const wcpp = run('whisper-cli', ['--help']) !== null || run('whisper-cpp', ['--help']) !== null;
const fw = py ? run(win ? 'python' : 'python3', ['-c', 'import faster_whisper; print(faster_whisper.__version__)']) : null;
const owh = run('whisper', ['--help']) !== null;
const local = wcpp ? 'whisper.cpp' : fw ? `faster-whisper ${fw}` : owh ? 'openai-whisper' : null;
add('Whisper (local, free, offline)', 'optional', !!local, local ?? 'none installed',
	fix({mac: 'pip3 install faster-whisper   (or: brew install whisper-cpp)', win: 'pip install faster-whisper', linux: 'pip3 install faster-whisper'}));

// ── report ──
if (args.includes('--json')) {
	console.log(JSON.stringify({os: OS, studio, checks, ready: checks.filter((c) => c.level === 'required').every((c) => c.ok), transcription: hasKey ? 'openrouter' : local ? 'local' : 'none'}, null, 1));
} else {
	console.log(`\nMotion graphics setup check (${OS})\n`);
	for (const c of checks) console.log(`${c.ok ? '✓' : c.level === 'required' ? '✗' : '–'} ${c.name.padEnd(48)} ${c.detail}${c.fix ? `\n    fix: ${c.fix}` : ''}`);
	const missing = checks.filter((c) => c.level === 'required' && !c.ok);
	console.log(missing.length ? `\n✗ ${missing.length} required item(s) missing. Fix them, then run this again.${!nodeOk ? '\n  Node.js is needed by both engines (Remotion and HyperFrames): install it first.' : ''}` : '\n✓ Ready to make videos.');
	console.log(`Captions from voice: ${hasKey ? 'OpenRouter Whisper (cloud)' : local ? `${local} (local)` : 'not set up (optional: only needed for voiceover/talking-head videos)'}`);
}
process.exit(checks.some((c) => c.level === 'required' && !c.ok) ? 1 : 0);
