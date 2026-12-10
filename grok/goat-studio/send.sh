#!/bin/sh
# Send one video job to the member's GOAT Studio (a Claude Code cloud routine).
# Usage: sh /workspace/goat-studio/send.sh '{"text":"<the job JSON, as one string>"}'
set -eu
ENV_FILE="${GOAT_STUDIO_ENV:-/workspace/goat-studio/env}"
[ -f "$ENV_FILE" ] || { echo "goat-studio: $ENV_FILE is missing. Run the setup in the goat-studio skill." >&2; exit 2; }
. "$ENV_FILE"
[ -n "${FIRE_URL:-}" ] && [ -n "${FIRE_TOKEN:-}" ] || { echo "goat-studio: FIRE_URL or FIRE_TOKEN is empty in $ENV_FILE" >&2; exit 2; }
[ $# -eq 1 ] || { echo "usage: send.sh '{\"text\":\"...\"}'" >&2; exit 2; }
OUT="${TMPDIR:-/tmp}/goat-studio-send.$$"
code=$(curl -sS -o "$OUT" -w '%{http_code}' -X POST "$FIRE_URL" \
  -H "Authorization: Bearer $FIRE_TOKEN" \
  -H 'anthropic-beta: experimental-cc-routine-2026-04-01' -H 'anthropic-version: 2023-06-01' \
  -H 'Content-Type: application/json' --data-binary "$1") || { echo "goat-studio: could not reach the studio" >&2; exit 1; }
echo "$code"
cat "$OUT"; echo
rm -f "$OUT"
case "$code" in 2*) exit 0 ;; *) exit 1 ;; esac
