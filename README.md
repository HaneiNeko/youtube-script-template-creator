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

### 1. Install Obsidian

- Download Obsidian from [obsidian.md](https://obsidian.md), install it, then **create a vault** (or use an existing one).
- The default vault location on Windows is `%USERPROFILE%\Documents\Obsidian Vault`.

### 2. Run the installer (`Install-Plugin.bat`)

This repo includes **`Install-Plugin.bat`**, which copies the plugin into your vault automatically.

1. Download the repo (or clone it):
   ```bash
   git clone https://github.com/HaneiNeko/youtube-script-template-creator.git
   ```
2. **Double-click `Install-Plugin.bat`** (in the repo folder).
3. Wait for the "Installation terminee" message, then press any key to close the window.

The script copies `manifest.json` and `main.js` into `your-vault\.obsidian\plugins\youtube-script-template\`.
If your vault is not in `Documents\Obsidian Vault`, open the script in Notepad and change the `USER_OBSIDIAN_VAULT` line at the top.

> **Manual alternative** (any OS) : copy `main.js` and `manifest.json` into
> `your-vault/.obsidian/plugins/youtube-script-template/`

### 3. Activate the plugin in Obsidian

1. **Completely close Obsidian, then open it again** (so it sees the new plugin).
2. Go to **Settings → Community plugins**.
3. Turn **Restricted mode** *off* (if it is still on).
4. In the plugin list, click **Refresh**.
5. Find **Script Video Template Creator** and toggle it **on**.

## Usage

| Command | Shortcut | Effect |
|---|---|---|
| Create a new video template | `Ctrl+Alt+V` (macOS : `⌘+Alt+V`) | Opens the creation modal |
| Create from active file | via command palette | Pre-fills the theme with the active note's name (dashes/underscores converted to spaces) |

### Modal fields

| Field | Required | Description |
|---|---|---|
| Theme | ✅ Yes | Video subject title |
| Estimated duration (min) | ✅ Yes | Entered value (no default — must be filled in) |
| Video type | ✅ Yes | Choose among 7 types (no default — must be chosen) |
| Platform | ✅ Yes | YouTube / TikTok / Reels / Shorts / Other (no default — must be chosen) |
| Deadline | no | Optional date, written in the format of the chosen language |
| Target audience | no | Displayed in the meta section |
| Tags / Keywords | no | Separated by commas → converted to `#tags` |
| Destination folder | no | Relative to the vault (e.g. `Templates/Videos`) ; empty = root of vault |

A **Language** menu (flag buttons at the top of the modal) chooses the language of the template to create ; the form labels, placeholders and date format adapt automatically.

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
- The style is **minimalist, without emoji**.
- The bullets are **empty** (`- `) : the template is a canvas to write, without checkboxes.
- The template content and the date format are generated in the **chosen language** — e.g. in English `Duration: ~15 min`, in Japanese `締め切り: 2026/12/31`.
- The file name is the normalized theme : `my-theme` → `my-theme.md` ; on collision a `-1`, `-2`, … suffix is added, never overwriting an existing note.

## Settings

Accessible via **Settings → Script Video Template Creator** (the tab displays in the chosen language) :

- **Default language** (default : French) — FR, EN, ES, JA, KO, ZH
- **Default folder** : e.g. `Templates/Videos` (empty = root of the vault)
- **Default video type** (default : none — set one to pre-fill the modal)
- **Default platform** (default : none)
- **Default duration in minutes** (default : none)
- **Default target audience** (optional)

Changes are auto-saved and re-prefill the modal at the next opening.

## Version and compatibility

- Plugin version : **1.1.0**
- Obsidian ≥ **1.5.0** (see `manifest.json`)

## License

MIT
