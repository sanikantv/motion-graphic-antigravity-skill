# Motion Graphics Studio

This folder is a motion-graphics video studio. The skill lives in `.agents/skills/motion-graphics/` (read its `SKILL.md`).

- When the user types **start** (or "new video", "make a reel", "make a video", "motion graphics"), load the `motion-graphics` skill and follow `.agents/skills/motion-graphics/resources/START.md`: check the setup first, then ask the brief, then let the user choose the look.
- When the user types **continue**, read `motion-studio/videos/` and `motion-studio/src/video.ts` and say where the last video stopped.
- When the user types **install**, run `node install.mjs --help` and offer to install the skill globally so it works in every project.
- Videos are built in `motion-studio/` (created on first start). Users put their files in `motion-studio/inputs/`.
- Talk in the user's language, keep messages short, ask at most 3 questions at a time.
