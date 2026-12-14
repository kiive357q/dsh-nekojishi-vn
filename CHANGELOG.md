# Changelog

## v0.5.0 (2026-12-14)
- **Universal Custom VN Pack Engine**: Added host-side custom pack registry & sanitized asset server (`/nekojishi-ui/custom-packs`, `/nekojishi-custom/<packId>/<file>`) plus an in-UI **Custom VN Pack Studio** and CLI importer (`scripts/import-custom-pack.mjs`). Users can now add any PNG/JPG/WebP/SVG character sprites, stage backgrounds, and custom persona guidelines out of the box—no game files required.
- **Full 4-Language UI Internationalization (`src/i18n.mjs`)**: Added complete live UI & mood localization for `zh-CN`, `zh-TW`, `ja`, and `en` with browser auto-detection and switcher in Appearance settings.
- **Cross-Platform Installer & English Docs**: Added `install.sh` for macOS/Linux (`--profile`, `--pack-only`) and full English documentation (`README.en.md`).
- **Security Hardening**: Enforced strict pack/item ID regexes, image magic-byte verification, SVG `<script>` / event-handler rejection, path traversal protection, and payload size caps.
- **Verification**: Expanded automated suite to 13/13 unit tests passing + `release:check` verified on original demo pack.

## v0.4.1 (2026-12-14)
- Fixed DSH `0.2.2-rc.5` compatibility: `mainPanel` main-column selector, sidebar music mount positioned after `newSessionRow` (hidden on collapse), 28px/6px composer action buttons, synchronized `data-animating` transitions, and `engines.dsh: ">=0.2.2-rc.5 <0.3.0"`.

## v0.4.0 (2026-10-18)
- Initial public release with original MIT demo pack, task-state mood engine, contour-aware stage layout, music player, optional local Nekojishi 1.06s import, and role expression skills.
