#!/usr/bin/env node
// Installs the motion-graphics skill so it works in EVERY project (not only this folder).
// usage: node install.mjs [--antigravity] [--claude] [--codex] [--cursor] [--all] [--project <path>]
//   no flags = Antigravity (~/.gemini/config/skills/motion-graphics)
import {cpSync, existsSync, rmSync} from 'node:fs';
import {homedir} from 'node:os';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const args = process.argv.slice(2);
if (args.includes('--help')) {
	console.log(`usage: node install.mjs [--antigravity] [--claude] [--codex] [--cursor] [--all] [--project <path>]
  --antigravity   ~/.gemini/config/skills/motion-graphics   (default; Antigravity app, IDE and CLI)
  --claude        ~/.claude/skills/motion-graphics          (Claude Code)
  --codex         ~/.codex/skills/motion-graphics           (Codex)
  --cursor        ~/.cursor/skills/motion-graphics          (Cursor)
  --project <dir> <dir>/.agents/skills/motion-graphics      (one project only)
Re-running updates the installed copy.`);
	process.exit(0);
}
const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, '.agents', 'skills', 'motion-graphics');
if (!existsSync(join(src, 'SKILL.md'))) {
	console.error(`✗ Skill not found at ${src}. Run this from the unzipped motion-graphic-antigravity-skill folder.`);
	process.exit(1);
}
const H = homedir();
const targets = [];
const all = args.includes('--all');
if (all || args.includes('--antigravity') || args.filter((a) => a.startsWith('--')).length === 0) targets.push(['Antigravity', join(H, '.gemini', 'config', 'skills', 'motion-graphics')]);
if (all || args.includes('--claude')) targets.push(['Claude Code', join(H, '.claude', 'skills', 'motion-graphics')]);
if (all || args.includes('--codex')) targets.push(['Codex', join(H, '.codex', 'skills', 'motion-graphics')]);
if (all || args.includes('--cursor')) targets.push(['Cursor', join(H, '.cursor', 'skills', 'motion-graphics')]);
const pi = args.indexOf('--project');
if (pi > -1) targets.push(['Project', join(resolve(args[pi + 1] ?? '.'), '.agents', 'skills', 'motion-graphics')]);

for (const [label, dest] of targets) {
	if (resolve(dest) === resolve(src)) continue;
	rmSync(dest, {recursive: true, force: true});
	cpSync(src, dest, {recursive: true, filter: (p) => !p.includes('node_modules') && !p.endsWith('.DS_Store')});
	console.log(`✓ ${label.padEnd(12)} ${dest}`);
}
console.log(`
Done. Open any folder in your agent and type:  start
(Antigravity: if the skill doesn't show up, start a new conversation, or check Customizations → Skills.)`);
