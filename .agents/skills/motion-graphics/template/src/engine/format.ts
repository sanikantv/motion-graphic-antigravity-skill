// Frame size + layout zones per format. Components use these (not useVideoConfig) so the storyboard can draw scenes small.
import {VIDEO} from '../video';

export const DIMS = {vertical: {w: 1080, h: 1920}, landscape: {w: 1920, h: 1080}, square: {w: 1080, h: 1080}}[VIDEO.format];
export const IS_VERTICAL = VIDEO.format === 'vertical';

// where things go (px). Safe zones: vertical keeps text out of the top 220 px and below 1600 px (platform UI).
export const ZONES = {
	vertical: {stage: {top: 220, bottom: 1640}, stageWithCaption: {top: 200, bottom: 1250}, caption: 1440, subtitle: 1585, split: {stageTop: 70, stageBottom: 930, seam: 964, panelTop: 960, subtitle: 1052}},
	landscape: {stage: {top: 60, bottom: 1020}, stageWithCaption: {top: 50, bottom: 770}, caption: 900, subtitle: 1010, split: {stageTop: 60, stageBottom: 1020, seam: 900, panelTop: 0, subtitle: 1010}},
	square: {stage: {top: 60, bottom: 1020}, stageWithCaption: {top: 50, bottom: 740}, caption: 880, subtitle: 1030, split: {stageTop: 60, stageBottom: 1020, seam: 880, panelTop: 0, subtitle: 1030}},
}[VIDEO.format];
