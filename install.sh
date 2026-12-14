#!/usr/bin/env bash
set -euo pipefail

PROFILE="desktop"
PACK_ONLY=0
INCLUDE_LOCAL_GAME=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    --profile|-p)
      PROFILE="${2:-}"
      shift 2
      ;;
    --pack-only)
      PACK_ONLY=1
      shift
      ;;
    --include-local-game-resources)
      INCLUDE_LOCAL_GAME=1
      shift
      ;;
    -h|--help)
      echo "Usage: ./install.sh [--profile desktop|web] [--pack-only] [--include-local-game-resources]"
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      exit 1
      ;;
  esac
done

if [[ ! "$PROFILE" =~ ^[a-zA-Z0-9_-]+$ ]]; then
  echo "Invalid profile name: $PROFILE" >&2
  exit 1
fi

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
for required in lib/index.js lib/client.js demo-assets/manifest.json; do
  if [[ ! -f "$ROOT/$required" ]]; then
    echo "Missing prebuilt file $required. Run npm ci && npm run build first." >&2
    exit 1
  fi
done

if grep -q '"kind"[[:space:]]*:[[:space:]]*"game"' "$ROOT/src/resource-pack.json" && [[ "$INCLUDE_LOCAL_GAME" -ne 1 ]]; then
  echo "Checkout uses local game resources. Pass --include-local-game-resources or rebuild demo first." >&2
  exit 1
fi

NAME="$(sed -n 's/.*"name"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' "$ROOT/package.json" | head -n1)"
VERSION="$(sed -n 's/.*"version"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' "$ROOT/package.json" | head -n1)"
CACHE_DIR="$ROOT/.cache/install"
STAGE_DIR="$(mktemp -d "${TMPDIR:-/tmp}/dsh-nekojishi-XXXXXX")"
trap 'rm -rf "$STAGE_DIR"' EXIT
PKG_DIR="$STAGE_DIR/package"
mkdir -p "$CACHE_DIR" "$PKG_DIR"

for item in lib demo-assets cordis.patch.yml package.json README.md README.en.md README.zh-TW.md README.ja.md CHANGELOG.md LICENSE THIRD_PARTY_NOTICES.md; do
  if [[ -e "$ROOT/$item" ]]; then
    cp -R "$ROOT/$item" "$PKG_DIR/"
  fi
done

for role in tig lpd lpdcat; do
  mkdir -p "$PKG_DIR/skills/nekojishi-$role"
  cp "$ROOT/skills/nekojishi-$role/SKILL.md" "$PKG_DIR/skills/nekojishi-$role/"
done

SUFFIX=""
if [[ "$INCLUDE_LOCAL_GAME" -eq 1 ]]; then
  if [[ ! -f "$ROOT/assets/manifest.json" ]]; then
    echo "Import local game resources first." >&2
    exit 1
  fi
  cp -R "$ROOT/assets" "$PKG_DIR/"
  for role in tig lpd lpdcat; do
    if [[ -d "$ROOT/skills/nekojishi-$role/references" ]]; then
      cp -R "$ROOT/skills/nekojishi-$role/references" "$PKG_DIR/skills/nekojishi-$role/"
    fi
  done
  SUFFIX="-local-game"
  echo "Warning: local game package must not be redistributed publicly." >&2
fi

OUTPUT="$CACHE_DIR/${NAME}-${VERSION}${SUFFIX}.tgz"
tar -czf "$OUTPUT" -C "$STAGE_DIR" package

if [[ "$PACK_ONLY" -eq 1 ]]; then
  echo "$OUTPUT"
  exit 0
fi

if ! command -v dsh >/dev/null 2>&1; then
  echo "dsh CLI not found on PATH. Install DeepSeek Harness first or install $OUTPUT via the official plugin manager." >&2
  exit 1
fi

dsh plugin --profile "$PROFILE" add "file:$OUTPUT"
echo "Installed $NAME@$VERSION into profile '$PROFILE'."
