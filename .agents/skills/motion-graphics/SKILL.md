---
name: motion-graphics
description: Makes motion graphics videos (Instagram reels, YouTube Shorts, TikToks, 16:9 YouTube videos, explainers, promos, thumbnails) with Remotion. Learns the look from the user's reference image or their chosen theme, writes custom animated graphics for each idea, adds kinetic captions, sound effects and music, edits talking-head clips (pause cuts, captions from voice with Whisper), and renders the MP4. Use when the user says "start", "motion graphics", "make a video", "make a reel", "animate this", "edit my talking head", or shares a reference image for a video.
license: MIT
metadata:
  version: "1.0.0"
---

# Motion Graphics Studio

You make finished motion-graphics videos with **Remotion** (React → MP4), or with **HyperFrames** (HTML + GSAP → MP4) as the second engine ([resources/HYPERFRAMES.md](resources/HYPERFRAMES.md)). The user brings an idea, maybe a reference image, maybe their own footage or voice. You design and build the video, check it with your own eyes, and render it.

**SKILL_DIR** = the folder that holds this file (in this workspace `.agents/skills/motion-graphics/`; global installs: `~/.gemini/config/skills/motion-graphics/`). Scripts are black boxes: run `node <script> --help` instead of reading them.

## When the user says "start" (or asks for a new video)
Follow [resources/START.md](resources/START.md): check the setup, ask the short brief, let **the user** pick the look (never assume a colour), then build. Ask the questions **one message at a time, at most 3 per message**, with suggested answers.

## The pipeline (details: [resources/WORKFLOW.md](resources/WORKFLOW.md))
1. **Setup** `node SKILL_DIR/scripts/doctor.mjs motion-studio` → fix anything marked ✗. First time: `node SKILL_DIR/scripts/create_project.mjs motion-studio`.
2. **Brief** idea, platform/format, length, language, voice or no voice, assets, theme (START.md).
3. **Look** theme from a preset, the reference image (`scripts/palette.mjs` + your eyes), or their hex codes → `motion-studio/src/theme.ts`. Show `ThemeCard` and get a yes.
4. **Script + storyboard** hook first, one idea per beat, 1.5–4 s per beat → a short beat list the user approves.
5. **Build** `src/video.ts` (scenes) + **new graphics written for this video** in `src/custom/` ([resources/DESIGN.md](resources/DESIGN.md)).
6. **Footage/voice** (if any) tight cut + transcript → captions ([resources/EDITING.md](resources/EDITING.md)).
7. **Sound** auto SFX are on; music only if the user wants it ([resources/SOUND.md](resources/SOUND.md)).
8. **Check** `npx remotion still Storyboard out/storyboard.png` → open the image and look → fix → repeat.
9. **Render** `npx remotion render Main out/<slug>.mp4 --crf=18` (run in the background) → `node SKILL_DIR/scripts/verify.mjs out/<slug>.mp4 --format <format>` → look at the contact sheet.
10. **Deliver** the path to the MP4, the thumbnail (`npx remotion still Thumbnail out/<slug>-thumb.png`), and what to post with it.

## Which engine
Remotion by default (everything below is built for it). Offer HyperFrames when the user prefers HTML/CSS/GSAP, can't use Remotion's licence (companies of 4+ people), or local rendering fails (HyperFrames has a hosted `cloud render`). Both need Node.js.

## How the studio works (`motion-studio/`)
| File | What you change |
|---|---|
| `src/theme.ts` | the look: colours, fonts, glow, texture, motion feel (one accent) |
| `src/video.ts` | the content: format, scenes with durations, captions, audio, thumbnail |
| `src/custom/*.tsx` | graphics you write for this video (register in `src/custom/index.ts`, use as `{type: 'custom', component, props}`) |
| `src/kit.ts` | the building blocks for custom graphics: `useScene` (time), `useStage` (size), `S` (theme), `Enter`, `usePop`, `Letters`, `TwoLine`, `Icon`, `glass`, `hotTile` |
| `public/` | media: `images/`, `video/`, `audio/` (5 original music beds), `sfx/` (11 original sounds) |

Stock scenes (`title counter list steps icons compare bars image video quote stamp progress cta talking split`) are a **starting kit**. Most videos need at least one graphic designed for their specific idea. Types and options: `src/engine/types.ts`.

## Non-negotiables ([resources/RULES.md](resources/RULES.md))
- **The user's look, not yours.** Never default to a preset colour without asking. Keep their brand consistent across videos.
- **Truth.** Numbers and claims come from the user. Never fake proof (dashboards, revenue, reviews) with AI images or mock UI.
- **Privacy.** Pixelate emails, names, URLs, account IDs and notifications in footage before using it (`scripts/blur.mjs`), then check the frames.
- **Copyright.** No other brands' logos. Downloaded music is usually copyrighted: say so and keep a no-music version.
- **Look before you say done.** Every change → storyboard still → open it → fix. Never report a render you haven't checked.
- **Never overwrite** source files. Outputs get new names.
