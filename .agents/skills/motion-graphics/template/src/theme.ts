// ★ THE LOOK. The user picks it in the start flow — never assume one.
//   Option A: a preset (see resources/themes-preview.png): ember · royal · mint · editorial · neon · headline · rose · ocean · lime · mono · clean · candy
//   Option B: from their reference image → node <skill>/scripts/palette.mjs inputs/ref.png → copy bg / surface / accent below
//   Option C: their own brand colours (one accent hex is enough: gradients + glow are derived from it)
// Keep ONE accent colour. accent2 only for money numbers / badges.
import type {Theme} from './engine/types';
import {PRESETS} from './presets';

export const THEME: Theme = {
	...PRESETS.ocean, // ← replaced in the start flow with the user's choice
	// accent: '#00C2FF',
	// bg: '#04121C',
	// fontDisplay: 'Sora',
};
