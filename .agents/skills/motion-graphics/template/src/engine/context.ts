import {createContext, useContext} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';

// The area a visual may draw in. Full scenes get the safe area of the frame; 'split' scenes get the top half.
export type Stage = {w: number; h: number; compact: boolean};
export const StageCtx = createContext<Stage>({w: 1080, h: 1920, compact: false});
export const useStage = () => useContext(StageCtx);

// Scene timing (works inside <Sequence> and inside <Freeze> for the storyboard)
export const SceneCtx = createContext<{durFrames: number}>({durFrames: 90});
export const useScene = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {durFrames} = useContext(SceneCtx);
	return {frame, fps, durFrames, t: frame / fps, dur: durFrames / fps};
};
