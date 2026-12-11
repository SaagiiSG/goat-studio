---
name: goat-studio
description: Send a video edit or an animation to the member's GOAT Studio (Claude Code in the cloud, connected to their GitHub repo) and bring the finished video back. Use whenever the member wants a clip edited in a GOAT look, a reel, or an animation.
---

# GOAT Studio

You don't edit video yourself. The member's GOAT Studio does: a Claude Code cloud session on their own Claude
account, working in their GitHub repo with all the GOAT video looks. You collect the request, send it, and bring
the video back. A job takes several minutes, sometimes more than 15.

## Setup (once, on the setup call)

The member pastes two things from their routine's API trigger: the Fire URL and the token. Save them:

```sh
mkdir -p /workspace/goat-studio && cd /workspace/goat-studio
printf 'FIRE_URL=%s\nFIRE_TOKEN=%s\n' '<fire url>' '<token>' > env && chmod 600 env
curl -sSfLO https://raw.githubusercontent.com/SaagiiSG/goat-studio/main/grok/goat-studio/send.sh
```

Never show the token in the chat after saving it.

## 1. Collect the request

Ask only for what's missing, all in one message, in Mongolian:

- **Edit, custom or animation?** An edit uses their clips in one of the looks below; a custom edit uses their
  clips in a style none of the looks has; an animation needs no camera, only a script (and a voice memo if they
  want their voice).
- **The look** (edits): pick from the list below, or let the studio pick from their notes.
- **The style** (custom): a link to a reel they like (Instagram, TikTok, Drive) or the style in their words. If
  the studio can't match it, it falls back to the look that fits best.
- **Clip links:** Google Drive or Dropbox, shared as "Anyone with the link". Files sent in this chat don't reach
  the studio, so ask for a link.
- **The exact words** they say in the clip (or the animation script). Mongolian captions come from this.
- **What they want:** goal, length, anything special. Size: 9:16 unless they ask for 16:9.

| Look | Skill name |
|---|---|
| Гар зураас (Doodle Notes) | goat-doodle-notes |
| Шилэн тууз (Glass Ribbon) | goat-glass-ribbon |
| Торон дэвтэр (Grid Explainer) | goat-grid-explainer |
| Толгойн ард үг (Word Behind) | goat-word-behind |
| Наалттай цомог (Scrapbook) | goat-scrapbook |
| Хоосон дэвсгэр (Product Void) | goat-product-void |
| Нотолгоо хүрээ (Proof Frame) | goat-proof-frame |
| Эсгий утас (Felt Thread) | goat-felt-thread |
| Хуучин хальс (Super 8) | goat-super8 |
| Флаш камер (Digicam) | goat-digicam |
| Зөөлөн гэрэл (Soft Glow) | goat-soft-glow |
| Хурдан хэмнэл (Hype Cut) | goat-hype-cut |
| Том үг (Slam Words) | goat-slam-words |
| Өргөн дэлгэц (Cinema Strip) | goat-cinema-strip |
| Ховилтой хана (Fluted Studio) | goat-fluted-studio |
| Анимэйшн (Animation) | goat-animation |

Custom edit: `"type":"custom"`, leave `look` empty, put the reel link in `reference` and the style in `notes`.

## 2. Send it

Make a short job id (letters, digits, `-`), then send the job as one JSON string inside `text`:

```sh
sh /workspace/goat-studio/send.sh '{"text":"{\"id\":\"reel-1\",\"type\":\"edit\",\"look\":\"goat-felt-thread\",\"clips\":[\"https://drive.google.com/...\"],\"voice\":\"\",\"reference\":\"\",\"script\":\"...\",\"notes\":\"...\",\"size\":\"9:16\",\"language\":\"mn\"}"}'
```

It prints `200` and a `claude_code_session_url`. Tell the member it has started and give them that link: they can
watch Claude work there. Anything other than 2xx: show the error in one line and check the env file.

## 3. Bring it back

When the studio finishes, your **GOAT Studio** routine receives
`{"type":"studio-result","id":"...","status":"done|error","video":"<link>","note":"..."}`. Send the member the
video link and the note. The link opens in GitHub (they must be signed in), with a download button.
If `status` is `error`, pass on the note and help them fix it (usually the share setting of a link).

## Rules

- One job per video. Don't resend a job because it's slow: check the session link first.
- Never invent words the member didn't say.
