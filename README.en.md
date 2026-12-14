# DSH Nekojishi VN · Universal Visual-Novel Workspace for DeepSeek Harness

[English](README.en.md) · [简体中文](README.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md)

Turn DeepSeek Harness (DSH) into a visual-novel stage with scene backdrops, left/right reactive characters, floating chat stream, bottom-docked composer, sidebar music player, and **4-language UI (`en` / `zh-CN` / `zh-TW` / `ja`)**. Native models, projects, tools, permissions, questions, and sessions remain completely managed by DSH.

**Works out of the box with zero game files.** Ships with 3 original MIT-licensed demo scenes, 1 synthesized ambient loop, and a built-in **Custom VN Pack Studio** so you can upload any PNG/JPG/WebP/SVG sprites, backgrounds, and optional persona guidelines directly in the UI—no proprietary game required. Owners of *Nekojishi 1.06s* can still optionally import their local game assets.

## Highlights

- **Universal Custom VN Pack Engine (v0.5.0)**: Upload your own character sprites (normal / happy / concerned), stage backgrounds, and persona guidelines straight inside the Appearance modal—or install a folder via `node scripts/import-custom-pack.mjs --dir ./my-pack`. Stored strictly under `$DSH_HOME/customizations/nekojishi/custom-packs/` with image magic-byte & SVG script sanitization.
- **4-Language UI (`en` / `zh-CN` / `zh-TW` / `ja`)**: Auto-detects browser language with live switching inside the Appearance panel.
- **Real Task-State Expressions**: Distinct visual feedback for listening, thinking, executing tools, replying, waiting for answer, awaiting approval, turn complete, goal achieved, failed, stopped, and disconnected—driven strictly by structured DSH lifecycle events.
- **Contour-Aware Layout**: Characters stay anchored to the bottom edge while the chat column computes safe horizontal bounds; native sidebars and fullscreen resource drawers stay unobstructed.
- **Independent Character & Model Controls**: Pick any left/right character (or None) without altering models or tool permissions.
- **Built-in Music Player**: Anchored neatly below the new-session row (auto-hidden when sidebar collapses) with seek, volume, shuffle, and local audio/playlist import.
- **Instant Reversible Toggle**: One click restores the native DSH appearance while keeping your composer draft intact.

## Quick Install

Verified host: Official DeepSeek Harness **0.2.2-rc.5** (`engines.dsh: ">=0.2.2-rc.5 <0.3.0"`).

### Windows (PowerShell)

1. Exit DeepSeek Harness from the system tray.
2. Clone or download a release and run:

```powershell
.\install.ps1
```

No Node, npm, or Python is required for default installation (prebuilt `lib/` and demo assets are bundled). Use `-Profile web` for CLI Web profile, `-DesktopExe` for portable builds, or `-PackOnly` to build a `.tgz` archive.

### macOS / Linux (Bash)

```bash
chmod +x ./install.sh
./install.sh --profile desktop   # or --profile web / --pack-only
```

Or install the `.tgz` from [GitHub Releases](https://github.com/kiive357q/dsh-nekojishi-vn/releases) directly via the official DSH plugin manager or `dsh plugin --profile desktop add <archive.tgz>`.

## Optional: Bring Your Own VN Pack (CLI)

Create a folder containing `pack.json` and your PNG/JPG/WebP/SVG images:

```json
{
  "id": "my-companion",
  "name": "Studio Companion",
  "characters": [
    {
      "id": "aria",
      "name": "Aria",
      "normal": "aria-normal.png",
      "happy": "aria-happy.png",
      "concern": "aria-concern.png",
      "prompt": "Keep technical answers concise and clear."
    }
  ],
  "scenes": [
    { "id": "night-desk", "label": "Night Desk", "file": "desk.jpg" }
  ]
}
```

Then run:

```bash
node scripts/import-custom-pack.mjs --dir ./my-companion
```

Or simply upload the images directly in DSH via **Characters & Stage -> Custom VN Packs**.

## Optional: Import Local Nekojishi 1.06s Assets

```powershell
npm ci
python -m pip install -r scripts/requirements.txt
python scripts/import-resources.py --game-dir '<your Nekojishi folder>'
npm run build
.\install.ps1 -IncludeLocalGameResources
```

Local imports remain strictly on your machine. **Never redistribute proprietary game assets or local-game tarballs.**

## Development & Verification

```bash
npm ci
npm run build
npm test
npm run release:check
```

## License & Boundaries

Original source code and demo assets are MIT-licensed. No third-party game graphics, music, fonts, or scripts are bundled. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Unofficial community plugin listed in `awesome-dsh-plugin/awesome-dsh-plugin`.
