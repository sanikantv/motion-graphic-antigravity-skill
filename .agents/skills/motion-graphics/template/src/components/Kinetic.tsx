// Kinetic type: the letter fly-in and the two-line caption (small LEAD + big accent KEY).
import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {onColor} from '../engine/color';
import {useScene} from '../engine/context';
import {DIMS} from '../engine/format';
import {clamp, fit, S} from '../engine/style';
import type {Cap} from '../engine/types';

// Each letter: big + blurred + rotated, snapping into place, staggered.
export const Letters: React.FC<{text: string; at: number; size: number; fill: string; glow?: string; stagger: number; weight?: number}> = ({text, at, size, fill, glow, stagger, weight}) => {
	const frame = useCurrentFrame();
	const lines = S.upper(text).split('\n');
	let n = 0;
	return (
		<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', filter: glow, lineHeight: 0.95}}>
			{lines.map((line, li) => (
				<div key={li} style={{display: 'flex', justifyContent: 'center', whiteSpace: 'pre'}}>
					{Array.from(line).map((ch, i) => {
						const a = at + n++ * stagger;
						const k = interpolate(frame, [a, a + 7], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.7))});
						const o = interpolate(frame, [a, a + 3], [0, 1], clamp);
						return (
							<span
								key={i}
								style={{
									display: 'inline-block',
									fontFamily: S.display,
									fontWeight: weight ?? S.displayWeight,
									fontStyle: S.italic,
									fontSize: size,
									letterSpacing: '-0.02em',
									color: 'transparent',
									backgroundImage: fill,
									WebkitBackgroundClip: 'text',
									backgroundClip: 'text',
									paddingRight: '0.04em',
									opacity: o,
									scale: 1 + (1 - k) * 0.9,
									translate: `${(1 - k) * 30}px ${(1 - k) * -26}px`,
									rotate: `${(1 - k) * -14}deg`,
									filter: `blur(${(1 - Math.min(1, k)) * 14}px)`,
								}}
							>
								{ch}
							</span>
						);
					})}
				</div>
			))}
		</div>
	);
};

// big two-line title block, used by title / cta scenes and by captions
// onFootage = sits over video, so the lead is always white with a shadow (even in light themes)
export const TwoLine: React.FC<{lead?: string; keyText: string; leadAt: number; keyAt: number; maxKey: number; maxLead: number; width: number; onFootage?: boolean}> = ({lead, keyText, leadAt, keyAt, maxKey, maxLead, width, onFootage}) => {
	const keySize = fit(keyText, maxKey, width, 0.72);
	const leadSize = fit(lead ?? '', maxLead, width, 0.64);
	return (
		<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
			{lead ? (
				<div style={{filter: onFootage ? 'drop-shadow(0 4px 14px rgba(0,0,0,.75))' : S.leadShadow, marginBottom: -keySize * 0.08}}>
					<Letters text={lead} at={leadAt} size={leadSize} fill={onFootage ? 'linear-gradient(180deg,#FFFFFF 0%,#FFFFFF 55%,#D6D6D6 100%)' : S.textGrad} stagger={0.5} />
				</div>
			) : null}
			<Letters text={keyText} at={keyAt} size={keySize} fill={S.accentGrad} glow={S.accentGlow} stagger={1.1} />
		</div>
	);
};

// Caption overlay for any scene. y = centre line in px. Exits with a blur in the last 4 frames.
export const Caption: React.FC<{cap: Cap; y: number; scale?: number; onFootage?: boolean}> = ({cap, y, scale = 1, onFootage}) => {
	const {frame, fps, durFrames} = useScene();
	const out = interpolate(frame, [durFrames - 4, durFrames], [0, 1], clamp);
	const keyAt = (cap.at ?? 0.15) * fps;
	const w = Math.min(DIMS.w, 1080) - 120;
	const style = S.T.captionStyle;

	let body: React.ReactNode;
	if (style === 'twoLine') {
		body = <TwoLine lead={cap.lead} keyText={cap.key} leadAt={0} keyAt={keyAt} maxKey={170 * scale} maxLead={66 * scale} width={w} onFootage={onFootage} />;
	} else {
		// 'box' = accent box behind the key word · 'plain' = clean text, no glow
		const k = interpolate(frame - keyAt, [0, 6], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.6))});
		const keySize = fit(cap.key, 120 * scale, w, 0.68);
		body = (
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
				{cap.lead ? (
					<div style={{fontFamily: S.body, fontWeight: 700, fontSize: fit(cap.lead, 52 * scale, w, 0.58), color: onFootage ? '#fff' : S.T.text, textShadow: S.T.mode === 'dark' || onFootage ? '0 3px 12px rgba(0,0,0,.8)' : 'none'}}>{cap.lead}</div>
				) : null}
				<div
					style={{
						fontFamily: S.display, fontWeight: S.displayWeight, fontStyle: S.italic, fontSize: keySize, lineHeight: 1.05, whiteSpace: 'pre',
						padding: style === 'box' ? '0.08em 0.3em 0.12em' : 0,
						background: style === 'box' ? S.T.accent : 'transparent',
						color: style === 'box' ? onColor(S.T.accent) : S.T.accent,
						borderRadius: style === 'box' ? 14 : 0,
						scale: 0.6 + 0.4 * k, rotate: style === 'box' ? `${(1 - k) * -6}deg` : '0deg', opacity: Math.min(1, k * 2),
						boxShadow: style === 'box' ? S.boxGlow(0.6) : 'none',
					}}
				>
					{S.upper(cap.key)}
				</div>
			</div>
		);
	}
	return (
		<div
			style={{
				position: 'absolute', left: 0, right: 0, top: y, translate: '0px -50%', display: 'flex', justifyContent: 'center', pointerEvents: 'none',
				opacity: 1 - out, filter: `blur(${out * 14}px)`, scale: 1 + out * 0.08,
			}}
		>
			{body}
		</div>
	);
};
