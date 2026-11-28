import type {FontName} from './fonts';
import type {IconName} from '../components/Icons';

// ───────────────────────── THEME (the look) ─────────────────────────
export type Theme = {
	name: string;
	mode: 'dark' | 'light';
	bg: string; // main background
	bg2: string; // second background tone (vignette / haze edge)
	surface: string; // cards, tiles
	text: string; // main text
	muted: string; // small labels
	accent: string; // THE brand colour (keywords, rims, highlights)
	accent2?: string; // optional second colour (money numbers, badges). Use rarely
	success: string;
	danger: string;
	fontDisplay: FontName; // big kinetic words
	displayItalic: boolean;
	displayUppercase: boolean;
	fontBody: FontName; // small labels, UI text
	glow: number; // 0 = flat, 1 = strong neon glow on accent text
	texture: 'dots' | 'grid' | 'noise' | 'lines' | 'none';
	radius: number; // card corner radius (px at 1080 short side)
	motion: 'snappy' | 'smooth' | 'bouncy';
	captionStyle: 'twoLine' | 'box' | 'plain'; // twoLine = white lead + big accent key
};

// ───────────────────────── VIDEO (the content) ─────────────────────────
export type Format = 'vertical' | 'landscape' | 'square'; // 1080x1920 · 1920x1080 · 1080x1080

// two-line caption: small LEAD on top, big accent KEY below
export type Cap = {lead?: string; key: string; at?: number}; // at = seconds into the scene when KEY lands (default 0.15)

export type Label = {text: string; x: number; y: number; at?: number; size?: number}; // x/y = 0..1 of the image box
export type Mark = {x: number; y: number; w: number; h: number; from: number; to: number}; // highlight box, source px + scene seconds
export type Crop = {t: number; x: number; y: number; w: number}; // screen camera keyframe (source px, scene seconds)

export type SfxName = 'whoosh' | 'whoosh2' | 'hit' | 'pop' | 'click' | 'tick' | 'ding' | 'riser' | 'boom' | 'cash' | 'glitch';
export type Cue = {at: number; sfx: SfxName; volume?: number}; // at = seconds into the scene

type Base = {
	dur: number; // seconds
	caption?: Cap;
	enter?: 'blurzoom' | 'slide' | 'none'; // scene entrance (default blurzoom)
	sfx?: false | SfxName; // sound at scene start (default: whoosh, alternating)
	cues?: Cue[]; // extra timed sounds
	bg?: 'default' | 'accent' | 'plain';
};

export type Visual =
	| {type: 'title'; lead?: string; key: string; sub?: string}
	| {type: 'counter'; from?: number; to: number; prefix?: string; suffix?: string; decimals?: number; label?: string; countFor?: number}
	| {type: 'list'; title?: string; items: string[]; numbered?: boolean; every?: number}
	| {type: 'steps'; items: {label: string; icon?: IconName}[]; every?: number}
	| {type: 'icons'; items: {icon: IconName; label?: string; hot?: boolean}[]; every?: number}
	| {type: 'compare'; title?: string; before: {label: string; value?: string; image?: string}; after: {label: string; value?: string; image?: string}; swapAt?: number}
	| {type: 'bars'; title?: string; unit?: string; bars: {label: string; value: number; hot?: boolean}[]}
	| {type: 'image'; src: string; aspect?: number; fit?: 'card' | 'full'; zoom?: 'in' | 'out' | 'none'; labels?: Label[]}
	| {type: 'video'; src: string; start?: number; rate?: number; srcW?: number; srcH?: number; aspect?: number; crops?: Crop[]; marks?: Mark[]; fit?: 'card' | 'full'; muted?: boolean}
	| {type: 'quote'; text: string; author?: string}
	| {type: 'stamp'; text: string; strike?: string; at?: number}
	| {type: 'progress'; label: string; to?: number; doneLabel?: string}
	| {type: 'cta'; lead?: string; key: string; button?: string; handle?: string}
	// a graphic written for THIS video (src/custom/, registered in src/custom/index.ts)
	| {type: 'custom'; component: string; props?: Record<string, unknown>};

// talking-head footage (your face). 'talking' = full frame. 'split' = a Visual on top, your face in the bottom half (vertical)
type Footage = {src: string; start?: number; zoom?: number; faceX?: number; faceY?: number; srcW?: number; srcH?: number};
export type Scene =
	| (Base & Visual)
	| (Base & {type: 'talking'} & Footage)
	| (Base & {type: 'split'; top: Visual} & Footage);

export type VideoSpec = {
	title: string;
	format: Format;
	fps: 30 | 60 | 24 | 25;
	audio?: {
		voice?: string; // public/ path of your voiceover or talking-head audio (plays from 0 s)
		voiceVolume?: number;
		music?: string; // public/ path of a music bed (only with the user's OK + licence)
		musicVolume?: number; // ≈ 0.10–0.19 under a voice
		sfx?: boolean; // auto sound design (default true)
		sfxVolume?: number; // master SFX level (default 1)
	};
	subtitles?: {start: number; end: number; text: string}[]; // small spoken words (global seconds)
	scenes: Scene[];
	thumbnail?: {lead?: string; key: string; image?: string};
};
