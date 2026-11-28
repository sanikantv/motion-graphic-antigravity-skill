#!/usr/bin/env node
// Pulls a colour palette out of a reference image and suggests theme roles (bg, surface, text, accent).
// usage: node palette.mjs <image> [--k 6] [--json]
// Needs ffmpeg. Look at the image yourself too: the numbers suggest, your eyes decide.
import {execFileSync} from 'node:child_process';

const args = process.argv.slice(2);
if (args.includes('--help') || !args[0]) {
	console.log('usage: node palette.mjs <image> [--k 6] [--json]');
	process.exit(args[0] ? 0 : 1);
}
const img = args[0];
const ki = args.indexOf('--k');
const K = ki > 0 ? Number(args[ki + 1]) : 6;
const S = 72;
const raw = execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-i', img, '-vf', `scale=${S}:${S}:flags=area,format=rgb24`, '-frames:v', '1', '-f', 'rawvideo', '-'], {maxBuffer: 1 << 24});
const px = [];
for (let i = 0; i + 2 < raw.length; i += 3) px.push([raw[i], raw[i + 1], raw[i + 2]]);

// k-means (deterministic init: spread over sorted luminance)
const lum = ([r, g, b]) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
const sorted = [...px].sort((a, b) => lum(a) - lum(b));
let cents = Array.from({length: K}, (_, i) => [...sorted[Math.floor(((i + 0.5) / K) * sorted.length)]]);
let assign = new Array(px.length).fill(0);
for (let it = 0; it < 20; it++) {
	assign = px.map((p) => {
		let best = 0, bd = Infinity;
		cents.forEach((c, j) => {
			const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2;
			if (d < bd) (bd = d), (best = j);
		});
		return best;
	});
	cents = cents.map((c, j) => {
		const m = px.filter((_, i) => assign[i] === j);
		return m.length ? [0, 1, 2].map((k) => m.reduce((a, p) => a + p[k], 0) / m.length) : c;
	});
}
const hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
const sat = ([r, g, b]) => {
	const mx = Math.max(r, g, b) / 255, mn = Math.min(r, g, b) / 255;
	return mx === 0 ? 0 : (mx - mn) / mx;
};
const colors = cents
	.map((c, j) => ({hex: hex(c), share: assign.filter((a) => a === j).length / px.length, lum: lum(c), sat: sat(c), rgb: c}))
	.filter((c) => c.share > 0.005)
	.sort((a, b) => b.share - a.share);

// roles
const avgLum = colors.reduce((a, c) => a + c.lum * c.share, 0);
const mode = avgLum > 0.55 ? 'light' : 'dark';
const bg = [...colors].sort((a, b) => (mode === 'dark' ? a.lum - b.lum : b.lum - a.lum)).find((c) => c.share > 0.08) ?? colors[0];
const accent = [...colors].filter((c) => c !== bg && c.share > 0.015).sort((a, b) => b.sat * (0.6 + c2(b.lum)) - a.sat * (0.6 + c2(a.lum)))[0] ?? colors[1] ?? bg;
function c2(l) {
	return 1 - Math.abs(l - 0.55); // prefer mid-bright saturated colours as accent
}
const mixHex = (a, b, t) => hex(a.rgb.map((v, i) => v + (b[i] - v) * t));
const surface = mixHex(bg, mode === 'dark' ? [255, 255, 255] : [255, 255, 255], mode === 'dark' ? 0.07 : 0.6);
const text = mode === 'dark' ? '#FFFFFF' : '#141414';
const muted = mixHex(bg, mode === 'dark' ? [255, 255, 255] : [0, 0, 0], 0.55);
const result = {image: img, mode, colors: colors.map(({hex, share, lum, sat}) => ({hex, share: +share.toFixed(3), lum: +lum.toFixed(2), sat: +sat.toFixed(2)})), suggest: {bg: bg.hex, surface, text, muted, accent: accent.hex, glow: accent.sat > 0.5 && mode === 'dark' ? 0.8 : 0}};

if (args.includes('--json')) console.log(JSON.stringify(result, null, 1));
else {
	console.log(`\n${img}: ${mode} image\n`);
	for (const c of result.colors) console.log(`  ${c.hex}  ${String(Math.round(c.share * 100)).padStart(3)}%  lum ${c.lum}  sat ${c.sat}`);
	console.log(`\nsuggested theme overrides (src/theme.ts):
  mode: '${mode}', bg: '${result.suggest.bg}', surface: '${surface}', text: '${text}', muted: '${muted}',
  accent: '${result.suggest.accent}', glow: ${result.suggest.glow},`);
}
