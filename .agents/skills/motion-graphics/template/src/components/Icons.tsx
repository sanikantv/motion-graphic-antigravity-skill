// Generic line icons (no brand logos, ever). Add more by adding a path below (viewBox 0 0 100 100).
import React from 'react';

const P = {
	check: <path d="M22 52 L42 72 L80 30" />,
	cross: <path d="M28 28 L72 72 M72 28 L28 72" />,
	star: <path d="M50 12 L61 38 L89 40 L67 58 L74 86 L50 71 L26 86 L33 58 L11 40 L39 38 Z" />,
	bolt: <path d="M56 8 L22 56 L48 56 L42 92 L78 42 L52 42 Z" />,
	heart: <path d="M50 84 C20 62 10 46 18 32 C26 18 44 20 50 34 C56 20 74 18 82 32 C90 46 80 62 50 84 Z" />,
	play: <path d="M34 22 L78 50 L34 78 Z" />,
	up: <path d="M50 82 L50 20 M26 44 L50 20 L74 44" />,
	down: <path d="M50 18 L50 80 M26 56 L50 80 L74 56" />,
	right: <path d="M18 50 L80 50 M56 26 L80 50 L56 74" />,
	clock: <><circle cx="50" cy="50" r="34" /><path d="M50 30 L50 50 L64 60" /></>,
	money: <><circle cx="50" cy="50" r="34" /><path d="M60 36 C56 31 44 31 41 37 C37 46 62 48 60 60 C58 68 44 69 39 63 M50 26 L50 74" /></>,
	user: <><circle cx="50" cy="36" r="16" /><path d="M20 84 C22 64 34 56 50 56 C66 56 78 64 80 84" /></>,
	users: <><circle cx="38" cy="38" r="13" /><circle cx="66" cy="42" r="11" /><path d="M14 82 C16 66 26 58 38 58 C50 58 60 66 62 82 M62 60 C74 60 84 66 86 80" /></>,
	chart: <path d="M18 82 L82 82 M28 70 L28 52 M44 70 L44 38 M60 70 L60 46 M76 70 L76 24" />,
	growth: <path d="M16 78 L40 54 L54 66 L84 30 M64 30 L84 30 L84 50" />,
	lock: <><rect x="24" y="44" width="52" height="40" rx="8" /><path d="M34 44 L34 32 C34 14 66 14 66 32 L66 44" /></>,
	unlock: <><rect x="24" y="44" width="52" height="40" rx="8" /><path d="M34 44 L34 32 C34 14 64 12 66 28" /></>,
	sparkle: <><path d="M58 8 C61 30 70 39 92 42 C70 45 61 54 58 76 C55 54 46 45 24 42 C46 39 55 30 58 8Z" /><path d="M26 52 C28 64 33 69 45 71 C33 73 28 78 26 90 C24 78 19 73 7 71 C19 69 24 64 26 52Z" /></>,
	phone: <><rect x="30" y="10" width="40" height="80" rx="9" /><path d="M44 78 L56 78" /></>,
	laptop: <><rect x="20" y="22" width="60" height="42" rx="5" /><path d="M10 76 L90 76" /></>,
	code: <path d="M36 30 L16 50 L36 70 M64 30 L84 50 L64 70 M56 22 L44 78" />,
	mail: <><rect x="14" y="26" width="72" height="50" rx="6" /><path d="M16 30 L50 56 L84 30" /></>,
	search: <><circle cx="44" cy="44" r="24" /><path d="M62 62 L84 84" /></>,
	fire: <path d="M50 90 C28 90 18 74 22 58 C26 44 38 40 38 24 C52 32 56 44 54 54 C60 50 62 42 62 36 C76 48 82 62 78 72 C74 84 64 90 50 90 Z" />,
	target: <><circle cx="50" cy="50" r="34" /><circle cx="50" cy="50" r="18" /><circle cx="50" cy="50" r="3" /></>,
	gear: <><circle cx="50" cy="50" r="13" /><path d="M50 12 L50 24 M50 76 L50 88 M12 50 L24 50 M76 50 L88 50 M23 23 L32 32 M68 68 L77 77 M77 23 L68 32 M32 68 L23 77" /><circle cx="50" cy="50" r="26" /></>,
	idea: <><path d="M38 70 C38 60 28 54 28 40 C28 26 38 16 50 16 C62 16 72 26 72 40 C72 54 62 60 62 70 Z" /><path d="M40 80 L60 80 M44 88 L56 88" /></>,
	globe: <><circle cx="50" cy="50" r="34" /><path d="M16 50 L84 50 M50 16 C36 32 36 68 50 84 C64 68 64 32 50 16" /></>,
	cart: <><path d="M12 20 L24 20 L34 64 L78 64 L86 34 L28 34" /><circle cx="38" cy="78" r="5" /><circle cx="72" cy="78" r="5" /></>,
	video: <><rect x="12" y="26" width="56" height="48" rx="8" /><path d="M68 44 L88 32 L88 68 L68 56" /></>,
	mic: <><rect x="38" y="12" width="24" height="44" rx="12" /><path d="M26 46 C26 62 36 70 50 70 C64 70 74 62 74 46 M50 70 L50 86" /></>,
	warning: <><path d="M50 14 L88 82 L12 82 Z" /><path d="M50 40 L50 60 M50 70 L50 72" /></>,
} as const;

export type IconName = keyof typeof P;
export const ICON_NAMES = Object.keys(P) as IconName[];

const FILLED: IconName[] = ['star', 'bolt', 'heart', 'play', 'fire'];

export const Icon: React.FC<{name: IconName; size: number; color: string; glow?: string}> = ({name, size, color, glow}) => {
	const filled = FILLED.includes(name);
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 100 100"
			fill={filled || name === 'sparkle' ? color : 'none'}
			stroke={color}
			strokeWidth={filled || name === 'sparkle' ? 0 : 8}
			strokeLinecap="round"
			strokeLinejoin="round"
			style={{filter: glow, overflow: 'visible'}}
		>
			{P[name]}
		</svg>
	);
};
