import type {VideoSpec} from './engine/types';

// Times come from transcribe.mjs on the TIGHT cut (public/video/tight.mp4). Scene durations add up to the cut length.
export const VIDEO: VideoSpec = {
	title: 'how I got my first 1000 followers',
	format: 'vertical',
	fps: 30,
	audio: {voice: 'video/tight.mp4', sfx: true},
	scenes: [
		{type: 'talking', dur: 2.3, src: 'video/tight.mp4', start: 0, zoom: 1.18, caption: {lead: 'my first', key: '1000 followers', at: 0.9}},
		{type: 'split', dur: 3.1, src: 'video/tight.mp4', start: 2.3, faceY: 820, top: {type: 'counter', to: 1000, label: 'followers in 30 days'}, caption: {lead: 'in just', key: '30 days', at: 1.6}},
		{type: 'talking', dur: 2.0, src: 'video/tight.mp4', start: 5.4, zoom: 1.32, caption: {lead: 'but here is', key: 'the catch', at: 0.8}},
		{type: 'split', dur: 3.4, src: 'video/tight.mp4', start: 7.4, faceY: 820, top: {type: 'steps', items: [{label: 'Post daily', icon: 'clock'}, {label: 'One topic', icon: 'target'}, {label: 'Reply all', icon: 'mail'}]}},
		{type: 'talking', dur: 2.4, src: 'video/tight.mp4', start: 10.8, zoom: 1.18, caption: {lead: 'comment', key: '“GROW”', at: 0.6}},
	],
};
