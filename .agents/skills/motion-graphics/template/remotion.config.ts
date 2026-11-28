// Render settings for the CLI (npx remotion ...). All options: https://remotion.dev/docs/config
import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2); // videos/images load before their scene starts (no black flashes)
Config.setChromiumOpenGlRenderer('angle');
