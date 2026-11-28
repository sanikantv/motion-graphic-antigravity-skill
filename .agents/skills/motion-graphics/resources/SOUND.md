# Sound: SFX and music

## Starter pack (original, made by code, free to use anywhere)
- **SFX** `public/sfx/`: whoosh, whoosh2, hit, pop, click, tick, ding, riser, boom, cash, glitch (48 kHz WAV, peak −1 dB, sound starts at frame 0).
- **Music beds** `public/audio/` (−16 LUFS, loop seamlessly):

| Bed | Feel | Good for |
|---|---|---|
| `lofi-chill.mp3` | 80 bpm, warm keys, vinyl | vlogs, calm talking, study |
| `tech-pulse.mp3` | 120 bpm, plucky arp | AI, tech, startups, tutorials |
| `cinematic-rise.mp3` | slow pads, drone | stories, documentaries, reveals |
| `upbeat-pop.mp3` | 110 bpm, bright | promos, happy tutorials, products |
| `dark-trap.mp3` | 140 bpm half-time | money, hustle, gaming |

These are simple synthesized beds. For a premium sound, use the user's own licensed music (YouTube Audio Library, Epidemic, Artlist…) in `public/audio/`. Regenerate the pack: `node SKILL_DIR/scripts/make_sfx.mjs public/sfx` · `node SKILL_DIR/scripts/make_music.mjs public/audio`.

## Auto sound design (on by default)
The engine adds: whoosh on every cut (alternating), hit on every caption key word, pops on list/step items, riser → ding/cash on counters, boom on stamps. Turn off with `audio: {sfx: false}`, per scene with `sfx: false`, add your own with `cues: [{at: 1.2, sfx: 'boom'}]`. Master level `sfxVolume`.

## Rules
- Every sound lands on the visual it belongs to. **3–5 sound moments per 15 s**, max; one big impact per section.
- Voice at about **−15 LUFS**; music **≈ 16 dB under the voice** (`musicVolume` 0.10–0.16 with a voice, 0.4–0.6 without). Music fades in 0.3 s and out over the last 0.6 s automatically.
- Whoosh into a cut: start it ~0.1–0.2 s before the cut so its loudest part lands on the cut. Riser: its end lands on the drop.
- Downloaded music (YouTube, Instagram) is usually copyrighted: tell the user it may be muted or claimed, and always give a no-music version too. Platforms' own music pickers are the safe way.
