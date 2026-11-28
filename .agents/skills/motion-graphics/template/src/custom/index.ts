// Register every custom graphic here, then use it in src/video.ts:
//   {type: 'custom', dur: 2.5, component: 'OrbitWord', props: {word: 'GROWTH'}}
import type React from 'react';
import {OrbitWord} from './OrbitWord';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const CUSTOM: Record<string, React.FC<any>> = {
	OrbitWord,
};
