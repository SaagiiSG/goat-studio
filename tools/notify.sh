#!/bin/sh
# Tell GOAT Creator (the member's Grok bot) that a job finished, through its "GOAT Studio" webhook routine.
# Usage: sh tools/notify.sh '<json>'   Needs CREATOR_WEBHOOK_URL and CREATOR_WEBHOOK_KEY in the cloud environment.
set -eu
[ $# -eq 1 ] || { echo "usage: notify.sh '<json>'" >&2; exit 2; }
if [ -z "${CREATOR_WEBHOOK_URL:-}" ] || [ -z "${CREATOR_WEBHOOK_KEY:-}" ]; then
  echo "notify: CREATOR_WEBHOOK_URL / CREATOR_WEBHOOK_KEY not set, skipped" >&2; exit 0
fi
curl -sS -o /dev/null -w '%{http_code}\n' --fail-with-body -X POST "$CREATOR_WEBHOOK_URL" \
  -H "Authorization: Bearer $CREATOR_WEBHOOK_KEY" -H 'Content-Type: application/json' --data-binary "$1"
