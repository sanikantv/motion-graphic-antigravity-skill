// One scene = backdrop + footage/visual in its zone + caption + entrance.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {VisualView} from '../components/Graphics';
import {Caption} from '../components/Kinetic';
import {Backdrop, FacePanel, SceneShell, TalkingHead} from '../components/Layers';
import {rgba} from './color';
import {StageCtx} from './context';
import {DIMS, IS_VERTICAL, ZONES} from './format';
import {S} from './style';
import type {Scene, Visual} from './types';

const StageBox: React.FC<{top: number; bottom: number; left?: number; right?: number; children: React.ReactNode}> = ({top, bottom, left = 0, right = DIMS.w, children}) => {
	const w = right - left;
	const h = bottom - top;
	return (
		<StageCtx.Provider value={{w, h, compact: h < 1000}}>
			<div style={{position: 'absolute', left, top, width: w, height: h}}>{children}</div>
		</StageCtx.Provider>
	);
};

const visualOf = (s: Scene): Visual | null => (s.type === 'talking' ? null : s.type === 'split' ? s.top : (s as Visual));

export const SceneView: React.FC<{scene: Scene}> = ({scene}) => {
	const z = ZONES;
	const cap = scene.caption;

	if (scene.type === 'talking') {
		return (
			<SceneShell enter={scene.enter}>
				<TalkingHead {...scene} />
				{cap ? <Caption cap={cap} y={z.caption} onFootage /> : null}
			</SceneShell>
		);
	}

	if (scene.type === 'split') {
		if (IS_VERTICAL) {
			// visuals on top, face in the bottom half, caption on the seam
			return (
				<AbsoluteFill>
					<Backdrop variant={scene.bg} />
					<SceneShell enter={scene.enter}>
						<StageBox top={z.split.stageTop} bottom={z.split.stageBottom}>
							<VisualView v={scene.top} />
						</StageBox>
					</SceneShell>
					<FacePanel src={scene.src} start={scene.start} top={z.split.panelTop} faceY={scene.faceY} srcW={scene.srcW} srcH={scene.srcH} />
					{cap ? <Caption cap={cap} y={z.split.seam} scale={0.8} onFootage /> : null}
				</AbsoluteFill>
			);
		}
		// 16:9 / 1:1: visual on the left, face card on the right
		const fw = Math.round(DIMS.w * 0.36);
		return (
			<AbsoluteFill>
				<Backdrop variant={scene.bg} />
				<SceneShell enter={scene.enter}>
					<StageBox top={z.stage.top} bottom={cap ? z.stageWithCaption.bottom : z.stage.bottom} left={40} right={DIMS.w - fw - 60}>
						<VisualView v={scene.top} />
					</StageBox>
				</SceneShell>
				<div style={{position: 'absolute', right: 40, top: 60, width: fw, height: DIMS.h - 120, borderRadius: S.T.radius * 1.4, overflow: 'hidden', border: `5px solid ${S.T.accent}`, boxShadow: `0 0 0 1px ${rgba(S.T.accent, 0.4)}, ${S.boxGlow()}`}}>
					<TalkingHead src={scene.src} start={scene.start} zoom={scene.zoom ?? 1} faceX={scene.faceX} faceY={scene.faceY} srcW={scene.srcW} srcH={scene.srcH} />
				</div>
				{cap ? (
					<div style={{position: 'absolute', left: 0, width: DIMS.w - fw - 20, top: 0, bottom: 0}}>
						<Caption cap={cap} y={z.caption} scale={0.85} />
					</div>
				) : null}
			</AbsoluteFill>
		);
	}

	const v = visualOf(scene) as Visual;
	const full = (v.type === 'image' || v.type === 'video') && v.fit === 'full';
	const area = full ? {top: 0, bottom: DIMS.h} : cap ? z.stageWithCaption : z.stage;
	return (
		<AbsoluteFill>
			<Backdrop variant={scene.bg} />
			<SceneShell enter={scene.enter}>
				<StageBox top={area.top} bottom={area.bottom}>
					<VisualView v={v} />
				</StageBox>
				{cap ? <Caption cap={cap} y={z.caption} /> : null}
			</SceneShell>
		</AbsoluteFill>
	);
};
