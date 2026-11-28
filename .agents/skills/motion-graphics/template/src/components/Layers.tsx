// Backgrounds, entrances, footage layers.
import React from 'react';
import {AbsoluteFill, Easing, interpolate, OffthreadVideo, spring, staticFile} from 'remotion';
import {rgba} from '../engine/color';
import {useScene} from '../engine/context';
import {DIMS} from '../engine/format';
import {clamp, S} from '../engine/style';

const T = S.T;

// themed backdrop: base colour + texture + soft accent haze + vignette
export const Backdrop: React.FC<{variant?: 'default' | 'accent' | 'plain'}> = ({variant = 'default'}) => {
	const dark = T.mode === 'dark';
	const ink = dark ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.07)';
	const tex: React.CSSProperties =
		T.texture === 'dots'
			? {backgroundImage: `radial-gradient(${ink} 1.6px, transparent 1.8px)`, backgroundSize: '30px 30px'}
			: T.texture === 'grid'
				? {backgroundImage: `linear-gradient(${ink} 1.5px, transparent 1.5px), linear-gradient(90deg, ${ink} 1.5px, transparent 1.5px)`, backgroundSize: '64px 64px'}
				: T.texture === 'lines'
					? {backgroundImage: `repeating-linear-gradient(0deg, ${ink} 0 1.5px, transparent 1.5px 9px)`}
					: T.texture === 'noise'
						? {backgroundImage: `radial-gradient(${dark ? 'rgba(255,255,255,.05)' : 'rgba(60,40,10,.08)'} 1px, transparent 1.2px)`, backgroundSize: '7px 7px'}
						: {};
	if (variant === 'accent') {
		return (
			<AbsoluteFill style={{background: S.accentFill}}>
				<AbsoluteFill style={{...tex, opacity: 0.6}} />
				<AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 70% at 50% 50%, transparent 40%, rgba(0,0,0,.35) 100%)'}} />
			</AbsoluteFill>
		);
	}
	return (
		<AbsoluteFill style={{background: T.bg}}>
			{variant === 'default' ? <AbsoluteFill style={tex} /> : null}
			<AbsoluteFill
				style={{
					background: `radial-gradient(ellipse 70% 40% at 50% 30%, ${rgba(T.accent, dark ? 0.12 : 0.08)}, transparent 70%), radial-gradient(ellipse 90% 60% at 50% 100%, ${rgba(T.bg2, dark ? 0.7 : 0.6)}, transparent 70%)`,
				}}
			/>
		</AbsoluteFill>
	);
};

// 3D fly-in for any card or graphic (spring: drop from below, tilt back, unblur)
export const Enter: React.FC<{children: React.ReactNode; delay?: number; style?: React.CSSProperties}> = ({children, delay = 0, style}) => {
	const {frame, fps} = useScene();
	const k = spring({frame: frame - delay, fps, config: S.spring});
	const o = interpolate(frame - delay, [0, 4], [0, 1], clamp);
	return (
		<div style={{perspective: 1400, ...style}}>
			<div
				style={{
					opacity: o,
					transform: `translateY(${(1 - k) * 120}px) rotateX(${(1 - k) * 35}deg) rotateZ(${(1 - k) * -14}deg) scale(${0.65 + 0.35 * k})`,
					filter: `blur(${(1 - Math.min(1, k)) * 12}px)`,
				}}
			>
				{children}
			</div>
		</div>
	);
};

// pop-in value for small elements (tiles, ticks, pills) at `at` seconds
export const usePop = (at: number) => {
	const {frame, fps} = useScene();
	return spring({frame: frame - at * fps, fps, config: S.pop});
};

// scene entrance for the whole frame
export const SceneShell: React.FC<{children: React.ReactNode; enter?: 'blurzoom' | 'slide' | 'none'}> = ({children, enter = 'blurzoom'}) => {
	const {frame} = useScene();
	const width = DIMS.w;
	const e = enter === 'none' ? 0 : interpolate(frame, [0, 8], [1, 0], {...clamp, easing: Easing.out(Easing.cubic)});
	const style: React.CSSProperties =
		enter === 'slide' ? {translate: `${e * width * 0.25}px 0px`, opacity: 1 - e} : enter === 'blurzoom' ? {scale: 1 + e * 0.18, filter: `blur(${e * 22}px)`} : {};
	return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
};

// full-frame talking head: slow push-in, zoom on the face, warm vignette
export const TalkingHead: React.FC<{src: string; start?: number; zoom?: number; faceX?: number; faceY?: number; srcW?: number; srcH?: number}> = ({src, start = 0, zoom = 1.18, faceX, faceY, srcW = 1080, srcH = 1920}) => {
	const {frame, fps, durFrames} = useScene();
	const ox = ((faceX ?? srcW / 2) / srcW) * 100;
	const oy = ((faceY ?? srcH * 0.44) / srcH) * 100;
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<AbsoluteFill style={{transformOrigin: `${ox}% ${oy}%`, scale: zoom * interpolate(frame, [0, durFrames], [1, 1.035], clamp)}}>
				<OffthreadVideo src={staticFile(src)} startFrom={Math.round(start * fps)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
			</AbsoluteFill>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 65% at 50% 48%, transparent 55%, rgba(10,6,0,.45) 100%)'}} />
		</AbsoluteFill>
	);
};

// face in the bottom half (vertical 'split' scenes): rounded sheet, accent rim + glow, ink fade at the top for the seam label
export const FacePanel: React.FC<{src: string; start?: number; top: number; faceY?: number; srcW?: number; srcH?: number}> = ({src, start = 0, top, faceY, srcW = 1080, srcH = 1920}) => {
	const {frame, fps} = useScene();
	const {w: width, h: height} = DIMS;
	const k = spring({frame, fps, config: {damping: 17, stiffness: 140}});
	const inset = 14;
	const radius = 64;
	const w = width - inset * 2;
	const h = height - top + 40;
	const vw = w * 1.12;
	const vh = vw * (srcH / srcW);
	const fy = faceY ?? srcH * 0.44;
	const vtop = h * 0.47 - fy * (vw / srcW);
	return (
		<div style={{position: 'absolute', left: inset, top, width: w, height: h, translate: `0px ${(1 - k) * 700}px`}}>
			<div style={{position: 'absolute', inset: 0, borderRadius: `${radius}px ${radius}px 0 0`, boxShadow: `0 0 0 1px ${rgba(T.accent, 0.4)}, ${S.boxGlow()}, 0 -20px 60px rgba(0,0,0,.5)`}} />
			<div style={{position: 'absolute', inset: 0, borderRadius: `${radius}px ${radius}px 0 0`, overflow: 'hidden', border: `5px solid ${T.accent}`, borderBottom: 'none', background: '#000'}}>
				{/* explicit size + position: never rely on objectFit for footage inside panels */}
				<div style={{position: 'absolute', left: (w - vw) / 2, top: vtop, width: vw, height: vh}}>
					<OffthreadVideo src={staticFile(src)} startFrom={Math.round(start * fps)} muted style={{width: vw, height: vh}} />
				</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 170, background: `linear-gradient(180deg, ${rgba(T.bg, 0.6)}, transparent)`}} />
				<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 85% 70% at 50% 45%, transparent 55%, rgba(10,6,0,.45) 100%)'}} />
			</div>
		</div>
	);
};

// small spoken words (subtitles). Global time in seconds.
export const Subtitles: React.FC<{items: {start: number; end: number; text: string}[]; y: number; t: number}> = ({items, y, t}) => {
	const cur = items.find((s) => t >= s.start && t < s.end);
	if (!cur) return null;
	const a = interpolate(t, [cur.start, cur.start + 0.1], [0, 1], clamp);
	return (
		<div
			style={{
				position: 'absolute', left: 60, right: 60, top: y, translate: '0px -50%', textAlign: 'center', opacity: a,
				fontFamily: S.body, fontWeight: 600, fontSize: 38, color: '#fff', textShadow: '0 2px 10px rgba(0,0,0,.9), 0 0 2px rgba(0,0,0,.9)',
			}}
		>
			{cur.text}
		</div>
	);
};
