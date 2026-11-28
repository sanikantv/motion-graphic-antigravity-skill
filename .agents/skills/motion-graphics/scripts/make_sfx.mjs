#!/usr/bin/env node
// Synthesizes the starter sound effects with ffmpeg (100% original, no licence worries).
// usage: node make_sfx.mjs <out-dir>        e.g. node make_sfx.mjs motion-studio/public/sfx
import {execFileSync, spawnSync} from 'node:child_process';
import {mkdirSync, unlinkSync} from 'node:fs';
import {join, resolve} from 'node:path';

const out = resolve(process.argv[2] ?? 'public/sfx');
if (process.argv.includes('--help')) {
	console.log('usage: node make_sfx.mjs <out-dir>\nwrites whoosh, whoosh2, hit, pop, click, tick, ding, riser, boom, cash, glitch (.wav, peak -1 dB)');
	process.exit(0);
}
mkdirSync(out, {recursive: true});

// [name, duration s, lavfi source, extra filters]
const SOUNDS = [
	['whoosh', 0.5, 'anoisesrc=d=0.5:c=pink:a=0.9', 'highpass=f=350,lowpass=f=3200,afade=t=in:d=0.28:curve=exp,afade=t=out:st=0.28:d=0.22'],
	['whoosh2', 0.38, 'anoisesrc=d=0.38:c=white:a=0.7', 'highpass=f=900,lowpass=f=6000,afade=t=in:d=0.2:curve=exp,afade=t=out:st=0.2:d=0.18'],
	['hit', 0.55, "aevalsrc='0.9*sin(2*PI*(48+140*exp(-t*28))*t)*exp(-t*8)+0.25*(random(0)-0.5)*exp(-t*60)':d=0.55", 'lowpass=f=5000'],
	['pop', 0.16, "aevalsrc='sin(2*PI*(380+950*exp(-t*45))*t)*exp(-t*28)':d=0.16", ''],
	['click', 0.05, "aevalsrc='(random(0)-0.5)*exp(-t*160)':d=0.05", 'highpass=f=1800'],
	['tick', 0.06, "aevalsrc='sin(2*PI*2400*t)*exp(-t*110)':d=0.06", ''],
	['ding', 1.3, "aevalsrc='0.6*sin(2*PI*1318.5*t)*exp(-t*3.6)+0.25*sin(2*PI*2637*t)*exp(-t*6)+0.12*sin(2*PI*3951*t)*exp(-t*9)':d=1.3", ''],
	['riser', 1.0, "aevalsrc='(0.5*sin(2*PI*(180+700*t*t)*t)+0.5*(random(0)-0.5))*pow(t/1.0,2)':d=1.0", 'lowpass=f=4500,afade=t=out:st=0.94:d=0.06'],
	['boom', 1.6, "aevalsrc='0.9*sin(2*PI*(38+90*exp(-t*7))*t)*exp(-t*2.6)+0.35*(random(0)-0.5)*exp(-t*5)':d=1.6", 'lowpass=f=900'],
	['cash', 0.8, "aevalsrc='0.5*sin(2*PI*2093*t)*exp(-t*9)+gt(t,0.085)*0.5*sin(2*PI*3136*(t-0.085))*exp(-(t-0.085)*8)+0.2*(random(0)-0.5)*exp(-t*40)':d=0.8", 'highpass=f=300'],
	['glitch', 0.35, "aevalsrc='(random(0)-0.5)*gt(sin(2*PI*16*t),0.2)+0.4*sgn(sin(2*PI*110*t))*gt(sin(2*PI*9*t+1),0.5)':d=0.35", 'lowpass=f=7000,volume=0.6'],
];

const run = (args) => execFileSync('ffmpeg', ['-hide_banner', '-nostdin', '-y', ...args], {stdio: ['ignore', 'pipe', 'pipe']}).toString();

for (const [name, , src, fx] of SOUNDS) {
	const chain = [fx, 'aformat=sample_rates=48000:channel_layouts=stereo'].filter(Boolean).join(',');
	const raw = join(out, `${name}.tmp.wav`);
	run(['-f', 'lavfi', '-i', src, '-af', chain, '-c:a', 'pcm_s16le', raw]);
	// peak-normalise to -1 dB so every effect starts from the same level (volumes live in src/engine/sound.ts)
	const det = spawnSync('ffmpeg', ['-hide_banner', '-nostdin', '-i', raw, '-af', 'volumedetect', '-f', 'null', '-'], {encoding: 'utf8'});
	const m = /max_volume:\s*(-?[\d.]+) dB/.exec(det.stderr ?? '');
	const peak = m ? parseFloat(m[1]) : 0;
	run(['-i', raw, '-af', `volume=${(-1 - peak).toFixed(2)}dB`, '-c:a', 'pcm_s16le', join(out, `${name}.wav`)]);
	unlinkSync(raw);
	console.log(`✓ ${name}.wav`);
}
console.log(`\nSFX ready in ${out}`);
