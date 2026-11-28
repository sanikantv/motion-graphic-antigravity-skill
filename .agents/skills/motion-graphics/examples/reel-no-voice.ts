import type {VideoSpec} from './engine/types'; // copy this file to motion-studio/src/video.ts

export const VIDEO: VideoSpec = {
	title: '3 free AI tools for students',
	format: 'vertical',
	fps: 30,
	audio: {music: 'audio/tech-pulse.mp3', musicVolume: 0.5, sfx: true},
	scenes: [
		{type: 'title', dur: 2.0, lead: '3 free ai tools', key: 'for exams', sub: 'save this before finals'},
		{type: 'custom', dur: 2.6, component: 'OrbitWord', props: {word: 'FREE', icons: ['sparkle', 'bolt', 'star', 'idea']}},
		{type: 'icons', dur: 2.2, items: [{icon: 'search', label: 'Research'}, {icon: 'mic', label: 'Notes'}, {icon: 'chart', label: 'Plans', hot: true}]},
		{type: 'compare', dur: 2.6, title: 'Study time', before: {label: 'Before', value: '5 hrs'}, after: {label: 'After', value: '2 hrs'}},
		{type: 'list', dur: 3.2, title: 'Tool #1 does', items: ['Summaries', 'Flashcards', 'Practice tests']},
		{type: 'cta', dur: 2.6, lead: 'follow for', key: 'part 2', button: 'Save this'},
	],
	thumbnail: {lead: '3 free tools', key: 'for exams'},
};
