import type {VideoSpec} from './engine/types';

// 16:9 explainer with a voiceover. subtitles = the .subtitles.json that transcribe.mjs wrote.
export const VIDEO: VideoSpec = {
	title: 'how I edit videos in 10 minutes',
	format: 'landscape',
	fps: 30,
	audio: {voice: 'audio/voiceover.mp3', music: 'audio/lofi-chill.mp3', musicVolume: 0.12},
	subtitles: [
		{start: 0.2, end: 1.9, text: 'This video took me 10 minutes.'},
		{start: 2.0, end: 4.4, text: 'Here is the exact setup.'},
	],
	scenes: [
		{type: 'title', dur: 2.0, lead: 'edited in', key: '10 minutes'},
		{type: 'video', dur: 4.5, src: 'video/screen.mp4', srcW: 1920, srcH: 1080, crops: [{t: 0, x: 0, y: 0, w: 1920}, {t: 1.8, x: 700, y: 300, w: 800}], marks: [{x: 820, y: 420, w: 360, h: 120, from: 2.4, to: 4.3}]},
		{type: 'bars', dur: 3.0, title: 'Hours per video', bars: [{label: 'Before', value: 6}, {label: 'Now', value: 0.2, hot: true}]},
		{type: 'progress', dur: 2.4, label: 'Rendering…', doneLabel: 'Uploaded'},
		{type: 'cta', dur: 3.0, lead: 'full tutorial', key: 'on my channel', button: 'Subscribe'},
	],
	thumbnail: {lead: 'i edit in', key: '10 minutes', image: 'images/thumb-face.jpg'},
};
