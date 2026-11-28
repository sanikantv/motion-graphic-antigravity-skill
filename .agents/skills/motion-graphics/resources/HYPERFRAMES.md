# Second engine: HyperFrames (HTML + GSAP → video)

The default engine is **Remotion** (`motion-studio/`, React). [HyperFrames](https://github.com/heygen-com/hyperframes) (Apache-2.0, by HeyGen) is the alternative: compositions are plain **HTML + CSS + GSAP** timelines rendered by a headless browser.

## When to offer it
| Situation | Use |
|---|---|
| Normal case | Remotion (all the scripts, scenes, storyboard and theme system here are built for it) |
| The user prefers writing/editing HTML + CSS, or already has GSAP animations / a web design to animate | HyperFrames |
| The user works for a company of 4+ people and doesn't want a Remotion company licence | HyperFrames (Apache-2.0) |
| Local rendering fails (old laptop, Chrome or FFmpeg problems) | HyperFrames `cloud render` (hosted render, no local Chrome/FFmpeg) |

Both engines need **Node.js** (HyperFrames: Node 22+ and FFmpeg for local renders). There is no no-Node path: if Node is missing, install it (`doctor.mjs` prints the command for the OS).

## Setup
```bash
npx hyperframes doctor            # checks Node, FFmpeg, Chrome
npx hyperframes init hf-studio    # new blank project (folder next to motion-studio/)
npx hyperframes skills            # installs HyperFrames' own agent skills (composition rules, CLI) if you want them
```
Every command has `--help` and most take `--json`.

## Same look, same rules
The look still comes from the user's choice (START.md step 3). Copy the chosen tokens into CSS variables at the top of the composition:
```css
:root { --bg:#04121C; --surface:#0B2230; --text:#FFFFFF; --muted:#8DB3C7; --accent:#00C2FF; --radius:26px; }
```
Load the same Google Fonts (`<link>` to fonts.googleapis.com). Rebuild the motion language from [DESIGN.md](DESIGN.md) §4 with GSAP (e.g. letter fly-in = `gsap.from(chars, {scale:1.9, rotate:-14, filter:'blur(14px)', opacity:0, stagger:0.037, ease:'back.out(1.7)', duration:0.23})`). Sounds: copy `motion-studio/public/sfx` and `public/audio` (or `SKILL_DIR/template/public/`) into the HyperFrames project. Truth, privacy and copyright rules don't change ([RULES.md](RULES.md)).

## The loop
1. Write the composition, then `npx hyperframes lint`.
2. `npx hyperframes check --json` → fix every error (layout, contrast, runtime).
3. `npx hyperframes snapshot --at 1,3,5` → **open the PNGs and look** (they're in `.hyperframes/artifacts/snapshots/`).
4. Preview for the user: `npx hyperframes preview`.
5. Render: `npx hyperframes render --quality draft --output out/draft.mp4` while iterating, `--quality delivery` for the final, or `npx hyperframes cloud render` (hosted).
6. `node SKILL_DIR/scripts/verify.mjs out/<file>.mp4 --format vertical` and look at the contact sheet.

Captions from a voice: `transcribe.mjs` (this skill) or `npx hyperframes transcribe`. Talking-head cuts: `tight_cut.mjs` works for both engines.
