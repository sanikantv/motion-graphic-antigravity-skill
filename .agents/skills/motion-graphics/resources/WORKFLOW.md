# Workflow: brief → MP4

All commands run inside `motion-studio/` unless they start with `node SKILL_DIR/…`.

## 1. Folders
```
motion-studio/
├── inputs/         the user's raw files (reference images, footage, voice). Never edit these.
├── public/         what the video uses: images/  video/  audio/  sfx/   (refer to them as 'images/x.png', no "public/")
├── src/theme.ts    the look        src/video.ts   the content        src/custom/   graphics for this video
├── videos/         saved specs of past videos + BRAND.md
└── out/            stills, renders, contact sheets
```
Copy (don't move) what the video needs from `inputs/` to `public/`. Footage with private info goes through `blur.mjs` first and only the safe copy goes to `public/`.

## 2. Build
1. **Format + timing.** In `src/video.ts` set `format` and `fps` (30). Durations are seconds. Rhythm: change something every **1.5–4 s**. A 30 s reel ≈ 10–14 scenes.
2. **Scenes.** Pick stock scenes where they fit, and **write custom graphics where the idea deserves its own visual** (most hooks do). How: [DESIGN.md](DESIGN.md) §Custom graphics.
3. **Captions.** `caption: {lead: 'small words', key: 'BIG WORDS', at: 0.4}`. `at` = seconds into the scene when the key word is spoken. With a voice, take `at` from the transcript (word start − scene start + 0.05).
4. **Audio.** `audio: {voice: 'audio/voice.mp3', music: 'audio/lofi-chill.mp3', musicVolume: 0.12}`. With a voice the scene durations must add up to the voice length: build scenes from the transcript (each beat = from the first to the last word of that beat).
5. **Subtitles** (small spoken words, optional): `subtitles: <the .subtitles.json from transcribe.mjs>`.

## 3. Check loop (every change)
```bash
npx tsc --noEmit                                   # type errors first
npx remotion still Storyboard out/storyboard.png   # every scene at ~75% of its time
npx remotion still Main out/f.png --frame=120 --scale=0.5   # one exact frame
```
Open the PNG and look: text inside safe zones, nothing cut off, nothing overlapping, contrast readable, the key visual obvious in 1 second. Fix, re-render, look again.
- Several stills at once: `npx remotion bundle --out-dir build` once, then `npx remotion still build <Comp> …` in parallel (parallel runs without a bundle crash on a shared cache).
- Live preview for the user: `npx remotion studio` (opens a browser timeline).

## 4. Render + verify
```bash
npx remotion render Main out/<slug>.mp4 --crf=18          # in the background: ~1–3 min per 30 s on a laptop
node SKILL_DIR/scripts/verify.mjs out/<slug>.mp4 --format vertical   # size, fps, loudness, black gaps + contact sheet
npx remotion still Thumbnail out/<slug>-thumb.png         # 16:9 YouTube: add --scale=0.6667 → 1280x720
```
Open `out/<slug>.sheet.jpg`. Only sound changed? `npx remotion render Main out/mix.wav --codec=wav`, then mux: `ffmpeg -i out/<slug>.mp4 -i out/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -shortest out/<slug>-v2.mp4` (seconds instead of minutes).

## 5. Deliver
Give: the MP4 path, the thumbnail path, the length, and a one-line post caption idea. If music is from outside the starter pack, remind them about copyright and offer the no-music version (`audio.music` removed).

## Useful scripts (all `--help`)
| Script | Does |
|---|---|
| `doctor.mjs` | setup check + fixes |
| `create_project.mjs` | new studio from the template |
| `theme_gallery.mjs` | all presets in one image |
| `palette.mjs` | colours from a reference image |
| `transcribe.mjs` | words + subtitles + SRT (OpenRouter or local Whisper) |
| `tight_cut.mjs` | remove pauses, clean voice, HDR fix, speed-up |
| `blur.mjs` | pixelate private areas in a copy |
| `fetch.mjs` | yt-dlp one video/audio (`--no-playlist`) |
| `verify.mjs` | final checks + contact sheet |
| `make_sfx.mjs` / `make_music.mjs` | regenerate the original sound pack |
| `export_icons.mjs` | icons as transparent glowing PNGs in any colour |
