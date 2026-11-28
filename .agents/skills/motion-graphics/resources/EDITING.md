# Editing: voiceovers and talking-head clips

Craft rules adapted from two open-source editing kits, [claude-editing-skills](https://github.com/artemnovitckii/claude-editing-skills) (MIT, Artem Novitckii) and [i-hate-editing](https://github.com/ranahaani/i-hate-editing) (MIT, Muhammad Abdullah), and from real reel edits.

## 1. Filming tips to give the user
- Vertical 9:16, 4K or 1080p, **30 fps, HDR OFF** (HDR footage renders very slowly and looks washed out). Rear camera if possible.
- Eyes about 40% from the top, waist-up, quiet room, mic close to the mouth.
- Fumbled a line? Pause 1 s and say the **whole sentence again** (the cut keeps the last full take).
- **Say the number out loud.** On-screen numbers come only from what they actually say.
- Hook in the first 2 seconds. No "hey guys".

## 2. The cut
```bash
node SKILL_DIR/scripts/tight_cut.mjs inputs/raw.mp4 public/video/tight.mp4 [--speed 1.1] [--grade warm]
```
Removes pauses (threshold follows the room's noise floor), cuts **inside the silence** with 80 ms padding (never on a word's first sound), cleans the voice (high-pass 80 Hz → denoise → 2.5:1 compressor → −15 LUFS), converts HDR to SDR. Retakes and stumbles that aren't pauses: read the transcript, choose the best take per sentence, and cut those ranges by hand with ffmpeg (`-ss/-to` segments + concat), edges in silences.

## 3. Transcript → captions
```bash
node SKILL_DIR/scripts/transcribe.mjs public/video/tight.mp4 --language en
```
- Engine: **OpenRouter Whisper** (cloud, `OPENROUTER_API_KEY` in `motion-studio/.env`, ≈ $0.0002/min) or **local** (faster-whisper / whisper.cpp, free and offline). The user picks; `doctor.mjs` shows what's available. Never print the key.
- **Always transcribe the cut, not the raw file**, then read the words around **every seam**: doubled words ("so so"), clipped first words, a dropped "not". Fix the cut, re-transcribe.
- Whisper failure modes: one word repeated 8+ times = hallucination loop; a gap of 4+ s with no words = dropped speech. Fix: re-run that part as a 10–12 s window (`--start 20 --dur 12`), force the language (`--language hi` for Hindi/Hinglish), or with OpenRouter set `OPENROUTER_STT_PROVIDER=Groq`. Word times can be ~0.3 s off around repeats and pauses.
- Fix brand and product names in the transcript before making captions.

## 4. Building the edit from the transcript
- Each beat = a scene from its first word to its last word. Scene durations must add up to the voice length.
- `talking` scene = full-frame face (`zoom` 1.14–1.36, alternate between cuts so jump cuts feel intentional). `split` = a visual on top + face in the bottom half, used while they explain something you can show.
- Rhythm: talking (hook) → visual/split → talking → split split split → talking (twist) → split → talking (CTA). Change something every 1.5–4 s.
- Captions: the key word appears **on** the spoken word (onset + 0.05 s, never early). 2–4 accent words per 15 s, not every word.
- `faceY` = the face centre in source pixels: grab a frame (`ffmpeg -ss 2 -i clip.mp4 -frames:v 1 out/face.png`), look, estimate.

## 5. Screen recordings and proof
- Show the real recording (`video` scene) with `crops` to zoom onto what's being said and `marks` (highlight boxes) on the exact number.
- Phone-filmed screens drift: make blur/highlight boxes generous or keyframe them; prefer a clean screen recording.
- Blur private info first (`blur.mjs`), check frames of every B-roll scene in the final render.
