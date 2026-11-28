// The visual scene library. Every component draws inside the Stage (useStage) and reads its timing from useScene,
// so it works full-frame, in the top half of a 'split' scene, in 9:16, 16:9 and 1:1, and in the storyboard.
import React from 'react';
import {Easing, Img, interpolate, OffthreadVideo, staticFile} from 'remotion';
import {onColor, rgba} from '../engine/color';
import {useScene, useStage} from '../engine/context';
import {clamp, fit, glass, hotTile, S} from '../engine/style';
import {compareSwap, counterSpan, listFirst, progressEnd, stampAt, stepTime} from '../engine/timing';
import type {Visual} from '../engine/types';
import {CUSTOM} from '../custom';
import {Icon} from './Icons';
import {TwoLine} from './Kinetic';
import {Enter, usePop} from './Layers';

const T = S.T;
const useU = () => {
	const st = useStage();
	return Math.min(st.w / 1000, st.h / 900, 1.25);
};
const Center: React.FC<{children: React.ReactNode; gap?: number; dir?: 'row' | 'column'; style?: React.CSSProperties}> = ({children, gap = 30, dir = 'column', style}) => (
	<div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: dir, alignItems: 'center', justifyContent: 'center', gap, ...style}}>{children}</div>
);
const Body: React.FC<{children: React.ReactNode; size: number; color?: string; weight?: number; style?: React.CSSProperties}> = ({children, size, color = T.text, weight = 800, style}) => (
	<div style={{fontFamily: S.body, fontWeight: weight, fontSize: size, color, letterSpacing: '-.01em', lineHeight: 1.15, ...style}}>{children}</div>
);
const KeyText: React.FC<{children: React.ReactNode; size: number; color?: 'accent' | 'accent2' | 'text'}> = ({children, size, color = 'accent'}) => (
	<div
		style={{
			fontFamily: S.display, fontWeight: S.displayWeight, fontStyle: S.italic, fontSize: size, lineHeight: 0.95, paddingRight: '.05em', whiteSpace: 'pre',
			color: color === 'text' ? T.text : color === 'accent2' && T.accent2 ? T.accent2 : 'transparent',
			backgroundImage: color === 'accent' || (color === 'accent2' && !T.accent2) ? S.accentGrad : undefined,
			WebkitBackgroundClip: color === 'accent' || (color === 'accent2' && !T.accent2) ? 'text' : undefined,
			backgroundClip: color === 'accent' || (color === 'accent2' && !T.accent2) ? 'text' : undefined,
			filter: color === 'text' ? 'none' : S.accentGlow,
		}}
	>
		{children}
	</div>
);
// a small heading above a graphic
const Heading: React.FC<{text?: string; u: number}> = ({text, u}) => (text ? <KeyText size={fit(S.upper(text), 84 * u, 900 * u)}>{S.upper(text)}</KeyText> : null);

// ───────── title ─────────
const Title: React.FC<{v: Extract<Visual, {type: 'title'}>}> = ({v}) => {
	const st = useStage();
	const {frame, fps} = useScene();
	const u = useU();
	const subA = interpolate(frame, [0.6 * fps, 0.9 * fps], [0, 1], clamp);
	return (
		<Center gap={28 * u}>
			<TwoLine lead={v.lead} keyText={v.key} leadAt={0} keyAt={(v.lead ? 0.35 : 0.05) * fps} maxKey={190 * u} maxLead={74 * u} width={st.w - 40} />
			{v.sub ? <Body size={40 * u} color={T.muted} weight={600} style={{opacity: subA, translate: `0px ${(1 - subA) * 20}px`, textAlign: 'center', maxWidth: st.w * 0.85}}>{v.sub}</Body> : null}
		</Center>
	);
};

// ───────── counter ─────────
const fmt = (n: number, d = 0) => n.toLocaleString('en-US', {minimumFractionDigits: d, maximumFractionDigits: d});
const Counter: React.FC<{v: Extract<Visual, {type: 'counter'}>}> = ({v}) => {
	const st = useStage();
	const {t, dur} = useScene();
	const u = useU();
	const span = counterSpan(v, dur);
	const n = interpolate(t, [0.15, 0.15 + span], [v.from ?? 0, v.to], {...clamp, easing: Easing.out(Easing.cubic)});
	const done = usePop(0.15 + span);
	const text = `${v.prefix ?? ''}${fmt(n, v.decimals)}${v.suffix ?? ''}`;
	const finalText = `${v.prefix ?? ''}${fmt(v.to, v.decimals)}${v.suffix ?? ''}`;
	return (
		<Center gap={10 * u}>
			<Enter>
				<div style={{scale: 1 + done * 0.06 - 0.06 * Math.max(0, done - 1)}}>
					<KeyText size={fit(finalText, 280 * u, st.w - 60, 0.62)} color={T.accent2 ? 'accent2' : 'accent'}>{text}</KeyText>
				</div>
			</Enter>
			{v.label ? <Body size={fit(v.label, 56 * u, st.w - 100, 0.55)} weight={800} style={{opacity: Math.min(1, done * 1.5), textAlign: 'center'}}>{S.upper(v.label)}</Body> : null}
		</Center>
	);
};

// ───────── list ─────────
const List: React.FC<{v: Extract<Visual, {type: 'list'}>}> = ({v}) => {
	const st = useStage();
	const {dur} = useScene();
	const u = useU();
	const at = stepTime(v.items.length, dur, v.every, listFirst(v));
	const rowW = Math.min(st.w - 60, 920 * u);
	const rowH = Math.min(150 * u, (st.h - 220 * u) / Math.max(1, v.items.length) - 18);
	return (
		<Center gap={18 * u}>
			<Heading text={v.title} u={u} />
			{v.items.map((it, i) => (
				<ListRow key={i} i={i} text={it} at={at(i)} w={rowW} h={rowH} numbered={v.numbered ?? true} />
			))}
		</Center>
	);
};
const ListRow: React.FC<{i: number; text: string; at: number; w: number; h: number; numbered: boolean}> = ({i, text, at, w, h, numbered}) => {
	const k = usePop(at);
	return (
		<div style={{...glass(w, h, h * 0.32), flexDirection: 'row', justifyContent: 'flex-start', gap: h * 0.25, padding: `0 ${h * 0.28}px`, opacity: Math.min(1, k * 2), translate: `${(1 - k) * -120}px 0px`, scale: 0.85 + 0.15 * k}}>
			<div style={{...hotTile(h * 0.64, h * 0.64, h * 0.2), flexShrink: 0, boxShadow: S.boxGlow(0.4)}}>
				{numbered ? <Body size={h * 0.36} color={onColor(T.accent)} weight={900}>{i + 1}</Body> : <Icon name="check" size={h * 0.4} color={onColor(T.accent)} />}
			</div>
			<Body size={fit(text, h * 0.36, w - h * 1.3, 0.52)} weight={800}>{text}</Body>
		</div>
	);
};

// ───────── steps (A → B → C) ─────────
const Steps: React.FC<{v: Extract<Visual, {type: 'steps'}>}> = ({v}) => {
	const st = useStage();
	const {dur} = useScene();
	const u = useU();
	const n = v.items.length;
	const at = stepTime(n, dur, v.every, 0.15);
	const vertical = st.w < st.h * 0.9 && n > 3;
	const size = vertical ? Math.min(220 * u, (st.h - 80) / n - 60) : Math.min(300 * u, (st.w - 60 - (n - 1) * 90) / n);
	return (
		<Center dir={vertical ? 'column' : 'row'} gap={14 * u}>
			{v.items.map((it, i) => (
				<StepItem key={i} i={i} at={at(i)} last={i === n - 1} size={size} arrow={70 * u} vertical={vertical} label={it.label} icon={it.icon ?? 'sparkle'} />
			))}
		</Center>
	);
};
const StepItem: React.FC<{i: number; at: number; last: boolean; size: number; arrow: number; vertical: boolean; label: string; icon: Parameters<typeof Icon>[0]['name']}> = ({i, at, last, size, arrow, vertical, label, icon}) => {
	const k = usePop(at);
	const fg = last ? onColor(T.accent) : T.text;
	return (
		<>
			{i > 0 ? <Arrow k={k} size={arrow} down={vertical} /> : null}
			<div style={{...(last ? hotTile(size) : glass(size)), scale: k, rotate: `${(1 - k) * (i % 2 ? 20 : -20)}deg`, opacity: Math.min(1, k * 2), gap: size * 0.06}}>
				<Icon name={icon} size={size * 0.42} color={last ? fg : T.accent} glow={last ? undefined : S.accentGlow} />
				<Body size={fit(label, size * 0.13, size * 0.85, 0.55)} color={fg}>{label}</Body>
			</div>
		</>
	);
};
const Arrow: React.FC<{k: number; size: number; down?: boolean}> = ({k, size, down}) => (
	<div style={{opacity: Math.min(1, k * 2), rotate: down ? '90deg' : '0deg', width: size, display: 'flex', justifyContent: 'center'}}>
		<svg width={size} height={size * 0.5} viewBox="0 0 130 60">
			<path d={`M5 30 L${5 + 105 * Math.min(1, k)} 30`} stroke={T.accent} strokeWidth={9} strokeLinecap="round" style={{filter: S.accentGlow}} />
			<path d="M96 10 L120 30 L96 50" fill="none" stroke={T.accent} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={k} />
		</svg>
	</div>
);

// ───────── icon grid ─────────
const Icons: React.FC<{v: Extract<Visual, {type: 'icons'}>}> = ({v}) => {
	const st = useStage();
	const {dur} = useScene();
	const n = v.items.length;
	const cols = Math.min(n, st.w > st.h ? 6 : n <= 4 ? 2 : n <= 9 ? 3 : 4);
	const rows = Math.ceil(n / cols);
	const size = Math.min((st.w - 80 - (cols - 1) * 26) / cols, (st.h - 80 - (rows - 1) * 26) / rows, 300);
	const at = stepTime(n, dur, v.every ?? 0.07, 0.15);
	return (
		<Center>
			<div style={{display: 'grid', gridTemplateColumns: `repeat(${cols}, ${size}px)`, gap: 26}}>
				{v.items.map((it, i) => (
					<IconTile key={i} i={i} at={at(i)} size={size} {...it} />
				))}
			</div>
		</Center>
	);
};
const IconTile: React.FC<{i: number; at: number; size: number; icon: Parameters<typeof Icon>[0]['name']; label?: string; hot?: boolean}> = ({i, at, size, icon, label, hot}) => {
	const k = usePop(at);
	const fg = hot ? onColor(T.accent) : T.text;
	return (
		<div style={{...(hot ? hotTile(size) : glass(size)), scale: k, rotate: `${(1 - k) * (i % 2 ? 25 : -25)}deg`, opacity: Math.min(1, k * 2), gap: size * 0.05}}>
			<Icon name={icon} size={size * (label ? 0.42 : 0.5)} color={hot ? fg : T.accent} glow={hot ? undefined : S.accentGlow} />
			{label ? <Body size={fit(label, size * 0.14, size * 0.86, 0.55)} color={fg}>{label}</Body> : null}
		</div>
	);
};

// ───────── compare (before → after) ─────────
const Compare: React.FC<{v: Extract<Visual, {type: 'compare'}>}> = ({v}) => {
	const st = useStage();
	const {dur} = useScene();
	const u = useU();
	const swap = compareSwap(v, dur);
	const kb = usePop(0.1);
	const ka = usePop(swap);
	const row = st.w > st.h * 1.1 || st.h < 1000;
	const cw = row ? Math.min(440 * u, (st.w - 200) / 2) : Math.min(700 * u, st.w - 80);
	const ch = row ? cw * 1.1 : Math.min(cw * 0.6, (st.h - 260) / 2);
	const card = (side: 'before' | 'after', k: number) => {
		const d = v[side];
		const win = side === 'after';
		return (
			<div style={{...(win ? hotTile(cw, ch, T.radius) : glass(cw, ch, T.radius)), position: 'relative', overflow: 'hidden', scale: (win ? 0.7 : 0.8) + (win ? 0.3 : 0.2) * k, opacity: Math.min(1, k * 2), gap: 10}}>
				{d.image ? <Img src={staticFile(d.image)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: win ? 1 : 0.55, filter: win ? 'none' : 'grayscale(.8)'}} /> : null}
				<div style={{position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: 20, background: d.image ? 'rgba(0,0,0,.45)' : 'transparent', borderRadius: 20}}>
					<Body size={30 * u} weight={800} color={win ? onColor(T.accent) : T.muted} style={{letterSpacing: '.08em'}}>{S.upper(d.label)}</Body>
					{d.value ? <Body size={fit(d.value, 110 * u, cw - 40, 0.6)} weight={900} color={win ? onColor(T.accent) : T.text}>{d.value}</Body> : null}
				</div>
				<div style={{position: 'absolute', top: 18, right: 18, width: 64 * u, height: 64 * u, borderRadius: 99, background: win ? '#fff' : T.danger, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
					<Icon name={win ? 'check' : 'cross'} size={40 * u} color={win ? T.success : '#fff'} />
				</div>
			</div>
		);
	};
	return (
		<Center gap={20 * u}>
			<Heading text={v.title} u={u} />
			<div style={{display: 'flex', flexDirection: row ? 'row' : 'column', alignItems: 'center', gap: 20 * u}}>
				{card('before', kb)}
				<Arrow k={ka} size={90 * u} down={!row} />
				{card('after', ka)}
			</div>
		</Center>
	);
};

// ───────── bar chart ─────────
const Bars: React.FC<{v: Extract<Visual, {type: 'bars'}>}> = ({v}) => {
	const st = useStage();
	const {t, dur} = useScene();
	const u = useU();
	const n = v.bars.length;
	const max = Math.max(...v.bars.map((b) => b.value));
	const chartH = Math.min(st.h - 300 * u, 720 * u);
	const bw = Math.min(150 * u, (st.w - 120) / n - 30);
	return (
		<Center gap={30 * u}>
			<Heading text={v.title} u={u} />
			<div style={{display: 'flex', alignItems: 'flex-end', gap: 30 * u, height: chartH + 140 * u}}>
				{v.bars.map((b, i) => {
					const a = 0.2 + i * Math.min(0.18, dur / (n * 3));
					const p = interpolate(t, [a, a + 0.7], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
					const hot = b.hot ?? b.value === max;
					const h = Math.max(8, (b.value / max) * chartH * p);
					return (
						<div key={i} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 * u, width: bw}}>
							<Body size={fit(fmt(b.value), 44 * u, bw * 1.2, 0.6)} weight={900} color={hot ? T.accent : T.text} style={{opacity: p}}>{fmt(b.value * p)}{v.unit ?? ''}</Body>
							<div style={{width: bw, height: h, borderRadius: `${bw * 0.18}px ${bw * 0.18}px 6px 6px`, background: hot ? S.accentFill : rgba(T.text, 0.16), boxShadow: hot ? S.boxGlow(0.7) : 'none'}} />
							<Body size={fit(b.label, 40 * u, bw * 1.3, 0.55)} weight={800} color={T.muted}>{b.label}</Body>
						</div>
					);
				})}
			</div>
		</Center>
	);
};

// ───────── image (user upload or generated illustration) ─────────
const ImageCard: React.FC<{v: Extract<Visual, {type: 'image'}>}> = ({v}) => {
	const st = useStage();
	const {frame, fps, durFrames} = useScene();
	const aspect = v.aspect ?? 1; // height / width
	const full = v.fit === 'full';
	const w = full ? st.w : Math.min(st.w - 60, (st.h - 60) / aspect);
	const h = full ? st.h : w * aspect;
	const z = v.zoom === 'none' ? 1 : interpolate(frame, [0, durFrames], v.zoom === 'out' ? [1.12, 1] : [1, 1.12], clamp);
	const box = (
		<div style={{position: 'relative', width: w, height: h, borderRadius: full ? 0 : T.radius * 1.3, overflow: 'hidden', boxShadow: full ? 'none' : `0 0 0 1.5px ${rgba(T.text, 0.1)}, ${S.shadow}`}}>
			<Img src={staticFile(v.src)} style={{width: '100%', height: '100%', objectFit: 'cover', scale: z}} />
			{(v.labels ?? []).map((l, i) => {
				const a = (l.at ?? 0.4 + i * 0.5) * fps;
				const k = interpolate(frame, [a, a + 8], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.7))});
				return (
					<div key={i} style={{position: 'absolute', left: l.x * w, top: l.y * h, translate: '0 -50%', opacity: Math.min(1, k * 1.5), scale: 1.4 - 0.4 * k, transformOrigin: 'left center', filter: `blur(${(1 - k) * 10}px)`, padding: '10px 18px 14px', borderRadius: 16, background: rgba(T.bg, 0.72)}}>
						<KeyText size={l.size ?? 58}>{S.upper(l.text)}</KeyText>
					</div>
				);
			})}
		</div>
	);
	return <Center>{full ? box : <Enter>{box}</Enter>}</Center>;
};

// ───────── video / screen recording with a moving camera + highlight boxes ─────────
const VideoCard: React.FC<{v: Extract<Visual, {type: 'video'}>}> = ({v}) => {
	const st = useStage();
	const {t, fps} = useScene();
	const sw = v.srcW ?? 1920;
	const sh = v.srcH ?? 1080;
	const full = v.fit === 'full';
	const aspect = v.aspect ?? (v.crops?.length ? 0.6 : sh / sw);
	const cw = full ? st.w : Math.min(st.w - 60, (st.h - 60) / aspect);
	const chh = full ? st.h : cw * aspect;
	const cs = v.crops?.length ? v.crops : [{t: 0, x: 0, y: 0, w: sw}];
	let i = 0;
	while (i + 1 < cs.length && cs[i + 1].t <= t) i++;
	const prev = i > 0 ? cs[i - 1] : cs[0];
	const cur = cs[i];
	const e = interpolate(t, [cur.t, cur.t + 0.55], [0, 1], {...clamp, easing: Easing.bezier(0.65, 0, 0.25, 1)});
	const x = prev.x + (cur.x - prev.x) * e;
	const y = prev.y + (cur.y - prev.y) * e;
	const k = cw / (prev.w + (cur.w - prev.w) * e);
	const card = (
		<div style={{position: 'relative', width: cw, height: chh, borderRadius: full ? 0 : T.radius, overflow: 'hidden', background: T.surface, boxShadow: full ? 'none' : `0 0 0 1.5px ${rgba(T.text, 0.12)}, ${S.shadow}`}}>
			<div style={{position: 'absolute', left: 0, top: 0, width: sw, height: sh, transformOrigin: '0 0', transform: `scale(${k}) translate(${-x}px, ${-y}px)`}}>
				<OffthreadVideo src={staticFile(v.src)} startFrom={Math.round((v.start ?? 0) * fps)} playbackRate={v.rate ?? 1} muted={v.muted ?? true} style={{width: sw, height: sh}} />
				{(v.marks ?? []).map((m, j) => {
					const a = interpolate(t, [m.from, m.from + 0.25, m.to - 0.15, m.to], [0, 1, 1, 0], clamp);
					return a > 0 ? (
						<div
							key={j}
							style={{
								position: 'absolute', left: m.x - 8, top: m.y - 8, width: m.w + 16, height: m.h + 16, borderRadius: 12,
								border: `${4 / k}px solid ${T.accent}`, boxShadow: `0 0 ${24 / k}px ${rgba(T.accent, 0.8)}, inset 0 0 ${16 / k}px ${rgba(T.accent, 0.35)}`,
								opacity: a, scale: 1.25 - 0.25 * a,
							}}
						/>
					) : null;
				})}
			</div>
		</div>
	);
	return <Center>{full ? card : <Enter>{card}</Enter>}</Center>;
};

// ───────── quote ─────────
const Quote: React.FC<{v: Extract<Visual, {type: 'quote'}>}> = ({v}) => {
	const st = useStage();
	const {t, dur} = useScene();
	const u = useU();
	const words = v.text.split(' ');
	const per = Math.min(0.12, (dur * 0.6) / words.length);
	const size = fit(v.text, 76 * u, (st.w - 120) * 3.2, 0.5);
	return (
		<Center gap={20 * u} style={{padding: '0 70px'}}>
			<div style={{fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 260 * u, lineHeight: 1, height: 150 * u, color: T.accent, filter: S.accentGlow}}>“</div>
			<div style={{ fontFamily: S.display, fontStyle: S.italic, fontWeight: S.displayWeight, fontSize: size, lineHeight: 1.12, color: T.text, textAlign: 'center'}}>
				{words.map((w, i) => {
					const a = interpolate(t, [0.2 + i * per, 0.2 + i * per + 0.18], [0, 1], clamp);
					return <span key={i} style={{opacity: 0.15 + 0.85 * a, filter: `blur(${(1 - a) * 6}px)`}}>{w} </span>;
				})}
			</div>
			{v.author ? <Body size={34 * u} color={T.accent} weight={700} style={{opacity: interpolate(t, [0.2 + words.length * per, 0.5 + words.length * per], [0, 1], clamp)}}>— {v.author}</Body> : null}
		</Center>
	);
};

// ───────── stamp (strike the old idea, slam the new one) ─────────
const Stamp: React.FC<{v: Extract<Visual, {type: 'stamp'}>}> = ({v}) => {
	const st = useStage();
	const {t} = useScene();
	const u = useU();
	const at = stampAt(v);
	const strike = interpolate(t, [0.25, 0.6], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	const k = usePop(at);
	return (
		<Center gap={50 * u}>
			{v.strike ? (
				<div style={{position: 'relative'}}>
					<Body size={fit(v.strike, 80 * u, st.w - 120, 0.55)} weight={900} style={{opacity: 1 - strike * 0.5}}>{v.strike}</Body>
					<div style={{position: 'absolute', left: -10, top: '52%', height: 12 * u, borderRadius: 6, width: `calc(${strike * 100}% + 20px)`, background: T.danger, boxShadow: `0 0 14px ${rgba(T.danger, 0.8)}`}} />
				</div>
			) : null}
			<div style={{rotate: '-8deg', scale: 2.2 - 1.2 * k, opacity: Math.min(1, k * 3), padding: '14px 34px', borderRadius: 18, border: `7px solid ${T.accent}`, background: rgba(T.bg, 0.8), boxShadow: S.boxGlow(0.7)}}>
				<KeyText size={fit(S.upper(v.text), 130 * u, st.w - 200, 0.68)}>{S.upper(v.text)}</KeyText>
			</div>
		</Center>
	);
};

// ───────── progress bar ─────────
const Progress: React.FC<{v: Extract<Visual, {type: 'progress'}>}> = ({v}) => {
	const st = useStage();
	const {t, dur} = useScene();
	const u = useU();
	const to = v.to ?? 100;
	const end = progressEnd(dur);
	const p = interpolate(t, [0.3, end], [0, to / 100], {...clamp, easing: Easing.inOut(Easing.cubic)});
	const done = p >= to / 100 - 0.001 && to >= 100;
	const w = Math.min(st.w - 120, 820 * u);
	return (
		<Center>
			<Enter>
				<div style={{...glass(w + 100, 260 * u, T.radius * 1.4), alignItems: 'stretch', padding: `0 50px`, gap: 22 * u}}>
					<div style={{display: 'flex', justifyContent: 'space-between'}}>
						<Body size={40 * u}>{done && v.doneLabel ? v.doneLabel : v.label}</Body>
						<Body size={40 * u} color={done ? T.accent : T.muted}>{done ? '✓' : `${Math.round(p * 100)}%`}</Body>
					</div>
					<div style={{height: 22 * u, borderRadius: 11 * u, background: rgba(T.text, 0.1), overflow: 'hidden'}}>
						<div style={{height: '100%', width: `${p * 100}%`, borderRadius: 11 * u, background: S.accentGrad, boxShadow: S.boxGlow(0.5)}} />
					</div>
				</div>
			</Enter>
		</Center>
	);
};

// ───────── call to action ─────────
const Cta: React.FC<{v: Extract<Visual, {type: 'cta'}>}> = ({v}) => {
	const st = useStage();
	const {fps, t} = useScene();
	const u = useU();
	const kb = usePop(0.7);
	const pulse = 1 + 0.04 * Math.sin(t * 6) * Math.min(1, kb);
	return (
		<Center gap={40 * u}>
			<TwoLine lead={v.lead} keyText={v.key} leadAt={0} keyAt={0.3 * fps} maxKey={170 * u} maxLead={70 * u} width={st.w - 60} />
			{v.button ? (
				<div style={{padding: `${26 * u}px ${54 * u}px`, borderRadius: 999, background: S.accentFill, boxShadow: S.boxGlow(), scale: kb * pulse, display: 'flex', alignItems: 'center', gap: 16}}>
					<Body size={46 * u} weight={900} color={onColor(T.accent)}>{v.button}</Body>
				</div>
			) : null}
			{v.handle ? <Body size={36 * u} weight={700} color={T.muted} style={{opacity: Math.min(1, kb)}}>{v.handle}</Body> : null}
		</Center>
	);
};

export const VisualView: React.FC<{v: Visual}> = ({v}) => {
	switch (v.type) {
		case 'title': return <Title v={v} />;
		case 'counter': return <Counter v={v} />;
		case 'list': return <List v={v} />;
		case 'steps': return <Steps v={v} />;
		case 'icons': return <Icons v={v} />;
		case 'compare': return <Compare v={v} />;
		case 'bars': return <Bars v={v} />;
		case 'image': return <ImageCard v={v} />;
		case 'video': return <VideoCard v={v} />;
		case 'quote': return <Quote v={v} />;
		case 'stamp': return <Stamp v={v} />;
		case 'progress': return <Progress v={v} />;
		case 'cta': return <Cta v={v} />;
		case 'custom': {
			const C = CUSTOM[v.component];
			if (!C) throw new Error(`Custom graphic "${v.component}" is not registered in src/custom/index.ts`);
			return <C {...(v.props ?? {})} />;
		}
	}
};
