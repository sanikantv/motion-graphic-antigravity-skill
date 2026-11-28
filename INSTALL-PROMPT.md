# Install with one prompt

Copy the prompt below, paste it into your AI agent (**Antigravity**, **Claude Code**, **Codex** or **Cursor**) and press Enter. The agent downloads the skill, installs it, checks your setup and starts your first video.

```text
Install the Motion Graphics skill for me from https://github.com/sanikantv/motion-graphic-antigravity-skill and set it up.

1. Ask me where to put it (default: my Documents folder) and wait for my answer.
2. Download it there:
   git clone https://github.com/sanikantv/motion-graphic-antigravity-skill.git
   If git is missing, download https://github.com/sanikantv/motion-graphic-antigravity-skill/archive/refs/heads/main.zip, unzip it and rename the folder to motion-graphic-antigravity-skill.
3. Read AGENTS.md and .agents/skills/motion-graphics/SKILL.md inside the downloaded folder and follow them from now on.
4. Check that Node.js (22 LTS) and ffmpeg are installed. If one is missing, give me the exact install command for my OS and wait until I confirm it is done.
5. Inside the downloaded folder run:
   node install.mjs --all
   (this installs the skill for Antigravity, Claude Code, Codex and Cursor, so it works in every project)
6. Still inside the downloaded folder, run the setup check and help me fix anything marked ✗:
   node .agents/skills/motion-graphics/scripts/doctor.mjs motion-studio
7. Create my video studio (installs Remotion once, about 1–3 minutes):
   node .agents/skills/motion-graphics/scripts/create_project.mjs motion-studio
8. Tell me in 2 lines what is ready, where my files go (motion-studio/inputs/) and where videos come out (motion-studio/out/).
9. Then start: follow .agents/skills/motion-graphics/resources/START.md and ask me about my first video.

Show me each command before you run it. Never print API keys.
```

Hindi/Hinglish: paste the same prompt and add "mujhse Hinglish mein baat karo" at the end.

⭐ If it helps you, [star the repo](https://github.com/sanikantv/motion-graphic-antigravity-skill/stargazers). Made by [Sanikant Verma](https://sanikant.dev).
