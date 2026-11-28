// tiny colour helpers so one accent hex gives a full gradient + glow system
const toRgb = (hex: string): [number, number, number] => {
	let h = hex.replace('#', '');
	if (h.length === 3) h = h.split('').map((c) => c + c).join('');
	const n = parseInt(h.slice(0, 6), 16);
	return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toHex = (r: number, g: number, b: number) => '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');

export const rgba = (hex: string, a: number) => {
	const [r, g, b] = toRgb(hex);
	return `rgba(${r},${g},${b},${a})`;
};
export const mix = (a: string, b: string, t: number) => {
	const x = toRgb(a);
	const y = toRgb(b);
	return toHex(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t);
};
export const lighten = (hex: string, t: number) => mix(hex, '#ffffff', t);
export const darken = (hex: string, t: number) => mix(hex, '#000000', t);
export const luminance = (hex: string) => {
	const [r, g, b] = toRgb(hex).map((v) => {
		const c = v / 255;
		return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
// readable text on top of a colour
export const onColor = (hex: string) => (luminance(hex) > 0.45 ? '#111111' : '#ffffff');
