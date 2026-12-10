#!/bin/sh
# Tell Уран (the member's Grok bot) that a job finished, through its "GOAT Studio" webhook routine.
# Usage: sh tools/notify.sh '<json>'   Needs URAN_WEBHOOK_URL and URAN_WEBHOOK_KEY in the cloud environment.
set -eu
[ $# -eq 1 ] || { echo "usage: notify.sh '<json>'" >&2; exit 2; }
if [ -z "${URAN_WEBHOOK_URL:-}" ] || [ -z "${URAN_WEBHOOK_KEY:-}" ]; then
  echo "notify: URAN_WEBHOOK_URL / URAN_WEBHOOK_KEY not set, skipped" >&2; exit 0
fi
curl -sS -o /dev/null -w '%{http_code}\n' --fail-with-body -X POST "$URAN_WEBHOOK_URL" \
  -H "Authorization: Bearer $URAN_WEBHOOK_KEY" -H 'Content-Type: application/json' --data-binary "$1"
