// Shared timing rules: the graphics AND the auto sound design read these, so pops/hits always land together.
import type {Visual} from './types';

// spread n items across the first 70% of the scene unless `every` is given
export const stepTime = (n: number, dur: number, every?: number, first = 0.25) => (i: number) =>
	first + i * (every ?? Math.min(0.7, (dur * 0.7 - first) / Math.max(1, n)));

export const counterSpan = (v: Extract<Visual, {type: 'counter'}>, dur: number) => v.countFor ?? Math.min(0.9, dur * 0.5);
export const compareSwap = (v: Extract<Visual, {type: 'compare'}>, dur: number) => v.swapAt ?? Math.min(1.1, dur * 0.4);
export const stampAt = (v: Extract<Visual, {type: 'stamp'}>) => v.at ?? (v.strike ? 0.8 : 0.2);
export const progressEnd = (dur: number) => Math.min(1.6, dur * 0.6);
export const listFirst = (v: Extract<Visual, {type: 'list'}>) => (v.title ? 0.45 : 0.2);
