// Derived design tokens: everything visual reads from here, so changing src/theme.ts restyles the whole video.
import type React from 'react';
import {THEME} from '../theme';
import {darken, lighten, rgba} from './color';
import {getFontFamily, maxWeight} from './fonts';

const T = THEME;
const dark = T.mode === 'dark';

export const S = {
	T,
	// body font as fallback so symbols like ₹ € or ✓ still render
	display: `${getFontFamily(T.fontDisplay, T.displayItalic)}, ${getFontFamily(T.fontBody, false)}, sans-serif`,
	body: `${getFontFamily(T.fontBody, false)}, sans-serif`,
	displayWeight: maxWeight(T.fontDisplay),
	italic: T.displayItalic ? ('italic' as const) : ('normal' as const),
	upper: (s: string) => (T.displayUppercase ? s.toUpperCase() : s),

	// accent text gradient (light top → accent → deep bottom) and the lead-line gradient
	accentGrad: `linear-gradient(180deg, ${lighten(T.accent, 0.6)} 0%, ${lighten(T.accent, 0.22)} 42%, ${T.accent} 78%, ${darken(T.accent, 0.18)} 100%)`,
	accentFill: `linear-gradient(150deg, ${lighten(T.accent, 0.25)}, ${T.accent} 60%, ${darken(T.accent, 0.2)})`,
	textGrad: dark ? 'linear-gradient(180deg,#FFFFFF 0%,#FFFFFF 55%,#D6D6D6 100%)' : `linear-gradient(180deg, ${T.text}, ${T.text})`,
	accentGlow:
		T.glow > 0
			? `drop-shadow(0 0 ${14 * T.glow}px ${rgba(T.accent, 0.9 * T.glow)}) drop-shadow(0 0 ${40 * T.glow}px ${rgba(T.accent, 0.5 * T.glow)}) drop-shadow(0 6px 2px rgba(0,0,0,${dark ? 0.45 : 0.12}))`
			: 'none',
	boxGlow: (strength = 1) => (T.glow > 0 ? `0 0 ${44 * strength}px ${rgba(T.accent, 0.55 * T.glow * strength)}` : `0 12px 30px rgba(0,0,0,${dark ? 0.5 : 0.12})`),
	shadow: dark ? '0 40px 80px rgba(0,0,0,.6)' : '0 24px 50px rgba(40,30,10,.16)',
	leadShadow: dark ? 'drop-shadow(0 4px 14px rgba(0,0,0,.65))' : 'none',

	spring: {snappy: {damping: 15, stiffness: 120}, smooth: {damping: 200, stiffness: 100}, bouncy: {damping: 10, stiffness: 170}}[T.motion],
	pop: {damping: 11, stiffness: 160},
};

// glass tile / card surface used by every graphic
export const glass = (w: number, h = w, radius = Math.min(w, h) * 0.24): React.CSSProperties => ({
	width: w,
	height: h,
	borderRadius: radius,
	background: dark ? `linear-gradient(150deg, ${lighten(T.surface, 0.14)} 0%, ${T.surface} 55%, ${darken(T.surface, 0.25)} 100%)` : T.surface,
	boxShadow: dark
		? `inset 0 1.5px 0 rgba(255,255,255,.18), 0 0 0 1.5px rgba(255,255,255,.10), ${S.shadow}`
		: `0 0 0 1.5px rgba(0,0,0,.06), ${S.shadow}`,
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	flexDirection: 'column',
});

// the accent-filled version (money, "featured", the winner)
export const hotTile = (w: number, h = w, radius = Math.min(w, h) * 0.24): React.CSSProperties => ({
	...glass(w, h, radius),
	background: S.accentFill,
	boxShadow: `${S.boxGlow()}, inset 0 2px 0 rgba(255,255,255,.4)`,
});

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// auto-fit: font size so `text` fits in `width` (em = average glyph width; 0.7 is safe for heavy display fonts)
export const fit = (text: string, max: number, width: number, em = 0.7) => Math.min(max, width / (Math.max(1, longestLine(text)) * em));
const longestLine = (t: string) => Math.max(...t.split('\n').map((l) => l.length));
