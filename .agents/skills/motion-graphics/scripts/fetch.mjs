#!/usr/bin/env node
// Download a single video/audio with yt-dlp (your own uploads, licensed/CC content, or reference clips to STUDY).
// usage: node fetch.mjs <url> [--audio] [--out inputs/downloads]
// Rules: one video only (--no-playlist). Don't republish other people's work; references are for studying style/timing.
import {execFileSync} from 'node:child_process';
import {mkdirSync} from 'node:fs';
import {resolve} from 'node:path';

const args = process.argv.slice(2);
if (args.includes('--help') || !args[0]) {
	console.log('usage: node fetch.mjs <url> [--audio] [--out inputs/downloads]');
	process.exit(args[0] ? 0 : 1);
}
const out = resolve(args.indexOf('--out') > -1 ? args[args.indexOf('--out') + 1] : 'inputs/downloads');
mkdirSync(out, {recursive: true});
const audio = args.includes('--audio');
execFileSync('yt-dlp', ['--no-playlist', '-o', `${out}/%(title).80s [%(id)s].%(ext)s`, ...(audio ? ['-x', '--audio-format', 'mp3'] : ['-f', 'bv*[height<=1920]+ba/b', '--merge-output-format', 'mp4']), args[0]], {stdio: 'inherit'});
console.log(`✓ saved in ${out}\nReminder: music and clips from YouTube/Instagram are usually copyrighted. Use them to study, not in your upload, unless you own them or have a licence.`);
