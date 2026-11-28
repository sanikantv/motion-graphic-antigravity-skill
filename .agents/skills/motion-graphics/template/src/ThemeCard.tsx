// Preview card of the CURRENT theme (src/theme.ts): name, palette swatches, title, tiles.
// npx remotion still ThemeCard out/theme.png   ·   all presets at once: node <skill>/scripts/theme_gallery.mjs .
import React from 'react';
import {AbsoluteFill, Freeze} from 'remotion';
import {Icon} from './components/Icons';
import {TwoLine} from './components/Kinetic';
import {Backdrop} from './components/Layers';
import {onColor} from './engine/color';
import {SceneCtx} from './engine/context';
import {glass, hotTile, S} from './engine/style';

const T = S.T;
export const ThemeCard: React.FC = () => {
	const sw = [T.bg, T.surface, T.text, T.muted, T.accent, ...(T.accent2 ? [T.accent2] : [])];
	return (
		<AbsoluteFill>
			<Backdrop />
			<SceneCtx.Provider value={{durFrames: 300}}>
				<Freeze frame={120}>
					<div style={{position: 'absolute', top: 70, left: 0, right: 0, textAlign: 'center', fontFamily: S.body, fontWeight: 800, fontSize: 44, letterSpacing: '.2em', color: T.muted}}>
						{T.name.toUpperCase()}
					</div>
					<div style={{position: 'absolute', top: 190, left: 40, right: 40, display: 'flex', justifyContent: 'center'}}>
						<TwoLine lead="your next" keyText="video" leadAt={0} keyAt={0} maxKey={210} maxLead={80} width={1000} />
					</div>
					<div style={{position: 'absolute', top: 560, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 30}}>
						<div style={glass(200)}><Icon name="video" size={96} color={T.accent} glow={S.accentGlow} /></div>
						<div style={hotTile(200)}><Icon name="bolt" size={96} color={onColor(T.accent)} /></div>
						<div style={glass(200)}><Icon name="growth" size={96} color={T.accent} glow={S.accentGlow} /></div>
					</div>
					<div style={{position: 'absolute', top: 850, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 18}}>
						{sw.map((c, i) => (
							<div key={i} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
								<div style={{width: 120, height: 90, borderRadius: 18, background: c, boxShadow: '0 0 0 2px rgba(128,128,128,.35)'}} />
								<div style={{fontFamily: S.body, fontWeight: 700, fontSize: 24, color: T.muted}}>{c.toUpperCase()}</div>
							</div>
						))}
					</div>
				</Freeze>
			</SceneCtx.Provider>
		</AbsoluteFill>
	);
};
