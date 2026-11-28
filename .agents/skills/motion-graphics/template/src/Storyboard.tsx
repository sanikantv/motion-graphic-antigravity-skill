// One still with every scene frozen at ~75% of its length: the fastest way to check the whole video.
// npx remotion still Storyboard out/storyboard.png   (then LOOK at it before rendering the video)
import React from 'react';
import {AbsoluteFill, Freeze} from 'remotion';
import {SceneCtx} from './engine/context';
import {DIMS} from './engine/format';
import {SceneView} from './engine/Scene';
import {S} from './engine/style';
import {sceneFrames} from './Main';
import {VIDEO} from './video';

const COLS = VIDEO.format === 'vertical' ? 5 : VIDEO.format === 'landscape' ? 3 : 4;
const SCALE = VIDEO.format === 'vertical' ? 0.2 : 0.25;
const GAP = 24;
const LABEL = 44;
const cellW = Math.round(DIMS.w * SCALE);
const cellH = Math.round(DIMS.h * SCALE);
const rows = Math.ceil(VIDEO.scenes.length / COLS);
export const STORYBOARD = {
	w: COLS * cellW + (COLS + 1) * GAP,
	h: rows * (cellH + LABEL) + (rows + 1) * GAP,
};

export const Storyboard: React.FC = () => {
	const frames = sceneFrames(VIDEO.fps);
	return (
		<AbsoluteFill style={{background: '#0a0a0a', padding: GAP, display: 'grid', gridTemplateColumns: `repeat(${COLS}, ${cellW}px)`, gap: GAP, alignContent: 'start'}}>
			{VIDEO.scenes.map((s, i) => {
				const f = frames[i];
				const at = Math.max(0, Math.min(f.dur - 6, Math.round(f.dur * 0.75)));
				const start = (f.from / VIDEO.fps).toFixed(1);
				return (
					<div key={i}>
						<div style={{width: cellW, height: cellH, overflow: 'hidden', borderRadius: 10, position: 'relative', boxShadow: '0 0 0 1px rgba(255,255,255,.15)'}}>
							<div style={{position: 'relative', width: DIMS.w, height: DIMS.h, transform: `scale(${SCALE})`, transformOrigin: '0 0'}}>
								<SceneCtx.Provider value={{durFrames: f.dur}}>
									<Freeze frame={at}>
										<SceneView scene={s} />
									</Freeze>
								</SceneCtx.Provider>
							</div>
						</div>
						<div style={{height: LABEL, display: 'flex', alignItems: 'center', fontFamily: S.body, fontSize: 20, fontWeight: 700, color: '#ddd'}}>
							{i + 1}. {s.type} · {start}s · {s.dur}s
						</div>
					</div>
				);
			})}
		</AbsoluteFill>
	);
};
