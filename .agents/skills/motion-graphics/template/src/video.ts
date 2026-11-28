// ★ THE CONTENT. One object = one video. The agent rewrites this file for every new video.
// Stock scenes (a starting kit — write custom graphics for each video's idea: src/custom/ + type 'custom'):
//   title · counter · list · steps · icons · compare · bars · image · video · quote · stamp · progress · cta
//   talking (your face full-frame) · split (a visual on top, your face in the bottom half)
// Put files in public/ and refer to them without "public/": e.g. 'images/ref-1.jpg', 'video/broll.mp4', 'audio/voice.mp3'.
import type {VideoSpec} from './engine/types';

export const VIDEO: VideoSpec = {
	title: 'Motion graphics demo',
	format: 'vertical', // 'vertical' 1080x1920 · 'landscape' 1920x1080 · 'square' 1080x1080
	fps: 30,
	audio: {sfx: true},
	scenes: [
		{type: 'title', dur: 2.2, lead: 'make videos', key: 'with ai', sub: 'one prompt → one video'},
		{type: 'counter', dur: 2.4, to: 10000, suffix: '+', label: 'views on the first video'},
		{type: 'steps', dur: 2.6, items: [{label: 'Idea', icon: 'idea'}, {label: 'Build', icon: 'code'}, {label: 'Ship', icon: 'growth'}], caption: {lead: 'the whole', key: 'system', at: 1.6}},
		{type: 'list', dur: 3, title: 'You need', items: ['A reference image', 'One clear idea', '10 minutes']},
		{type: 'compare', dur: 2.6, before: {label: 'Before', value: '6 hours'}, after: {label: 'After', value: '10 min'}},
		{type: 'bars', dur: 2.6, title: 'Views', bars: [{label: 'Jan', value: 1200}, {label: 'Feb', value: 3400}, {label: 'Mar', value: 9800}]},
		{type: 'custom', dur: 2.6, component: 'OrbitWord', props: {word: 'CUSTOM'}, caption: {lead: 'or design', key: 'your own', at: 1.2}},
		{type: 'icons', dur: 2.2, items: [{icon: 'video'}, {icon: 'mic'}, {icon: 'sparkle', hot: true}, {icon: 'chart'}, {icon: 'phone'}, {icon: 'laptop'}]},
		{type: 'stamp', dur: 2.2, strike: 'Hours of editing', text: 'Skipped'},
		{type: 'image', dur: 2.4, src: 'images/sample.jpg', aspect: 0.75, labels: [{text: 'your\nreference', x: 0.08, y: 0.5, at: 0.5}]},
		{type: 'progress', dur: 2.2, label: 'Rendering…', doneLabel: 'Done'},
		{type: 'quote', dur: 2.6, text: 'Make the first one. Then make it better.', author: 'every creator'},
		{type: 'cta', dur: 2.6, lead: 'comment', key: '“MOTION”', button: 'Get the skill'},
	],
	thumbnail: {lead: 'motion graphics', key: 'with ai'},
};
