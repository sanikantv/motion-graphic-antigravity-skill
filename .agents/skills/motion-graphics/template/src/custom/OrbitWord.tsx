// EXAMPLE custom graphic: a key word in the centre with icons orbiting it in 3D.
// Copy this file as a starting point; every custom graphic follows the same rules:
//   1. size from useStage() (never hard-code the frame size)   2. time from useScene() (seconds = t)
//   3. colours/fonts from S (the user's theme)                    4. one clear idea per graphic
import React from 'react';
import {interpolate, spring} from 'remotion';
import {clamp, Icon, type IconName, Letters, S, glass, useScene, useStage} from '../kit';

export const OrbitWord: React.FC<{word: string; icons?: IconName[]}> = ({word, icons = ['sparkle', 'bolt', 'heart', 'star', 'fire', 'growth']}) => {
	const {w, h} = useStage();
	const {frame, fps, t} = useScene();
	const r = Math.min(w, h) * 0.36;
	const grow = spring({frame, fps, config: S.spring});
	return (
		<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
			{icons.map((ic, i) => {
				const a = (i / icons.length) * Math.PI * 2 + t * 0.9;
				const z = Math.sin(a); // -1 back … 1 front
				const tile = 150 * (0.75 + 0.25 * (z + 1) / 2);
				const appear = interpolate(t, [0.1 + i * 0.07, 0.4 + i * 0.07], [0, 1], clamp);
				return (
					<div
						key={i}
						style={{
							position: 'absolute', ...glass(tile), translate: `${Math.cos(a) * r * grow}px ${z * r * 0.32}px`,
							zIndex: z > 0 ? 2 : 0, opacity: appear * (0.45 + 0.55 * (z + 1) / 2), filter: `blur(${z < 0 ? 2 : 0}px)`,
						}}
					>
						<Icon name={ic} size={tile * 0.48} color={S.T.accent} glow={S.accentGlow} />
					</div>
				);
			})}
			<div style={{zIndex: 1}}>
				<Letters text={word} at={0.2 * fps} size={Math.min(200, w / (word.length * 0.75))} fill={S.accentGrad} glow={S.accentGlow} stagger={1.1} />
			</div>
		</div>
	);
};
