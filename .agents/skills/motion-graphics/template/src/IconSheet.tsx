// Icon previews + transparent glowing PNG export.
//   npx remotion still IconSheet out/icons.png                                  (contact sheet with names)
//   npx remotion still GlowIcon out/rocket.png --props='{"name":"bolt","color":"#FF8A1F"}' --image-format=png
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Icon, ICON_NAMES, type IconName} from './components/Icons';
import {rgba} from './engine/color';
import {glass, hotTile, S} from './engine/style';

export const ICON_COLS = 8;
export const IconSheet: React.FC = () => (
	<AbsoluteFill style={{background: S.T.bg, padding: 40, display: 'grid', gridTemplateColumns: `repeat(${ICON_COLS}, 200px)`, gap: 24, alignContent: 'start'}}>
		{ICON_NAMES.map((n, i) => (
			<div key={n} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
				<div style={i % 7 === 3 ? hotTile(180) : glass(180)}>
					<Icon name={n} size={92} color={i % 7 === 3 ? '#fff' : S.T.accent} glow={i % 7 === 3 ? undefined : S.accentGlow} />
				</div>
				<div style={{fontFamily: S.body, fontWeight: 700, fontSize: 24, color: S.T.muted}}>{n}</div>
			</div>
		))}
	</AbsoluteFill>
);

// one icon on a transparent background with a neon glow (512x512)
export const GlowIcon: React.FC<{name: IconName; color: string; glow: boolean}> = ({name, color, glow}) => (
	<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
		<Icon name={name} size={330} color={color} glow={glow ? `drop-shadow(0 0 18px ${rgba(color, 0.95)}) drop-shadow(0 0 48px ${rgba(color, 0.6)})` : undefined} />
	</AbsoluteFill>
);
