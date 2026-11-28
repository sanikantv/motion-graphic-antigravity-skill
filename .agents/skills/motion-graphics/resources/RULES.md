# Rules and hard-won lessons

## Hard rules
1. **Truth.** Numbers, results and claims come from the user (what they say on camera or tell you). Never invent them. Never fake proof (revenue dashboards, analytics, reviews, chats) with AI images or mock UI.
2. **The user owns the look.** Ask before choosing colours/fonts. Keep their brand the same across videos.
3. **Privacy.** Before footage goes into `public/`: pixelate emails, full names they didn't choose to show, URLs, account/user IDs, phone numbers, addresses, notifications, other people's faces. Check frames of the final render.
4. **Copyright.** No other brands' logos or characters (text names are fine). Music/clips from the internet are usually copyrighted: tell the user, keep a no-music version. References are for studying style, not for copying.
5. **Human decisions stay human.** The user approves the idea, the script wording, the look and the final cut. Their face and voice are real (no AI avatars or AI voice unless they ask).
6. **Never overwrite** source files. Outputs get new names (`-v2`, `-final`).
7. **Look before you report.** Stills after every change, contact sheet after every render. Long renders run in the background; don't poll in a loop.
8. **Secrets.** Never print, log or commit API keys. `.env` stays out of git.
9. **Ask before** downloading things, deleting files, spending money (paid APIs beyond a few cents), or posting anything.

## Lessons (problem → fix)
| Problem | Fix |
|---|---|
| Image renders blank in a still | use Remotion's `<Img>`, not `<img>` |
| Footage inside a panel shows a thin strip | give `<OffthreadVideo>` explicit width/height + position; don't rely on `objectFit` inside panels |
| `<Freeze>` shows frame 0 in a still | the composition needs a duration longer than the frozen frame (Remotion clamps) |
| Parallel `remotion still` runs crash | `npx remotion bundle --out-dir build` once, then `remotion still build …` in parallel |
| Render takes 30+ min / looks grey | the clip is HDR (HLG/PQ): `tight_cut.mjs` converts to SDR; film with HDR off |
| Sound-only change needs a full re-render | render audio (`--codec=wav`) and mux with `-c:v copy` |
| Text overflows at large sizes | heavy fonts need ~0.7 em per character; use `fit()` |
| Font lacks ₹ or another symbol | the body font is the fallback; or pick a font that has it |
| White text unreadable on a bright screenshot | dark scrim behind the text, or record dashboards in dark mode |
| Whisper loops a word / drops a chunk | 10–12 s windows, force `--language`, other provider (`OPENROUTER_STT_PROVIDER=Groq`) |
| Captions a bit early/late | word times can be ~0.3 s off near repeats: re-transcribe short windows around seams |
| Cut edge sounds clipped | the edge was on the consonant: put it inside the silence, 30–200 ms before the word |
| Silence detection fails in a noisy room | threshold relative to the noise floor (tight_cut does this) |
| Some downloaded SFX play silent | multichannel files with sound on one channel: `ffmpeg -af "pan=stereo|c0=c2|c1=c2"` |
| Pasted chat images can't be used | ask the user to save them into `motion-studio/inputs/` |
| Blur box misses on a moving/zooming screen recording | bigger boxes, keyframed per section, or use a static clean recording |
