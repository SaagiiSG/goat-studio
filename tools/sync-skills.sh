#!/bin/sh
# Copy the GOAT video looks and the animation skill from their public repos into .claude/skills/.
# Cloud sessions don't load plugins, only the repo's own .claude/skills/, so the skills live here.
# Run it again whenever a look gets a new version, then commit.
set -eu
ROOT=$(cd "$(dirname "$0")/.." && pwd)
REPOS="goat-doodle-notes goat-glass-ribbon goat-grid-explainer goat-word-behind goat-scrapbook goat-product-void
goat-proof-frame goat-felt-thread goat-super8 goat-digicam goat-soft-glow goat-hype-cut goat-slam-words
goat-cinema-strip goat-fluted-studio goat-animation"
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$ROOT/.claude/skills"
for r in $REPOS; do
  git clone -q --depth 1 "https://github.com/SaagiiSG/$r.git" "$TMP/$r"
  rm -rf "$ROOT/.claude/skills/$r"
  cp -R "$TMP/$r/skills/$r" "$ROOT/.claude/skills/$r"
  for f in LICENSE NOTICE.md; do [ -f "$TMP/$r/$f" ] && cp "$TMP/$r/$f" "$ROOT/.claude/skills/$r/$f"; done
  v=$(sed -n 's/.*"version": *"\([^"]*\)".*/\1/p' "$TMP/$r/.claude-plugin/plugin.json" | head -1)
  echo "$r ${v:-?}"
done
