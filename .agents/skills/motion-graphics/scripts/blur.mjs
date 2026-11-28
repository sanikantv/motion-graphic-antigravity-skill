#!/usr/bin/env node
// Privacy: pixelate private areas INTO a copy of a clip/image before it goes into the video
// (emails, names, URLs, account IDs, faces of people who didn't agree, notifications).
// usage: node blur.mjs <in> <out> --box x,y,w,h[,from,to] [--box ...]
//   x,y,w,h in source pixels; from/to in seconds (optional: whole clip if left out)
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';

const args = process.argv.slice(2);
if (args.includes('--help') || args.length < 4) {
	console.log('usage: node blur.mjs <in> <out> --box x,y,w,h[,from,to] [--box ...]');
	process.exit(args.length < 4 ? 1 : 0);
}
const [inp, out] = [resolve(args[0]), resolve(args[1])];
if (inp === out) throw new Error('Never overwrite the source: write to a new file (e.g. public/video/safe-*.mp4).');
const boxes = args.flatMap((a, i) => (a === '--box' ? [args[i + 1].split(',').map(Number)] : []));
const isImg = /\.(png|jpe?g|webp)$/i.test(inp);

// each box: crop → scale down ÷24 → scale back up (nearest) = solid pixelation that can't be undone
let fc = '[0:v]split=' + (boxes.length + 1) + boxes.map((_, i) => `[c${i}]`).join('') + '[base];';
boxes.forEach(([x, y, w, h], i) => {
	fc += `[c${i}]crop=${w}:${h}:${x}:${y},scale=max(2\\,iw/24):max(2\\,ih/24):flags=area,scale=${w}:${h}:flags=neighbor[p${i}];`;
});
let last = 'base';
boxes.forEach(([x, y, , , from, to], i) => {
	const en = from !== undefined && to !== undefined ? `:enable='between(t,${from},${to})'` : '';
	fc += `[${last}][p${i}]overlay=${x}:${y}${en}[o${i}];`;
	last = `o${i}`;
});
fc = fc.slice(0, -1);
execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', inp, '-filter_complex', fc, '-map', `[${last}]`, ...(isImg ? ['-frames:v', '1'] : ['-map', '0:a?', '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', '-c:a', 'copy']), out], {stdio: 'inherit'});
console.log(`✓ ${boxes.length} area(s) pixelated → ${out}\nNow LOOK at frames of the output (moving screens drift: boxes may need to be bigger or timed).`);
