// Auto sound design: a whoosh on every cut, a hit on every caption key word, pops on items, a boom on stamps.
// Rule of thumb: max 3–5 sound moments per 15 s, every sound lands on the visual it belongs to.
import {compareSwap, counterSpan, listFirst, progressEnd, stampAt, stepTime} from './timing';
import type {Cue, Scene, SfxName, Visual} from './types';

export const SFX_VOLUME: Record<SfxName, number> = {
	whoosh: 0.55, whoosh2: 0.55, hit: 0.45, pop: 0.3, click: 0.35, tick: 0.25, ding: 0.4, riser: 0.35, boom: 0.5, cash: 0.45, glitch: 0.35,
};

const visualCues = (v: Visual, dur: number): Cue[] => {
	switch (v.type) {
		case 'counter': {
			const span = counterSpan(v, dur);
			return [{at: 0.15, sfx: 'riser', volume: 0.2}, {at: 0.15 + span, sfx: /[$₹€£]/.test(v.prefix ?? '') ? 'cash' : 'ding'}];
		}
		case 'list': {
			const at = stepTime(v.items.length, dur, v.every, listFirst(v));
			return v.items.slice(0, 6).map((_, i) => ({at: at(i), sfx: 'pop' as const}));
		}
		case 'steps': {
			const at = stepTime(v.items.length, dur, v.every, 0.15);
			return v.items.slice(0, 6).map((_, i) => ({at: at(i), sfx: 'pop' as const}));
		}
		case 'icons':
			return [{at: 0.15, sfx: 'pop'}];
		case 'compare':
			return [{at: compareSwap(v, dur), sfx: 'whoosh2', volume: 0.4}, {at: compareSwap(v, dur) + 0.1, sfx: 'ding', volume: 0.3}];
		case 'stamp':
			return [...(v.strike ? [{at: 0.25, sfx: 'click' as const}] : []), {at: stampAt(v), sfx: 'boom'}];
		case 'progress':
			return [{at: progressEnd(dur), sfx: 'ding'}];
		case 'cta':
			return [{at: 0.7, sfx: 'ding', volume: 0.3}];
		default:
			return [];
	}
};

// cues for one scene, in scene seconds
export const sceneCues = (s: Scene, index: number): Cue[] => {
	const out: Cue[] = [];
	const start: SfxName | false = s.sfx === undefined ? (index === 0 ? false : index % 2 ? 'whoosh' : 'whoosh2') : s.sfx;
	if (start) out.push({at: 0, sfx: start});
	if (s.caption) out.push({at: s.caption.at ?? 0.15, sfx: 'hit'});
	const v = s.type === 'talking' ? null : s.type === 'split' ? s.top : (s as Visual);
	if (v) out.push(...visualCues(v, s.dur));
	out.push(...(s.cues ?? []));
	return out.filter((c) => c.at < s.dur);
};
