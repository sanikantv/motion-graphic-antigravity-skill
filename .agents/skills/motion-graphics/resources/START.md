# START: the first conversation

Run this when the user types **start** (or asks for a new video). Keep messages short and friendly, in the user's language (English, Hindi/Hinglish, anything). Ask **at most 3 questions per message**, always with example answers, so they can reply in one line.

## Step 0: setup check (no questions yet)
```bash
node SKILL_DIR/scripts/doctor.mjs motion-studio
```
- **Required ✗** (Node, npm, ffmpeg): show the exact `fix:` line for their OS, ask them to run it (or run it yourself if your terminal allows), then run the doctor again.
- **No studio yet:** `node SKILL_DIR/scripts/create_project.mjs motion-studio` (installs Remotion, 1–3 min). Tell them it's a one-time install.
- **Optional –** items: mention only the ones this video needs (yt-dlp for downloads, Whisper for captions from a voice).
- **Engine:** Remotion by default. If local rendering is broken, or they want HTML/GSAP, or they're a company of 4+ people (Remotion licence), offer HyperFrames ([HYPERFRAMES.md](HYPERFRAMES.md)). Node.js is needed either way.
- Then say in one line what is ready, e.g. "✓ All set: Node 22, ffmpeg, Remotion. Captions: OpenRouter Whisper."

## Step 1: the brief (message 1)
1. **What's the video about?** One sentence. ("how I got 10K followers", "promo for my app", "5 AI tools for students")
2. **Where will you post it?** Reels / Shorts / TikTok (9:16) · YouTube (16:9) · feed post (1:1)
3. **Do you have a voice or face?** a) no voice, just motion graphics + music  b) a voiceover file  c) a talking-head clip  d) write the script for me and I'll record it

## Step 2: assets + length (message 2)
4. **Length?** 15 s · 30 s · 45–60 s · longer (YouTube)
5. **Reference image?** "Drop it in `motion-studio/inputs/`" (pasted chat images can't be read by scripts: ask them to save the file there). Also: logo, screenshots, product photos, screen recordings, footage.
6. **Language of the on-screen text?** (English / Hinglish in Roman letters / other)

## Step 3: the look (message 3): the USER chooses
Render the gallery and show it:
```bash
node SKILL_DIR/scripts/theme_gallery.mjs motion-studio motion-studio/out/themes.png
```
(or show `SKILL_DIR/resources/themes-preview.png` if it's the first minute and the studio isn't installed yet)

Ask: **"Which look? Pick one, or tell me your own colours."**
- **A preset:** ember · royal · mint · editorial · neon · headline · rose · ocean · lime · mono · clean · candy
- **From your reference image:** run `node SKILL_DIR/scripts/palette.mjs motion-studio/inputs/<ref>` **and look at the image yourself**: copy its background, accent, type style (heavy/condensed/serif, caps or not, italic or not), corner roundness, glow or flat, texture.
- **Your brand:** "my colours are #xxxxxx and #yyyyyy, font like ___". One accent hex is enough; gradients and glow are derived from it.

Write `motion-studio/src/theme.ts`, render `npx remotion still ThemeCard out/theme.png`, show it, and ask "Like this, or change something?" Repeat until they say yes. Save their final theme as their brand (`motion-studio/videos/BRAND.md`, one line per token) so the next video starts from it.

## Step 4: music + sound (one question, can ride with step 5)
7. **Music?** none · a calm/tech/cinematic/upbeat/dark bed from the starter pack (preview: `public/audio/*.mp3`) · their own licensed track. SFX are on by default (whoosh on cuts, hit on key words): "off" if they don't want them.

## Step 5: script + storyboard approval
- Write the hook and beats ([SCRIPT.md](SCRIPT.md)). If they have a voice, the beats follow **their words**.
- Show a short beat list: `0.0–2.2 s  HOOK  "…"  → visual: …`. Get a yes before building.

Then build (WORKFLOW.md §Build). After every big step, show a storyboard still. Finish with the MP4, thumbnail and a 1-line caption idea.

## Coming back later
- "continue": read `motion-studio/videos/` and `src/video.ts`, say where you stopped.
- "new video": save the current `src/video.ts` + `src/theme.ts` into `motion-studio/videos/<old-slug>/`, keep the brand theme, start at Step 1.
