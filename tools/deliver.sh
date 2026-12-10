#!/bin/sh
# Put a finished video on the `renders` branch and print its GitHub link.
# Usage: sh tools/deliver.sh <video.mp4> <job id>
set -eu
[ $# -eq 2 ] && [ -f "$1" ] || { echo "usage: deliver.sh <video.mp4> <job id>" >&2; exit 2; }
case "$2" in *[!A-Za-z0-9_-]*|"") echo "deliver: job id may only use letters, digits, - and _" >&2; exit 2 ;; esac
ROOT=$(git rev-parse --show-toplevel)
NAME="$(date -u +%Y-%m-%d)-$2.mp4"
WT=$(mktemp -d)/renders
cd "$ROOT"
if git fetch -q origin renders 2>/dev/null; then
  git worktree add -q -B renders "$WT" origin/renders
else
  git worktree add -q --orphan -b renders "$WT"
fi
mkdir -p "$WT/renders"
cp "$1" "$WT/renders/$NAME"
git -C "$WT" add "renders/$NAME"
git -C "$WT" commit -q -m "Render $NAME"
git -C "$WT" push -q origin renders
git worktree remove --force "$WT"
# origin may be a proxy URL in the cloud; the last two path parts are still owner/repo
REPO=$(git remote get-url origin | sed -E 's#\.git$##; s#.*[/:]([^/]+/[^/]+)$#\1#')
echo "https://github.com/$REPO/blob/renders/renders/$NAME"
