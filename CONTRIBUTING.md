# Contributing

Thanks for helping make this skill better!

## Good first contributions
- **A new theme:** add it to `.agents/skills/motion-graphics/template/src/presets.ts`, then regenerate the gallery:
  `node .agents/skills/motion-graphics/scripts/theme_gallery.mjs motion-studio .agents/skills/motion-graphics/resources/themes-preview.png`
- **A custom graphic example** in `template/src/custom/` (register it in `custom/index.ts`).
- **A new stock scene** in `template/src/components/Graphics.tsx` + its type in `template/src/engine/types.ts`.
- **Translations** of `START_HERE.txt` and `resources/START.md` questions.

## Before you open a pull request
1. `cd motion-studio && npx tsc --noEmit` passes.
2. You rendered a storyboard (`npx remotion still Storyboard out/storyboard.png`) and looked at it in 9:16 **and** 16:9.
3. No brand logos, no copyrighted music or images, no API keys.
4. Keep the docs short: principles over long lists.

## Reporting a bug
Open an issue with: your OS, `node scripts/doctor.mjs --json` output (it never prints keys), what you typed, and what happened.
