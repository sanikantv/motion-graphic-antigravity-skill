<div align="center">

<img src=".github/assets/banner.png" alt="Motion Graphics skill for Antigravity" width="100%" />

# Motion Graphics Skill for Antigravity

**Type `start`. Describe your idea. Get a finished motion-graphics video.**

Reels · YouTube Shorts · TikToks · 16:9 YouTube videos · thumbnails, designed in *your* look

[![Antigravity](https://img.shields.io/badge/Google%20Antigravity-skill-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://antigravity.google)
[![Claude Code](https://img.shields.io/badge/Claude%20Code-compatible-D97757?style=for-the-badge)](https://code.claude.com)
[![Codex](https://img.shields.io/badge/Codex-compatible-412991?style=for-the-badge)](https://developers.openai.com/codex)
[![Cursor](https://img.shields.io/badge/Cursor-compatible-000000?style=for-the-badge)](https://cursor.com)

[![Remotion](https://img.shields.io/badge/engine-Remotion-0B84F3?style=flat-square)](https://www.remotion.dev)
[![HyperFrames](https://img.shields.io/badge/engine-HyperFrames-111111?style=flat-square)](https://github.com/heygen-com/hyperframes)
[![License: MIT](https://img.shields.io/badge/license-MIT-22C55E?style=flat-square)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/sanikantv/motion-graphic-antigravity-skill?style=flat-square&logo=github)](https://github.com/sanikantv/motion-graphic-antigravity-skill/stargazers)

⭐ **If this skill saves you hours of editing, please [star the repo](https://github.com/sanikantv/motion-graphic-antigravity-skill/stargazers).** It helps other creators find it. ⭐

🪄 **Easiest install:** [copy one prompt into your AI agent](#option-1--paste-one-prompt-into-your-ai-agent-easiest) and it downloads and sets up everything for you.

</div>

---

## ✨ What it does

You open this folder in Antigravity and type **`start`**. The agent:

1. **Checks your setup** (Node.js, ffmpeg, Remotion, yt-dlp, Whisper) and gives you the exact fix command for your OS.
2. **Asks a short brief**: what the video is about, where you'll post it, whether you have a voice or a face clip.
3. **Lets you choose the look**: 12 ready themes, your own brand colours, or the colours and type style of a **reference image** you drop in.
4. **Writes the script**, then **designs custom animated graphics for your idea** (not just templates), with kinetic captions, sound effects and music.
5. **Shows you a storyboard**, fixes what you don't like, then **renders the MP4** and a **thumbnail**.

<div align="center">
<img src=".github/assets/demo.gif" alt="Demo reel made with the skill" width="300" />
&nbsp;&nbsp;&nbsp;
<img src=".github/assets/storyboard.png" alt="Storyboard: every scene in one image" width="480" />
<br/><sub>A demo reel and the storyboard the agent checks before every render</sub>
</div>

## 🎨 Your look, not a template

Pick a theme, give one brand colour, or drop a reference image. Gradients, glow, cards and captions all follow from it.

<div align="center">
<img src=".github/assets/themes.png" alt="12 built-in themes" width="100%" />
</div>

## 🧰 Features

| | |
|---|---|
| 🎬 **Formats** | 9:16 reels/shorts · 16:9 YouTube · 1:1 posts · thumbnails |
| 🖼️ **Reference image → theme** | colour palette extraction + the agent reads type style, roundness, glow and texture |
| ✍️ **Custom graphics per video** | the agent writes new React components from a motion toolkit (`useScene`, `useStage`, `Enter`, `Letters`, `usePop`…) |
| 🧩 **Starter scenes** | kinetic titles, counters, lists, steps, before/after, bar charts, icon grids, quotes, stamps, progress bars, CTAs, image + screen-recording cards with zoom and highlight boxes |
| 🗣️ **Talking-head editing** | pause removal, voice clean-up, HDR fix, face-in-the-bottom-half layout, captions from your words |
| 📝 **Captions from voice** | Whisper via [OpenRouter](https://openrouter.ai) (≈ $0.0002/min) or free local `faster-whisper` / `whisper.cpp` |
| 🔊 **Sound** | 11 original SFX + 5 original music beds, timed automatically to cuts and key words |
| ✨ **Glowing icons** | 32 line icons, exportable as transparent glowing PNGs in any colour |
| 🔒 **Safe by default** | never invents numbers or fakes proof, blurs private info, warns about copyrighted music |
| ⚙️ **Two engines** | [Remotion](https://www.remotion.dev) (React) by default, [HyperFrames](https://github.com/heygen-com/hyperframes) (HTML + GSAP, cloud render) as an alternative |

<div align="center">
<img src=".github/assets/icons.png" alt="Glowing icon set" width="80%" />
</div>

## 🚀 Quick start

### Option 1 · Paste one prompt into your AI agent (easiest)

Open **Antigravity**, **Claude Code**, **Codex** or **Cursor** in any folder, copy this prompt (copy button on the right ↗), paste it into the agent chat and press Enter. The agent downloads the repo, installs everything and starts your first video.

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

<sub>Hindi/Hinglish users: paste the same prompt and add "mujhse Hinglish mein baat karo" at the end.</sub>

### Option 2 · Do it yourself

```bash
git clone https://github.com/sanikantv/motion-graphic-antigravity-skill.git
```

1. Open the `motion-graphic-antigravity-skill` folder in **Antigravity** (File → Open Folder).
2. In the agent chat, type **`start`**.
3. Put your files (reference image, logo, screenshots, voice, footage) in `motion-studio/inputs/`.

Your videos come out in `motion-studio/out/`.

| Type | To |
|---|---|
| `start` | make a new video |
| `continue` | carry on with the last one |
| `new video` | start the next one, keeping your brand look |
| `install` | install the skill for every project |

### Use it in every project

```bash
node install.mjs          # Antigravity → ~/.gemini/config/skills/motion-graphics
node install.mjs --all    # + Claude Code, Codex and Cursor
```

## 📋 Requirements

| | |
|---|---|
| **Node.js** 22 LTS (or 20.19+ / 24+) | [nodejs.org](https://nodejs.org) · needed by both engines |
| **ffmpeg** | `brew install ffmpeg` · `winget install Gyan.FFmpeg` · `sudo apt install ffmpeg` |
| Remotion | installed automatically on first `start` (~300 MB, once) |
| *Optional* yt-dlp | download your own clips |
| *Optional* Whisper | OpenRouter key **or** local faster-whisper / whisper.cpp |

The agent checks all of this for you with `scripts/doctor.mjs`.

## 🗂️ What's inside

```
AGENTS.md                          tells the agent what "start" means
INSTALL-PROMPT.md                  the copy-paste install prompt
install.mjs                        global install (Antigravity, Claude Code, Codex, Cursor)
.agents/skills/motion-graphics/
├── SKILL.md                       the skill
├── resources/                     START · WORKFLOW · DESIGN · EDITING · SOUND · SCRIPT · RULES · HYPERFRAMES
├── scripts/                       doctor · create_project · palette · theme_gallery · transcribe · tight_cut
│                                  blur · fetch · verify · make_sfx · make_music · export_icons
├── template/                      the Remotion studio copied to motion-studio/ (themes, engine, scenes, sounds)
└── examples/                      example video specs (no voice · talking head · YouTube voiceover)
```

## ❓ FAQ

<details>
<summary><b>Do I need to know how to code?</b></summary>
No. You talk to the agent. The code is there so the agent can build exactly what you describe.
</details>

<details>
<summary><b>Can I use my own face and voice?</b></summary>
Yes. Drop a talking-head clip or a voiceover in <code>motion-studio/inputs/</code>. The agent cuts the pauses, cleans the audio and times captions and graphics to your words.
</details>

<details>
<summary><b>Is the music copyright-free?</b></summary>
The built-in SFX and music beds are original (generated by code) and MIT-licensed. Music you download from YouTube or Instagram usually isn't; the agent will warn you and keep a no-music version.
</details>

<details>
<summary><b>Is it free?</b></summary>
The skill is MIT. Remotion is free for individuals and companies of up to 3 people; larger companies need a <a href="https://www.remotion.dev/license">Remotion company licence</a>, or can use the HyperFrames engine (Apache-2.0).
</details>

## 🤝 Contributing

Issues and pull requests are welcome: new themes, scene types, custom-graphic examples, translations. See [CONTRIBUTING.md](CONTRIBUTING.md).

## 🙏 Credits

Editing rules include ideas from [claude-editing-skills](https://github.com/artemnovitckii/claude-editing-skills) and [i-hate-editing](https://github.com/ranahaani/i-hate-editing) (both MIT). Rendering by [Remotion](https://www.remotion.dev) and [HyperFrames](https://github.com/heygen-com/hyperframes).

---

<div align="center">

### Made by [Sanikant Verma](https://sanikant.dev)

[🌐 sanikant.dev](https://sanikant.dev) · [GitHub @sanikantv](https://github.com/sanikantv)

⭐ **Found it useful? [Give it a star](https://github.com/sanikantv/motion-graphic-antigravity-skill/stargazers)** and share the video you made with it!

<sub>MIT License · © 2026 Sanikant Verma</sub>

</div>
