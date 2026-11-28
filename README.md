# Script Video Template Creator

Obsidian plugin that generates structured Markdown templates for internet video scripts, from a few pieces of information: theme, deadline, estimated duration, video type, platform target.

## Features

- **Creation modal** : form with pre-filling from plugin settings
- **7 video types** : Educational, Tutorial, Review, Vlog, Storytelling, Short, Other — each with its own script structure
- **Dynamic variables** : theme, today's date, deadline, duration, type, platform, target audience, tags
- **Standard sections** : objective & angle, script structure (adaptable), production notes, pre-publication checklist
- **Multilingual** : 6 languages (French, English, Spanish, Japanese, Korean, Simplified Chinese) — changes the modal labels, date format and template content
- **Persistent settings** : modifiable default values in the settings tab
- **2 commands** : manual creation or pre-filling from the active file

## Installation

1. Copy `main.js` and `manifest.json` to :
   ```
   your-vault/.obsidian/plugins/youtube-script-template/
   ```
2. In Obsidian : **Settings → Third-party plugins → Community plugins** → *Refresh*
3. Activate **Script Video Template Creator**
4. Restart Obsidian if necessary

## Usage

| Command | Shortcut | Effect |
|---|---|---|
| Create a new video template | `Ctrl+Alt+V` (macOS : `⌘+Alt+V`) | Opens the creation modal |
| Create from active file | via command palette | Pre-fills the theme with the active note's name (dashes/underscores converted to spaces) |

### Modal fields

| Field | Required | Description |
|---|---|---|
| Theme | ✅ Yes | Video subject title |
| Estimated duration (min) | ✅ Yes | Default : parameter value (10) |
| Video type | ✅ Yes | Choose among 7 types, default configurable |
| Platform | ✅ Yes | YouTube / TikTok / Reels / Shorts / Other |
| Deadline | no | Optional date (displayed in the meta section) |
| Target audience | no | Displayed in the meta section |
| Tags / Keywords | no | Separated by commas → converted to `#tags` |
| Destination folder | no | Relative to the vault (e.g. `Templates/Videos`) ; empty = root of vault |

A **Language** menu (at the top of the modal) allows choosing the language of the template to create ; the form labels and the date format adapt automatically.

## Generated Markdown structure

```markdown
---
tags:
  - tag1
  - tag2
---

<div style="text-align:center">
<h1><theme></h1>
</div>

- **Type** : <type>
- **Platform** : <platform>
- **Duration** : ~<duration> min
- **Deadline** : <date>
- **Target audience** : <audience>

---

## Objective & Angle
...

## Script structure
... (variant according to the type : Short, Tutorial, Review, etc.)
## Production notes
## Pre-publication checklist
```

- The title is centered via inline HTML (immediate rendering in Obsidian) and displays **the theme only** (no prefix, no file name).
- Tags are in a YAML frontmatter (`tags: [...]`), compatible with Obsidian queries (`tag:xxx`).
- The style is **minimalist, without emoji** (v1.0.1).
- The bullets are **empty** (`- `) : the template is a canvas to write, without checkboxes (v1.1.0).
- The template content and the date format are generated in the **chosen language** (v1.1.0) — e.g. in English `Duration: ~15 min`, in Japanese `締め切り: 2026/12/31`.
- The file name is the normalized theme : `my-theme` → `my-theme.md`.

## Settings

Accessible via **Settings → Script Video Template Creator** (the tab displays in the chosen language) :

- **Default language** (default : French) — FR, EN, ES, JA, KO, ZH
- **Default folder** : e.g. `Templates/Videos` (empty = root of the vault)
- **Default video type** (default : Educational)
- **Default platform** (default : YouTube)
- **Default duration in minutes** (default : 10)
- **Default target audience** (optional)

Changes are auto-saved and re-prefill the modal at the next opening.

## Development

```bash
npm install
npm test          # 27 Vitest tests (11 TemplateGenerator + 16 i18n)
npm run build     # generates main.js (CJS format, to copy to the vault)
npm run dev       # build in watch mode
```

The build is in **CommonJS** (`--format=cjs`) : this is the format expected by Obsidian's plugin loader.

## Version and compatibility

- Plugin version : **1.1.0**
- Obsidian ≥ **1.5.0** (see `manifest.json`)

## License

MIT
