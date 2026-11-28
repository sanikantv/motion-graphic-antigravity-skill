// Ready-made looks. The USER chooses one in the start flow (see resources/themes-preview.png), or their own colours,
// or colours taken from their reference image. Never assume a default look.
import type {Theme} from './engine/types';

const base = {success: '#1FA855', danger: '#FF3B30'};

export const PRESETS = {
	// orange glow on ink, heavy italic two-line captions (Instagram reel look)
	ember: {
		...base, name: 'ember', mode: 'dark', bg: '#0D0E11', bg2: '#000000', surface: '#16171B', text: '#FFFFFF', muted: '#9AA0AA',
		accent: '#FF8A1F', fontDisplay: 'Kanit', displayItalic: true, displayUppercase: true, fontBody: 'Inter',
		glow: 1, texture: 'dots', radius: 28, motion: 'snappy', captionStyle: 'twoLine',
	},
	// electric blue on navy, yellow money numbers (YouTube / tech explainer look)
	royal: {
		...base, name: 'royal', mode: 'dark', bg: '#0A102C', bg2: '#050818', surface: '#121A3D', text: '#FFFFFF', muted: '#9DA8D6',
		accent: '#1D5BFF', accent2: '#FFD233', fontDisplay: 'Poppins', displayItalic: false, displayUppercase: true, fontBody: 'Poppins',
		glow: 0.7, texture: 'grid', radius: 24, motion: 'smooth', captionStyle: 'twoLine',
	},
	// mint on deep green, techy grotesk (SaaS / AI tools / crypto)
	mint: {
		...base, name: 'mint', mode: 'dark', bg: '#07130F', bg2: '#020806', surface: '#0F2019', text: '#F2FFF9', muted: '#8FB5A6',
		accent: '#2EE6A6', fontDisplay: 'SpaceGrotesk', displayItalic: false, displayUppercase: false, fontBody: 'Inter',
		glow: 0.5, texture: 'grid', radius: 20, motion: 'snappy', captionStyle: 'box',
	},
	// warm paper, serif headlines, flat colour (stories, history, business, luxury)
	editorial: {
		...base, name: 'editorial', mode: 'light', bg: '#F4EFE6', bg2: '#E4DACA', surface: '#FFFFFF', text: '#141414', muted: '#6B655C',
		accent: '#E4572E', fontDisplay: 'DMSerifDisplay', displayItalic: false, displayUppercase: false, fontBody: 'Inter',
		glow: 0, texture: 'noise', radius: 18, motion: 'smooth', captionStyle: 'plain',
	},
	// purple + cyan neon, wide loud type (gaming, music, gen-z)
	neon: {
		...base, name: 'neon', mode: 'dark', bg: '#0B0614', bg2: '#000000', surface: '#160D26', text: '#FFFFFF', muted: '#A99BC9',
		accent: '#B14BFF', accent2: '#2EF2FF', fontDisplay: 'Unbounded', displayItalic: false, displayUppercase: true, fontBody: 'Outfit',
		glow: 1, texture: 'lines', radius: 30, motion: 'bouncy', captionStyle: 'twoLine',
	},
	// yellow + black, tall condensed caps (news, facts, sports, finance)
	headline: {
		...base, name: 'headline', mode: 'dark', bg: '#111111', bg2: '#000000', surface: '#1C1C1C', text: '#FFFFFF', muted: '#A0A0A0',
		accent: '#FFD400', fontDisplay: 'Anton', displayItalic: false, displayUppercase: true, fontBody: 'Inter',
		glow: 0.25, texture: 'none', radius: 10, motion: 'snappy', captionStyle: 'box',
	},
	// hot pink on near-black (beauty, fashion, lifestyle, creators)
	rose: {
		...base, name: 'rose', mode: 'dark', bg: '#14070D', bg2: '#000000', surface: '#24101A', text: '#FFFFFF', muted: '#C49AAE',
		accent: '#FF4D8D', fontDisplay: 'Montserrat', displayItalic: true, displayUppercase: true, fontBody: 'Inter',
		glow: 0.8, texture: 'dots', radius: 30, motion: 'bouncy', captionStyle: 'twoLine',
	},
	// sky cyan on deep ocean (education, science, travel, health)
	ocean: {
		...base, name: 'ocean', mode: 'dark', bg: '#04121C', bg2: '#01070C', surface: '#0B2230', text: '#FFFFFF', muted: '#8DB3C7',
		accent: '#00C2FF', fontDisplay: 'Sora', displayItalic: false, displayUppercase: true, fontBody: 'Inter',
		glow: 0.7, texture: 'grid', radius: 26, motion: 'smooth', captionStyle: 'twoLine',
	},
	// acid lime on black (fitness, gaming, energy drinks, bold tech)
	lime: {
		...base, name: 'lime', mode: 'dark', bg: '#0A0C08', bg2: '#000000', surface: '#161A10', text: '#FFFFFF', muted: '#A3AD92',
		accent: '#C6FF3D', fontDisplay: 'ArchivoBlack', displayItalic: false, displayUppercase: true, fontBody: 'Inter',
		glow: 0.6, texture: 'lines', radius: 16, motion: 'snappy', captionStyle: 'box',
	},
	// pure black and white, one red accent (minimal, luxury, film)
	mono: {
		...base, name: 'mono', mode: 'dark', bg: '#0A0A0A', bg2: '#000000', surface: '#171717', text: '#FFFFFF', muted: '#9A9A9A',
		accent: '#FF2D2D', fontDisplay: 'BebasNeue', displayItalic: false, displayUppercase: true, fontBody: 'Inter',
		glow: 0.15, texture: 'none', radius: 8, motion: 'smooth', captionStyle: 'plain',
	},
	// clean white + blue (SaaS, finance, corporate, tutorials)
	clean: {
		...base, name: 'clean', mode: 'light', bg: '#F7F8FB', bg2: '#E3E8F2', surface: '#FFFFFF', text: '#0F172A', muted: '#64748B',
		accent: '#2563EB', fontDisplay: 'Inter', displayItalic: false, displayUppercase: false, fontBody: 'Inter',
		glow: 0, texture: 'grid', radius: 22, motion: 'smooth', captionStyle: 'plain',
	},
	// candy pink + purple on soft white (kids, food, fun brands)
	candy: {
		...base, name: 'candy', mode: 'light', bg: '#FFF4F8', bg2: '#FBD9E6', surface: '#FFFFFF', text: '#2B1035', muted: '#8A6B8F',
		accent: '#FF3D7F', accent2: '#7C3AED', fontDisplay: 'Outfit', displayItalic: false, displayUppercase: false, fontBody: 'Outfit',
		glow: 0, texture: 'dots', radius: 32, motion: 'bouncy', captionStyle: 'box',
	},
} satisfies Record<string, Theme>;

export type PresetName = keyof typeof PRESETS;
