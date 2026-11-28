#!/usr/bin/env node
// Final check of a render: size, fps, duration, loudness, silence/black gaps, plus a contact sheet to LOOK at.
// usage: node verify.mjs <video.mp4> [--format vertical|landscape|square] [--lufs -15]
import {execFileSync, spawnSync} from 'node:child_process';
import {resolve} from 'node:path';

const args = process.argv.slice(2);
const opt = (n, d) => (args.indexOf(n) > -1 ? args[args.indexOf(n) + 1] : d);
if (args.includes('--help') || !args[0]) {
	console.log('usage: node verify.mjs <video.mp4> [--format vertical|landscape|square] [--lufs -15]');
	process.exit(args[0] ? 0 : 1);
}
const v = resolve(args[0]);
const want = {vertical: [1080, 1920], landscape: [1920, 1080], square: [1080, 1080]}[opt('--format', '')] ?? null;
const strict = args.includes('--lufs');
const target = Number(opt('--lufs', -15));
const p = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type,codec_name,width,height,r_frame_rate', '-of', 'json', v], {encoding: 'utf8'}));
const vs = p.streams.find((s) => s.codec_type === 'video');
const as = p.streams.find((s) => s.codec_type === 'audio');
const dur = Number(p.format.duration);
const res = [];
const check = (ok, label) => res.push(`${ok ? '✓' : '✗'} ${label}`);

check(!!vs, `video ${vs?.codec_name} ${vs?.width}x${vs?.height} @ ${vs?.r_frame_rate}`);
if (want) check(vs?.width === want[0] && vs?.height === want[1], `size matches ${want.join('x')}`);
check(dur > 0, `duration ${dur.toFixed(2)} s`);
if (as) {
	const e = spawnSync('ffmpeg', ['-hide_banner', '-nostdin', '-i', v, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'], {encoding: 'utf8'}).stderr;
	const I = Number(/I:\s+(-?[\d.]+) LUFS\s*\n\s*Threshold[\s\S]*$/m.exec(e)?.[1] ?? /I:\s+(-?[\d.]+) LUFS/.exec(e.slice(e.lastIndexOf('Summary')))?.[1]);
	const peak = Number(/Peak:\s+(-?[\d.]+) dBFS/.exec(e.slice(e.lastIndexOf('Summary')))?.[1]);
	const lOk = Math.abs(I - target) <= 2;
	if (strict || lOk) check(lOk, `loudness ${I} LUFS (target ${target})`);
	else res.push(`– loudness ${I} LUFS (with a voice aim for ≈ ${target}; pass --lufs ${target} to enforce)`);
	check(!(peak > -0.5), `true peak ${peak} dBFS`);
	const sil = [...spawnSync('ffmpeg', ['-hide_banner', '-nostdin', '-i', v, '-vn', '-af', 'silencedetect=noise=-50dB:d=1.5', '-f', 'null', '-'], {encoding: 'utf8'}).stderr.matchAll(/silence_start: ([\d.]+)/g)].map((m) => Number(m[1]).toFixed(1));
	if (sil.length) res.push(`– silent stretches (>1.5 s) at ${sil.join(', ')} s (fine if intended)`);
} else res.push('– no audio track');
const bl = [...spawnSync('ffmpeg', ['-hide_banner', '-nostdin', '-i', v, '-vf', 'blackdetect=d=0.3:pix_th=0.06', '-an', '-f', 'null', '-'], {encoding: 'utf8'}).stderr.matchAll(/black_start:([\d.]+)/g)].map((m) => Number(m[1]).toFixed(1));
check(!bl.length, bl.length ? `black frames at ${bl.join(', ')} s (missing media? check those scenes)` : 'no black gaps');

// contact sheet: 12 frames
const sheet = v.replace(/\.[^.]+$/, '') + '.sheet.jpg';
const n = 12;
const step = Math.max(0.1, dur / n);
const tileCols = vs && vs.height > vs.width ? 6 : 4;
execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', v, '-vf', `fps=1/${step.toFixed(3)},scale=${vs && vs.height > vs.width ? 270 : 480}:-2,tile=${tileCols}x${Math.ceil(n / tileCols)}:padding=6:color=0x111111`, '-frames:v', '1', '-q:v', '3', sheet]);
console.log(res.join('\n') + `\n\ncontact sheet → ${sheet}  (open it and look: text inside safe zones, nothing private, no empty frames)`);
process.exit(res.some((r) => r.startsWith('✗')) ? 1 : 0);
