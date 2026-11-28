#!/usr/bin/env node
// Talking-head tight cut: removes pauses, cleans the voice, optional speed-up and HDR → SDR fix.
// usage: node tight_cut.mjs <in.mp4> <out.mp4> [--min-silence 0.35] [--pad 0.08] [--speed 1.0] [--grade warm|none] [--threshold auto|-38]
// writes <out>.cutmap.json (kept ranges, so transcript times can be mapped) — then RE-TRANSCRIBE the cut and read every seam.
import {execFileSync, spawnSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';

const args = process.argv.slice(2);
const opt = (n, d) => (args.indexOf(n) > -1 ? args[args.indexOf(n) + 1] : d);
if (args.includes('--help') || args.length < 2) {
	console.log('usage: node tight_cut.mjs <in> <out> [--min-silence 0.35] [--pad 0.08] [--speed 1.0] [--grade warm|none] [--threshold auto|-38]');
	process.exit(args.length < 2 ? 1 : 0);
}
const [inp, out] = [resolve(args[0]), resolve(args[1])];
if (inp === out) throw new Error('Never overwrite the source: choose a new output name.');
const minSil = Number(opt('--min-silence', 0.35));
const pad = Number(opt('--pad', 0.08));
const speed = Number(opt('--speed', 1));
const grade = opt('--grade', 'none');

const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type,color_transfer', '-of', 'json', inp], {encoding: 'utf8'}));
const dur = Number(probe.format.duration);
const hdr = probe.streams.some((s) => ['arib-std-b67', 'smpte2084'].includes(s.color_transfer));

// threshold relative to the room's noise floor (fixed −40 dB fails in noisy rooms)
let thr = opt('--threshold', 'auto');
if (thr === 'auto') {
	const r = spawnSync('ffmpeg', ['-hide_banner', '-nostdin', '-i', inp, '-vn', '-af', 'volumedetect', '-f', 'null', '-'], {encoding: 'utf8'});
	const mean = Number(/mean_volume:\s*(-?[\d.]+)/.exec(r.stderr)?.[1] ?? -30);
	thr = Math.round(Math.min(-28, mean - 12));
}
const sd = spawnSync('ffmpeg', ['-hide_banner', '-nostdin', '-i', inp, '-vn', '-af', `silencedetect=noise=${thr}dB:d=${minSil}`, '-f', 'null', '-'], {encoding: 'utf8'}).stderr;
const sil = [];
for (const m of sd.matchAll(/silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)/g)) sil.push([Number(m[1]), Number(m[2])]);

// keep = everything except silences; cut edges sit INSIDE the silence (pad), never on a word's first sound
const keep = [];
let t = 0;
for (const [s, e] of sil) {
	const a = t, b = Math.min(dur, s + pad);
	if (b - a > 0.12) keep.push([+a.toFixed(3), +b.toFixed(3)]);
	t = Math.max(0, e - pad);
}
if (dur - t > 0.12) keep.push([+t.toFixed(3), +dur.toFixed(3)]);

const sel = keep.map(([a, b]) => `between(t,${a},${b})`).join('+');
const vf = [
	`select='${sel}'`, 'setpts=N/FRAME_RATE/TB',
	...(hdr ? ['zscale=t=linear:npl=203', 'format=gbrpf32le', 'zscale=p=bt709', 'tonemap=mobius:desat=0', 'zscale=t=bt709:m=bt709:r=tv', 'format=yuv420p'] : []),
	...(grade === 'warm' ? ['eq=contrast=1.07:saturation=1.08:gamma=0.98', 'colorbalance=rs=0.04:bs=-0.04:rm=0.03:bm=-0.03:rh=0.02:bh=-0.02'] : []),
	...(speed !== 1 ? [`setpts=PTS/${speed}`] : []),
].join(',');
const af = [`aselect='${sel}'`, 'asetpts=N/SR/TB', ...(speed !== 1 ? [`atempo=${speed}`] : []), 'highpass=f=80', 'afftdn=nr=12', 'acompressor=ratio=2.5:threshold=-20dB:attack=10:release=150', 'loudnorm=I=-15:TP=-1.5:LRA=11'].join(',');

console.log(`threshold ${thr} dB · ${sil.length} pauses · keeping ${keep.length} parts${hdr ? ' · HDR→SDR' : ''}${speed !== 1 ? ` · ${speed}x` : ''}`);
execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', inp, '-vf', vf, '-af', af, '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', out], {stdio: 'inherit'});
const newDur = keep.reduce((a, [x, y]) => a + (y - x), 0) / speed;
writeFileSync(out + '.cutmap.json', JSON.stringify({source: inp, speed, keep, before: +dur.toFixed(2), after: +newDur.toFixed(2)}, null, 1));
console.log(`✓ ${dur.toFixed(1)} s → ${newDur.toFixed(1)} s  ${out}\nNext: re-transcribe the cut and read the words around every seam (doubled words, clipped starts).`);
