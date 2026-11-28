// The timeline: scenes back to back, voice, music bed, auto SFX, subtitles.
import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Subtitles} from './components/Layers';
import {SceneCtx} from './engine/context';
import {ZONES} from './engine/format';
import {SceneView} from './engine/Scene';
import {SFX_VOLUME, sceneCues} from './engine/sound';
import {S} from './engine/style';
import {VIDEO} from './video';

export const sceneFrames = (fps: number) => {
	let acc = 0;
	return VIDEO.scenes.map((s) => {
		const from = acc;
		const dur = Math.max(1, Math.round(s.dur * fps));
		acc += dur;
		return {from, dur};
	});
};
export const totalFrames = (fps: number) => sceneFrames(fps).reduce((a, b) => a + b.dur, 0);

export const Main: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps, durationInFrames} = useVideoConfig();
	const frames = sceneFrames(fps);
	const a = VIDEO.audio ?? {};
	const sfxOn = a.sfx !== false;
	const master = a.sfxVolume ?? 1;
	return (
		<AbsoluteFill style={{background: S.T.bg}}>
			{VIDEO.scenes.map((s, i) => (
				<Sequence key={i} from={frames[i].from} durationInFrames={frames[i].dur} name={`${i + 1} ${s.type}`}>
					<SceneCtx.Provider value={{durFrames: frames[i].dur}}>
						<SceneView scene={s} />
					</SceneCtx.Provider>
				</Sequence>
			))}

			{VIDEO.subtitles ? (
				<Subtitles
					items={VIDEO.subtitles}
					t={frame / fps}
					y={VIDEO.scenes[frames.findIndex((f) => frame >= f.from && frame < f.from + f.dur)]?.type === 'split' ? ZONES.split.subtitle : ZONES.subtitle}
				/>
			) : null}

			{a.voice ? <Audio src={staticFile(a.voice)} volume={a.voiceVolume ?? 1} /> : null}
			{a.music ? (
				<Audio
					src={staticFile(a.music)}
					loop
					// fade in 0.3 s, fade out the last 0.6 s
					volume={(f) => (a.musicVolume ?? (a.voice ? 0.14 : 0.5)) * interpolate(f, [0, fps * 0.3, durationInFrames - fps * 0.6, durationInFrames], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
				/>
			) : null}

			{sfxOn
				? VIDEO.scenes.flatMap((s, i) =>
						sceneCues(s, i).map((c, j) => (
							<Sequence key={`${i}-${j}`} from={frames[i].from + Math.round(c.at * fps)} durationInFrames={Math.round(fps * 3)} layout="none">
								<Audio src={staticFile(`sfx/${c.sfx}.wav`)} volume={(c.volume ?? SFX_VOLUME[c.sfx]) * master * (a.voice ? 0.8 : 1)} />
							</Sequence>
						)),
					)
				: null}
		</AbsoluteFill>
	);
};
