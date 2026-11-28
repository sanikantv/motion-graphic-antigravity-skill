# Design: how good motion graphics are made

Principles, not templates. Design each video for its own idea, in the user's look.

## 1. The look comes from the user
- **Reference image → theme.** Read it like a designer: background (dark/light, flat/gradient/texture), the ONE accent colour, type (heavy sans / condensed / serif · caps or not · italic or not), corner radius, glow or flat, how busy it is. `palette.mjs` gives exact hex values; your eyes decide the roles.
- **One accent colour.** Everything that matters (key words, the winning bar, highlight boxes, rims) uses it. `accent2` only for money numbers or one badge.
- **Consistency is the brand.** Same theme across a user's videos. Store it in `videos/BRAND.md`. Change it only when they ask.
- **Recreate the *style*, not the work.** A reference shows a vibe; never copy someone's logo, characters, exact layout or text.

## 2. Hierarchy and type
- One focal point per moment. If two things fight, cut one.
- Big key word (accent) + small lead line above it. 1–3 key words, 3–5 words of lead. The key word lands **on** the spoken word.
- Auto-fit text: `fit(text, maxPx, width, 0.7)` (0.7 em per char is safe for heavy fonts). Never let text touch the frame edge.
- Symbols like ₹ € ✓ fall back to the body font automatically.

## 3. Layout and safe zones
| Format | Size | Keep text out of |
|---|---|---|
| 9:16 reels/shorts | 1080×1920 | top 220 px, bottom 320 px (platform UI), and the right 120 px near the bottom (buttons) |
| 16:9 YouTube | 1920×1080 | 60 px margins; the bottom-right corner in the last 20 s (end screens) |
| 1:1 | 1080×1080 | 60 px margins |
- Vertical with a face: **split** puts visuals on top (y 70–930) and the face in the bottom half; the caption sits on the seam. Full-frame talking head: caption on the chest (y ≈ 1440), never over the mouth.
- Captions over footage are always white + shadow (the engine does this).

## 4. Motion language (what the engine already does)
| Move | Spec |
|---|---|
| Scene entrance | blur 22→0 px + scale 1.18→1 over 8 frames, ease-out (or `enter: 'slide' / 'none'`) |
| Card fly-in (`Enter`) | spring: drop 120 px, rotateX 35°→0, rotateZ −14°→0, scale .65→1, blur 12→0 |
| Letter fly-in (`Letters`) | per letter: scale 1.9→1, rotate −14°→0, blur 14→0 over 7 frames, back-ease; 1.1 frame stagger (key) / 0.5 (lead) |
| Pop (`usePop`) | spring damping 11 / stiffness 160 for tiles, ticks, pills |
| Counter | count up over ~0.8 s, ease-out cubic, pop + sound when it lands |
| Screen camera | crop keyframes eased `bezier(.65,0,.25,1)` over 0.55 s, zoom onto the number being said; highlight box pops 1.25→1 |
| Exit | last 4 frames: blur + fade + scale 1.08 |
Motion feel per theme: `snappy` (default), `smooth` (corporate, luxury), `bouncy` (fun, kids, gaming).

## 5. Custom graphics (do this for every video)
The stock scenes cover common beats. The memorable moment of a video is usually a graphic built for its idea: a phone that fills with notifications, a map pin dropping on a city, a stock line crashing, a price tag being slashed, a timeline of a story, a checklist ticking itself.

1. **One idea per graphic.** Write it as a sentence first: "the follower count climbs while hearts fly up".
2. **Build it from the kit** (`src/kit.ts`): `useStage()` for size (never hard-code 1080), `useScene()` for time (`t` seconds), `S` for colours/fonts, `Enter` / `usePop` / `Letters` for motion, `Icon` / `glass` / `hotTile` for parts. Copy `src/custom/OrbitWord.tsx` as a pattern.
3. **Time it to the voice.** Every element appears on the word that names it.
4. **Register** in `src/custom/index.ts`, use as `{type: 'custom', dur: 2.5, component: 'Name', props: {...}}`.
5. **Look at a still** before moving on.
- Borrow movement ideas from *outside* your niche (sports broadcast graphics, F1 timing towers, game HUDs, keynote reveals, news tickers) and rebuild them in the user's theme. That is how a channel gets a look nobody else has.
- Use `<Img>` and `<OffthreadVideo>` from remotion (plain `<img>` can render blank because Remotion won't wait for it). Give footage explicit width/height.

## 6. Images and icons
- **User images** (screenshots, products, photos): `image` scene or inside a custom graphic; labels are drawn in Remotion, not baked in.
- **Generated illustrations:** if your agent can generate images, make them **without text** (labels go in Remotion, always spelled right) in the theme's colours, save to `public/images/`. Never use generated images as proof of results.
- **Icons:** 32 line icons in code (`Icon`, names in `src/components/Icons.tsx`, preview `SKILL_DIR/resources/icons/_preview.png`). Transparent glowing PNGs: `SKILL_DIR/resources/icons/glow-white/` or export in the theme colour: `node SKILL_DIR/scripts/export_icons.mjs motion-studio public/icons --color "<accent>"`. No brand logos: write brand names as text.

## 7. Thumbnails (YouTube)
3–5 words max, one accent word, a face or a clear object, high contrast, readable at phone size (check at 25% scale). `VIDEO.thumbnail = {lead, key, image}` → `Thumbnail` composition. Make 2–3 versions with different promises.
