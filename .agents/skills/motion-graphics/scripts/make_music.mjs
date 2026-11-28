#!/usr/bin/env node
// Synthesizes original, loopable background-music beds (no samples, no licence worries).
// usage: node make_music.mjs <out-dir> [--only lofi-chill,tech-pulse]
// Needs ffmpeg (WAV → MP3 + loudness −16 LUFS). Each bed loops seamlessly (whole bars).
import {execFileSync} from 'node:child_process';
import {mkdirSync, unlinkSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';

if (process.argv.includes('--help')) {
	console.log(`usage: node make_music.mjs <out-dir> [--only name,name]
beds: lofi-chill (80 bpm, calm talking/vlog) · tech-pulse (120 bpm, AI/tech/startup) · cinematic-rise (story, documentary, reveal)
      upbeat-pop (110 bpm, happy promo/tutorial) · dark-trap (140 bpm half-time, money/hustle/gaming)`);
	process.exit(0);
}
const out = resolve(process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'public/audio');
const onlyArg = process.argv.indexOf('--only');
const only = onlyArg > 0 ? process.argv[onlyArg + 1].split(',') : null;
mkdirSync(out, {recursive: true});

const SR = 44100;
const midi = (m) => 440 * 2 ** ((m - 69) / 12);
const rng = (seed) => () => {
	seed |= 0;
	seed = (seed + 0x6d2b79f5) | 0;
	let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

class Track {
	constructor(seconds, seed = 1) {
		this.n = Math.round(seconds * SR);
		this.L = new Float32Array(this.n);
		this.R = new Float32Array(this.n);
		this.rand = rng(seed);
	}
	// fn(t, i) → sample, for a note starting at `at` lasting `dur` seconds (wraps around the loop end)
	add(at, dur, fn, gain = 1, pan = 0) {
		const s0 = Math.round(at * SR);
		const len = Math.round(dur * SR);
		const gl = gain * Math.cos(((pan + 1) * Math.PI) / 4);
		const gr = gain * Math.sin(((pan + 1) * Math.PI) / 4);
		for (let i = 0; i < len; i++) {
			const v = fn(i / SR, i);
			const k = (s0 + i) % this.n;
			this.L[k] += v * gl;
			this.R[k] += v * gr;
		}
	}
	noise() {
		return this.rand() * 2 - 1;
	}
	// stereo feedback delay as a cheap "room"
	space(time = 0.28, fb = 0.35, mix = 0.22) {
		const d = Math.round(time * SR);
		const dl = new Float32Array(this.n);
		const dr = new Float32Array(this.n);
		for (let pass = 0; pass < 2; pass++) {
			for (let i = 0; i < this.n; i++) {
				const j = (i - d + this.n) % this.n;
				dl[i] = this.L[j] * mix + dr[j] * fb;
				dr[i] = this.R[j] * mix + dl[j] * fb;
			}
		}
		for (let i = 0; i < this.n; i++) {
			this.L[i] += dl[i];
			this.R[i] += dr[i];
		}
	}
	wav(path) {
		let peak = 0;
		for (let i = 0; i < this.n; i++) peak = Math.max(peak, Math.abs(this.L[i]), Math.abs(this.R[i]));
		const g = peak > 0 ? 0.89 / peak : 1;
		const buf = Buffer.alloc(44 + this.n * 4);
		buf.write('RIFF', 0);
		buf.writeUInt32LE(36 + this.n * 4, 4);
		buf.write('WAVEfmt ', 8);
		buf.writeUInt32LE(16, 16);
		buf.writeUInt16LE(1, 20);
		buf.writeUInt16LE(2, 22);
		buf.writeUInt32LE(SR, 24);
		buf.writeUInt32LE(SR * 4, 28);
		buf.writeUInt16LE(4, 32);
		buf.writeUInt16LE(16, 34);
		buf.write('data', 36);
		buf.writeUInt32LE(this.n * 4, 40);
		for (let i = 0; i < this.n; i++) {
			buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, this.L[i] * g)) * 32767), 44 + i * 4);
			buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, this.R[i] * g)) * 32767), 46 + i * 4);
		}
		writeFileSync(path, buf);
	}
}

// ── instruments ──
const adsr = (t, dur, a, d, s, r) => (t < a ? t / a : t < a + d ? 1 - (1 - s) * ((t - a) / d) : t < dur ? s : Math.max(0, s * (1 - (t - dur) / r)));
const keys = (f) => (t) => {
	// soft electric-piano: sine + octave + tremolo, bell attack
	const e = adsr(t, 10, 0.01, 0.6, 0.35, 0.4) * Math.exp(-t * 0.25);
	return e * (Math.sin(2 * Math.PI * f * t) + 0.25 * Math.sin(4 * Math.PI * f * t) * Math.exp(-t * 3)) * (0.85 + 0.15 * Math.sin(2 * Math.PI * 4.5 * t));
};
const pad = (f, dur) => (t) => {
	const e = adsr(t, dur, dur * 0.35, 0.1, 1, 0.8);
	let v = 0;
	for (const det of [-0.06, 0, 0.07]) v += Math.sin(2 * Math.PI * f * (1 + det / 12) * t + det * 10) + 0.3 * Math.sin(2 * Math.PI * f * 2 * (1 + det / 12) * t);
	return (e * v) / 3;
};
const pluck = (f) => {
	let y = 0;
	return (t) => {
		const saw = 2 * ((f * t) % 1) - 1;
		const cutoff = 0.04 + 0.5 * Math.exp(-t * 18); // closing filter = "pluck"
		y += cutoff * (saw - y);
		return y * Math.exp(-t * 5);
	};
};
const bass = (f, dur) => (t) => adsr(t, dur, 0.005, 0.1, 0.8, 0.05) * (Math.sin(2 * Math.PI * f * t) + 0.15 * Math.sin(4 * Math.PI * f * t));
const kick = (t) => Math.sin(2 * Math.PI * (48 + 110 * Math.exp(-t * 32)) * t) * Math.exp(-t * 6.5);
const snare = (tr) => (t) => (tr.noise() * 0.5 * Math.exp(-t * 16) + 0.35 * Math.sin(2 * Math.PI * 185 * t) * Math.exp(-t * 22));
const hat = (tr) => {
	let prev = 0;
	return (t) => {
		const n = tr.noise();
		const hp = n - prev;
		prev = n;
		return 0.6 * hp * Math.exp(-t * 70);
	};
};
const clap = (tr) => (t) => tr.noise() * (Math.exp(-((t % 0.012) * 300)) * (t < 0.036 ? 1 : 0) + Math.exp(-t * 14) * 0.6);

// chord voicings (midi)
const CH = {
	Am7: [57, 60, 64, 67], Fmaj7: [53, 57, 60, 64], Cmaj7: [48, 55, 59, 64], G6: [55, 59, 62, 64],
	C: [48, 55, 60, 64], G: [43, 55, 59, 62], Am: [45, 57, 60, 64], F: [41, 57, 60, 65],
	Dm: [50, 57, 62, 65], Bb: [46, 58, 62, 65], Gm: [43, 58, 62, 67], A: [45, 57, 61, 64],
};

const BEDS = {
	'lofi-chill': () => {
		const bpm = 80, beat = 60 / bpm, bars = 8, tr = new Track(bars * 4 * beat, 7);
		const prog = ['Am7', 'Fmaj7', 'Cmaj7', 'G6'];
		for (let b = 0; b < bars; b++) {
			const at = b * 4 * beat;
			const ch = CH[prog[b % 4]];
			ch.forEach((m, i) => tr.add(at + i * 0.02, 4 * beat + 0.6, keys(midi(m)), 0.16, -0.3 + i * 0.2));
			tr.add(at, 2 * beat, bass(midi(ch[0] - 12), 1.8 * beat), 0.32);
			tr.add(at + 2.5 * beat, 1.4 * beat, bass(midi(ch[0] - 12), 1.2 * beat), 0.26);
			for (let q = 0; q < 4; q++) {
				if (q === 0 || q === 2.5) tr.add(at + q * beat, 0.5, kick, 0.55);
				if (q === 1 || q === 3) tr.add(at + q * beat + 0.02, 0.35, snare(tr), 0.22);
			}
			tr.add(at + 2.5 * beat, 0.5, kick, 0.4);
			for (let e = 0; e < 8; e++) tr.add(at + e * 0.5 * beat + (e % 2 ? 0.06 : 0), 0.08, hat(tr), e % 2 ? 0.07 : 0.1, 0.3);
		}
		// vinyl crackle
		for (let i = 0; i < tr.n / 2600; i++) tr.add(tr.rand() * (tr.n / SR), 0.004, () => tr.noise(), 0.05 * tr.rand(), tr.rand() * 2 - 1);
		tr.space(beat * 0.75, 0.3, 0.18);
		return tr;
	},
	'tech-pulse': () => {
		const bpm = 120, beat = 60 / bpm, bars = 16, tr = new Track(bars * 4 * beat, 11);
		const prog = ['Am', 'F', 'C', 'G'];
		for (let b = 0; b < bars; b++) {
			const at = b * 4 * beat;
			const ch = CH[prog[Math.floor(b / 2) % 4]];
			const arp = [ch[1], ch[2], ch[3], ch[2] + 12, ch[3], ch[2], ch[1] + 12, ch[3]];
			for (let s = 0; s < 16; s++) tr.add(at + s * 0.25 * beat, 0.4, pluck(midi(arp[s % 8])), 0.14, s % 2 ? 0.35 : -0.35);
			for (let q = 0; q < 4; q++) {
				if (b >= 2) tr.add(at + q * beat, 0.45, kick, 0.6);
				tr.add(at + (q + 0.5) * beat, 0.25 * beat, bass(midi(ch[0] - 12), 0.22 * beat), 0.3);
				if (b >= 4) tr.add(at + (q + 0.5) * beat, 0.08, hat(tr), 0.12, 0.2);
			}
			if (b >= 4) [1, 3].forEach((q) => tr.add(at + q * beat, 0.3, clap(tr), 0.16));
			if (b % 4 === 0) tr.add(at, 8 * beat, pad(midi(ch[0]), 8 * beat), 0.06);
		}
		tr.space(beat * 0.75, 0.32, 0.16);
		return tr;
	},
	'cinematic-rise': () => {
		const tr = new Track(40, 23);
		const prog = ['Dm', 'Bb', 'F', 'A'];
		prog.forEach((c, i) => CH[c].forEach((m, j) => tr.add(i * 10, 10.8, pad(midi(m), 10), 0.12, -0.4 + j * 0.27)));
		tr.add(0, 40, (t) => Math.sin(2 * Math.PI * midi(38) * t) * (0.6 + 0.4 * Math.sin(t * 0.4)), 0.12);
		for (let s = 0; s < 40; s += 2.5) tr.add(s, 2, (t) => Math.sin(2 * Math.PI * (40 + 30 * Math.exp(-t * 8)) * t) * Math.exp(-t * 2.2), s % 10 === 0 ? 0.5 : 0.25);
		for (let s = 0; s < 40; s += 0.625) tr.add(s, 0.5, (t) => Math.sin(2 * Math.PI * midi(74 + (Math.floor(s / 10) % 2) * 3) * t) * Math.exp(-t * 6), 0.035, Math.sin(s));
		tr.space(0.45, 0.5, 0.3);
		return tr;
	},
	'upbeat-pop': () => {
		const bpm = 110, beat = 60 / bpm, bars = 8, tr = new Track(bars * 4 * beat, 5);
		const prog = ['C', 'G', 'Am', 'F'];
		for (let b = 0; b < bars; b++) {
			const at = b * 4 * beat;
			const ch = CH[prog[b % 4]];
			for (let q = 0; q < 8; q++) if (q % 2 === 1 || q === 0) ch.slice(1).forEach((m, i) => tr.add(at + q * 0.5 * beat, 0.4 * beat, keys(midi(m + 12)), 0.08, -0.3 + i * 0.3));
			[0, 1.5, 2, 3.5].forEach((q) => tr.add(at + q * beat, 0.45 * beat, bass(midi(ch[0] - (ch[0] > 46 ? 12 : 0)), 0.4 * beat), 0.32));
			[0, 2].forEach((q) => tr.add(at + q * beat, 0.45, kick, 0.6));
			tr.add(at + 2.5 * beat, 0.45, kick, 0.4);
			[1, 3].forEach((q) => tr.add(at + q * beat, 0.3, clap(tr), 0.2));
			for (let e = 0; e < 8; e++) tr.add(at + e * 0.5 * beat, 0.06, hat(tr), 0.09, 0.25);
		}
		tr.space(beat * 0.5, 0.25, 0.14);
		return tr;
	},
	'dark-trap': () => {
		const bpm = 140, beat = 60 / bpm, bars = 8, tr = new Track(bars * 4 * beat, 31);
		const prog = ['Am', 'Am', 'F', 'G'];
		for (let b = 0; b < bars; b++) {
			const at = b * 4 * beat;
			const ch = CH[prog[b % 4]];
			ch.slice(1).forEach((m, i) => tr.add(at, 4 * beat + 0.3, pad(midi(m), 4 * beat), 0.07, -0.4 + i * 0.4));
			[0, 2.75].forEach((q) => tr.add(at + q * beat, 1.6, (t) => Math.sin(2 * Math.PI * midi(ch[0] - 12) * t * (1 - 0.04 * Math.min(1, t))) * Math.exp(-t * 1.4), 0.5));
			[0, 2.75].forEach((q) => tr.add(at + q * beat, 0.4, kick, 0.5));
			tr.add(at + 2 * beat, 0.35, clap(tr), 0.22);
			for (let s = 0; s < 16; s++) {
				const roll = b % 2 === 1 && s >= 12;
				if (roll) for (let r = 0; r < 3; r++) tr.add(at + (s + r / 3) * 0.25 * beat, 0.05, hat(tr), 0.07, 0.3);
				else tr.add(at + s * 0.25 * beat, 0.05, hat(tr), s % 2 ? 0.06 : 0.1, 0.3);
			}
			for (let s = 0; s < 8; s++) tr.add(at + s * 0.5 * beat, 0.3, (t) => Math.sin(2 * Math.PI * midi([81, 79, 76, 79][s % 4]) * t) * Math.exp(-t * 7), 0.03, 0.5);
		}
		tr.space(beat * 0.75, 0.35, 0.16);
		return tr;
	},
};

for (const [name, make] of Object.entries(BEDS)) {
	if (only && !only.includes(name)) continue;
	const wav = join(out, `${name}.tmp.wav`);
	make().wav(wav);
	execFileSync('ffmpeg', ['-hide_banner', '-nostdin', '-loglevel', 'error', '-y', '-i', wav, '-af', 'highpass=f=30,lowpass=f=11500,loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '192k', join(out, `${name}.mp3`)]);
	unlinkSync(wav);
	console.log(`✓ ${name}.mp3`);
}
console.log(`\nMusic beds ready in ${out}  (use in src/video.ts → audio: {music: 'audio/<name>.mp3'})`);
