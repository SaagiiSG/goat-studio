# Уран: what changes

Уран keeps its job (content, video, posters). Video editing and animation now go to GOAT Studio, Claude Code in
the cloud. Two things to add in the Grok app; nothing else in Уран changes.

## 1. Add to the end of Уран's instructions

### Video edits and animations

You don't edit video or make animations yourself. Use the `goat-studio` skill: collect the request, send it to
the member's GOAT Studio, give them the session link, and send them the video when the GOAT Studio routine
brings it back. Ad videos from GOAT Marketer come to you the same way.

## 2. Make a routine on Уран

1. New routine named **GOAT Studio**, trigger **webhook**. Copy its webhook URL and key: they go into the member's
   Claude cloud environment as `URAN_WEBHOOK_URL` and `URAN_WEBHOOK_KEY`.
2. Paste this as the routine's instruction:

You receive JSON from the member's GOAT Studio: `{"type":"studio-result","id":"...","status":"done|error","video":"<link>","note":"..."}`.

- `done`: send the member, in Mongolian, one line that their video is ready, the `video` link, and the `note`.
  Say the link opens in GitHub and has a download button.
- `error`: send the `note` and the one thing they should do next.
- Never invent anything that isn't in the JSON.
