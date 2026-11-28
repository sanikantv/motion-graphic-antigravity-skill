#!/usr/bin/env node
// Word-timed transcript of a voiceover / talking-head clip → captions + subtitles for src/video.ts.
// usage: node transcribe.mjs <media> [--engine auto|openrouter|local] [--language en] [--out <dir>] [--start s --dur s]
// writes <name>.words.json (every word + time), <name>.srt, <name>.subtitles.json (ready for VIDEO.subtitles)
//
// openrouter: needs OPENROUTER_API_KEY (env or .env). ≈ $0.0002/min. Model: openai/whisper-large-v3-turbo.
//             If words loop or go missing: set OPENROUTER_STT_PROVIDER=Groq and/or use --start/--dur 12 s windows.
// local:      whisper.cpp (whisper-cli + a ggml model, set WHISPER_MODEL=/path/ggml-*.bin) or faster-whisper (Python).
import {execFileSync, spawnSync} from 'node:child_process';
import {existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {homedir, tmpdir} from 'node:os';
import {basename, dirname, extname, join, resolve} from 'node:path';

const args = process.argv.slice(2);
const opt = (n, d) => (args.indexOf(n) > -1 ? args[args.indexOf(n) + 1] : d);
if (args.includes('--help') || !args[0]) {
	console.log('usage: node transcribe.mjs <media> [--engine auto|openrouter|local] [--language en] [--out dir] [--start s --dur s]');
	process.exit(args[0] ? 0 : 1);
}
const media = resolve(args[0]);
const outDir = resolve(opt('--out', dirname(media)));
const language = opt('--language', '');
const start = Number(opt('--start', 0));
const durArg = opt('--dur', '');
const stem = basename(media, extname(media)) + (args.includes('--start') ? `@${start}` : '');

const findKey = () => {
	if (process.env.OPENROUTER_API_KEY) return process.env.OPENROUTER_API_KEY;
	for (const f of [join(process.cwd(), '.env'), join(dirname(media), '.env'), join(homedir(), '.motion-graphics.env')]) {
		if (!existsSync(f)) continue;
		const m = /^\s*(?:OPENROUTER_API_KEY|OpenRouter_API_Key)\s*=\s*["']?([^"'\s]+)/im.exec(readFileSync(f, 'utf8'));
		if (m) return m[1];
	}
	return null;
};
const has = (cmd, a = ['--help']) => spawnSync(cmd, a, {encoding: 'utf8', shell: process.platform === 'win32'}).status === 0;
const py = process.platform === 'win32' ? 'python' : 'python3';

let engine = opt('--engine', 'auto');
const key = findKey();
if (engine === 'auto') engine = key ? 'openrouter' : 'local';

const tmp = mkdtempSync(join(tmpdir(), 'stt-'));
const audio = (fmt, s, d) => {
	const f = join(tmp, `a-${s}.${fmt}`);
	execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-ss', String(s), '-i', media, ...(d ? ['-t', String(d)] : []), '-vn', '-ac', '1', '-ar', '16000', ...(fmt === 'flac' ? ['-c:a', 'flac'] : ['-c:a', 'pcm_s16le']), f]);
	return f;
};
const total = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', media], {encoding: 'utf8'}).trim());
const span = durArg ? Number(durArg) : total - start;

let words = [];
try {
	if (engine === 'openrouter') {
		if (!key) throw new Error('No OPENROUTER_API_KEY found (env or .env). Use --engine local, or add the key.');
		const CHUNK = 300; // 5-minute pieces
		for (let t = start; t < start + span - 0.05; t += CHUNK) {
			const d = Math.min(CHUNK, start + span - t);
			const body = {
				model: process.env.OPENROUTER_STT_MODEL || 'openai/whisper-large-v3-turbo',
				input_audio: {data: readFileSync(audio('flac', t, d)).toString('base64'), format: 'flac'},
				response_format: 'verbose_json',
				timestamp_granularities: ['word', 'segment'],
				temperature: 0,
				...(language ? {language} : {}),
				...(process.env.OPENROUTER_STT_PROVIDER ? {provider: {order: [process.env.OPENROUTER_STT_PROVIDER], allow_fallbacks: false}} : {}),
			};
			let res;
			for (let i = 0; i < 4; i++) {
				const r = await fetch('https://openrouter.ai/api/v1/audio/transcriptions', {method: 'POST', headers: {Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'X-Title': 'motion-graphics-skill'}, body: JSON.stringify(body)});
				if (r.ok) {
					res = await r.json();
					break;
				}
				const msg = (await r.text()).slice(0, 300);
				if (![429, 500, 502, 503, 504].includes(r.status) || i === 3) throw new Error(`OpenRouter ${r.status}: ${msg}`);
				await new Promise((ok) => setTimeout(ok, 2000 * 2 ** i));
			}
			if (!res?.words?.length) throw new Error('OpenRouter returned no word timestamps. Retry, or set OPENROUTER_STT_PROVIDER=Groq.');
			words.push(...res.words.map((w) => ({word: w.word.trim(), start: +(w.start + t).toFixed(3), end: +(w.end + t).toFixed(3)})));
		}
	} else {
		const wav = audio('wav', start, span);
		const model = process.env.WHISPER_MODEL;
		const cli = has('whisper-cli') ? 'whisper-cli' : has('whisper-cpp') ? 'whisper-cpp' : null;
		if (cli && model && existsSync(model)) {
			execFileSync(cli, ['-m', model, '-f', wav, '-ojf', '-of', join(tmp, 'w'), ...(language ? ['-l', language] : ['-l', 'auto'])], {stdio: 'ignore'});
			const j = JSON.parse(readFileSync(join(tmp, 'w.json'), 'utf8'));
			for (const seg of j.transcription ?? []) {
				for (const tk of seg.tokens ?? []) {
					if (!tk.text || tk.text.startsWith('[_')) continue;
					const s = tk.offsets.from / 1000 + start;
					const e = tk.offsets.to / 1000 + start;
					if (/^\s/.test(tk.text) || !words.length) words.push({word: tk.text.trim(), start: +s.toFixed(3), end: +e.toFixed(3)});
					else (words[words.length - 1].word += tk.text), (words[words.length - 1].end = +e.toFixed(3));
				}
			}
			words = words.filter((w) => w.word);
		} else if (has(py, ['-c', 'import faster_whisper'])) {
			const code = `import json,sys\nfrom faster_whisper import WhisperModel\nm=WhisperModel(sys.argv[2],device='auto',compute_type='int8')\nsegs,_=m.transcribe(sys.argv[1],word_timestamps=True,language=(sys.argv[3] or None),vad_filter=True)\nprint(json.dumps([{'word':w.word.strip(),'start':round(w.start,3),'end':round(w.end,3)} for s in segs for w in s.words]))`;
			const out = execFileSync(py, ['-c', code, wav, process.env.WHISPER_SIZE || 'small', language], {encoding: 'utf8', maxBuffer: 1 << 26});
			words = JSON.parse(out).map((w) => ({...w, start: +(w.start + start).toFixed(3), end: +(w.end + start).toFixed(3)}));
		} else {
			throw new Error('No local Whisper found. Install faster-whisper (pip install faster-whisper), or whisper.cpp + set WHISPER_MODEL, or use --engine openrouter.');
		}
	}
} catch (e) {
	rmSync(tmp, {recursive: true, force: true});
	console.error(`✗ ${e.message}`);
	process.exit(1);
}
rmSync(tmp, {recursive: true, force: true});

// loop / drop warnings (Whisper hallucinates on fast lists and long files)
const lw = words.map((w) => w.word.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''));
if (lw.some((_, i) => i + 8 < lw.length && new Set(lw.slice(i, i + 8)).size === 1)) console.warn('⚠ one word repeats 8+ times: a Whisper loop. Re-run that part in 12 s windows (--start/--dur) or with OPENROUTER_STT_PROVIDER=Groq.');
for (let i = 1; i < words.length; i++) if (words[i].start - words[i - 1].end > 4) console.warn(`⚠ ${(words[i].start - words[i - 1].end).toFixed(1)} s with no words at ${words[i - 1].end}s: check for dropped speech.`);

// subtitles: short phrases (≤ 5 words, break on punctuation / pauses)
const subs = [];
let cur = [];
const flush = () => {
	if (cur.length) subs.push({start: cur[0].start, end: cur[cur.length - 1].end, text: cur.map((w) => w.word).join(' ')});
	cur = [];
};
words.forEach((w, i) => {
	if (cur.length && (cur.length >= 5 || w.start - cur[cur.length - 1].end > 0.45)) flush();
	cur.push(w);
	if (/[.!?,]$/.test(w.word) || i === words.length - 1) flush();
});
const ts = (s) => {
	const ms = Math.round(s * 1000);
	return `${String(Math.floor(ms / 3600000)).padStart(2, '0')}:${String(Math.floor(ms / 60000) % 60).padStart(2, '0')}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`;
};
writeFileSync(join(outDir, `${stem}.words.json`), JSON.stringify({engine, language: language || 'auto', duration: total, words}, null, 1));
writeFileSync(join(outDir, `${stem}.subtitles.json`), JSON.stringify(subs, null, 1));
writeFileSync(join(outDir, `${stem}.srt`), subs.map((s, i) => `${i + 1}\n${ts(s.start)} --> ${ts(s.end)}\n${s.text}\n`).join('\n'));
console.log(`✓ ${words.length} words (${engine}) → ${join(outDir, stem)}.words.json / .subtitles.json / .srt`);
console.log(words.map((w) => `${w.word}@${w.start}`).join(' '));
