// Thumbnail / cover still in the same look. npx remotion still Thumbnail out/thumbnail.png
// 16:9 YouTube size: add --scale=0.6667 for 1280x720.
import React from 'react';
import {AbsoluteFill, Freeze, Img, staticFile} from 'remotion';
import {TwoLine} from './components/Kinetic';
import {Backdrop} from './components/Layers';
import {SceneCtx} from './engine/context';
import {DIMS, IS_VERTICAL} from './engine/format';
import {VIDEO} from './video';

export const Thumbnail: React.FC = () => {
	const th = VIDEO.thumbnail ?? {key: VIDEO.title};
	const textW = th.image && !IS_VERTICAL ? DIMS.w * 0.55 : DIMS.w - 120;
	return (
		<AbsoluteFill>
			<Backdrop />
			{th.image ? (
				<AbsoluteFill style={IS_VERTICAL ? {top: 0, height: DIMS.h * 0.62} : {left: DIMS.w * 0.42}}>
					{/* soft fade into the backdrop (mask, so there is no hard edge) */}
					<Img
						src={staticFile(th.image)}
						style={{
							width: '100%', height: '100%', objectFit: 'cover',
							maskImage: IS_VERTICAL ? 'linear-gradient(180deg, #000 55%, transparent 100%)' : 'linear-gradient(90deg, transparent 0%, #000 45%)',
							WebkitMaskImage: IS_VERTICAL ? 'linear-gradient(180deg, #000 55%, transparent 100%)' : 'linear-gradient(90deg, transparent 0%, #000 45%)',
						}}
					/>
				</AbsoluteFill>
			) : null}
			<div
				style={{
					position: 'absolute', left: 60, width: textW, top: 0, bottom: 0, display: 'flex', alignItems: 'center',
					justifyContent: 'center', paddingTop: th.image && IS_VERTICAL ? DIMS.h * 0.45 : 0,
				}}
			>
				<SceneCtx.Provider value={{durFrames: 300}}>
					<Freeze frame={120}>
						<TwoLine lead={th.lead} keyText={th.key} leadAt={0} keyAt={0} maxKey={230} maxLead={90} width={textW} />
					</Freeze>
				</SceneCtx.Provider>
			</div>
		</AbsoluteFill>
	);
};
