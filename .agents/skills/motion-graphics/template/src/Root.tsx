import React from 'react';
import {Composition} from 'remotion';
import {DIMS} from './engine/format';
import {Main, sceneFrames, totalFrames} from './Main';
import {STORYBOARD, Storyboard} from './Storyboard';
import {GlowIcon, ICON_COLS, IconSheet} from './IconSheet';
import {ICON_NAMES} from './components/Icons';
import {ThemeCard} from './ThemeCard';
import {Thumbnail} from './Thumbnail';
import {VIDEO} from './video';

// Storyboard + Thumbnail are compositions (not <Still>) on purpose: Remotion clamps frames to the duration,
// and <Freeze> needs a long-enough timeline to freeze each scene at its own frame. Render them with `remotion still`.
const longest = Math.max(150, ...sceneFrames(VIDEO.fps).map((f) => f.dur));

export const Root: React.FC = () => (
	<>
		<Composition id="Main" component={Main} durationInFrames={Math.max(1, totalFrames(VIDEO.fps))} fps={VIDEO.fps} width={DIMS.w} height={DIMS.h} />
		<Composition id="Storyboard" component={Storyboard} durationInFrames={longest} fps={VIDEO.fps} width={STORYBOARD.w} height={STORYBOARD.h} />
		<Composition id="Thumbnail" component={Thumbnail} durationInFrames={150} fps={VIDEO.fps} width={DIMS.w} height={DIMS.h} />
		<Composition id="ThemeCard" component={ThemeCard} durationInFrames={150} fps={30} width={1080} height={1080} />
		<Composition id="IconSheet" component={IconSheet} durationInFrames={1} fps={30} width={ICON_COLS * 224 + 56} height={Math.ceil(ICON_NAMES.length / ICON_COLS) * 258 + 60} />
		<Composition id="GlowIcon" component={GlowIcon} durationInFrames={1} fps={30} width={512} height={512} defaultProps={{name: 'sparkle' as const, color: '#FF8A1F', glow: true}} />
	</>
);
