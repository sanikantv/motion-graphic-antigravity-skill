// Curated Google Fonts. Only the fonts the theme names are loaded (fast renders).
// To add a font: import its loadFont from '@remotion/google-fonts/<Name>' and add a row below.
import {loadFont as anton} from '@remotion/google-fonts/Anton';
import {loadFont as archivoBlack} from '@remotion/google-fonts/ArchivoBlack';
import {loadFont as bebas} from '@remotion/google-fonts/BebasNeue';
import {loadFont as bricolage} from '@remotion/google-fonts/BricolageGrotesque';
import {loadFont as dmSerif} from '@remotion/google-fonts/DMSerifDisplay';
import {loadFont as inter} from '@remotion/google-fonts/Inter';
import {loadFont as kanit} from '@remotion/google-fonts/Kanit';
import {loadFont as montserrat} from '@remotion/google-fonts/Montserrat';
import {loadFont as oswald} from '@remotion/google-fonts/Oswald';
import {loadFont as outfit} from '@remotion/google-fonts/Outfit';
import {loadFont as playfair} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as poppins} from '@remotion/google-fonts/Poppins';
import {loadFont as sora} from '@remotion/google-fonts/Sora';
import {loadFont as spaceGrotesk} from '@remotion/google-fonts/SpaceGrotesk';
import {loadFont as syne} from '@remotion/google-fonts/Syne';
import {loadFont as unbounded} from '@remotion/google-fonts/Unbounded';

type Loader = (style?: string, opts?: {weights?: string[]; subsets?: string[]}) => {fontFamily: string};
type Row = {load: Loader; weights: string[]; italic: boolean; vibe: string};

// weights = what we load; italic = the font has a real italic
export const FONTS = {
	Kanit: {load: kanit as Loader, weights: ['600', '700', '800', '900'], italic: true, vibe: 'sporty, heavy, great in italic caps'},
	Poppins: {load: poppins as Loader, weights: ['500', '600', '700', '800', '900'], italic: true, vibe: 'friendly geometric, YouTube/tech'},
	Inter: {load: inter as Loader, weights: ['500', '600', '700', '800', '900'], italic: true, vibe: 'neutral UI body text'},
	Montserrat: {load: montserrat as Loader, weights: ['600', '700', '800', '900'], italic: true, vibe: 'bold geometric, ads, fitness'},
	SpaceGrotesk: {load: spaceGrotesk as Loader, weights: ['500', '600', '700'], italic: false, vibe: 'techy, startup, crypto'},
	Sora: {load: sora as Loader, weights: ['500', '600', '700', '800'], italic: false, vibe: 'clean modern SaaS'},
	Outfit: {load: outfit as Loader, weights: ['500', '600', '700', '800', '900'], italic: false, vibe: 'soft modern, apps'},
	Unbounded: {load: unbounded as Loader, weights: ['600', '700', '800', '900'], italic: false, vibe: 'wide, loud, gen-z'},
	Syne: {load: syne as Loader, weights: ['600', '700', '800'], italic: false, vibe: 'artsy, agency, fashion'},
	BricolageGrotesque: {load: bricolage as Loader, weights: ['600', '700', '800'], italic: false, vibe: 'quirky editorial'},
	Anton: {load: anton as Loader, weights: ['400'], italic: false, vibe: 'tall condensed impact, sports/news'},
	BebasNeue: {load: bebas as Loader, weights: ['400'], italic: false, vibe: 'condensed caps, cinematic titles'},
	Oswald: {load: oswald as Loader, weights: ['500', '600', '700'], italic: false, vibe: 'condensed, documentary'},
	ArchivoBlack: {load: archivoBlack as Loader, weights: ['400'], italic: false, vibe: 'chunky poster'},
	PlayfairDisplay: {load: playfair as Loader, weights: ['600', '700', '800', '900'], italic: true, vibe: 'elegant serif, luxury, stories'},
	DMSerifDisplay: {load: dmSerif as Loader, weights: ['400'], italic: true, vibe: 'editorial serif headlines'},
} satisfies Record<string, Row>;

export type FontName = keyof typeof FONTS;

const cache: Partial<Record<string, string>> = {};
export const getFontFamily = (name: FontName, italic: boolean): string => {
	const key = `${name}-${italic}`;
	if (!cache[key]) {
		const f: Row = FONTS[name];
		const style = italic && f.italic ? 'italic' : 'normal';
		cache[key] = f.load(style, {weights: f.weights, subsets: ['latin']}).fontFamily;
	}
	return cache[key] as string;
};

// highest weight we load for a font (e.g. 900 for Kanit, 400 for Anton)
export const maxWeight = (name: FontName): number => Math.max(...FONTS[name].weights.map(Number));
