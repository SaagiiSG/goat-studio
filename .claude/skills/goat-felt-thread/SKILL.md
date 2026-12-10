---
name: goat-felt-thread
description: "Felt Thread · Эсгий утас. Turns a talking-head clip into a warm, hand-made explainer on grey felt: one red wool thread sews each graphic onto the felt as the words are said (running-stitch lines and arrows, the tallest bar filled with satin stitch, a loop round the answer, lists, steps, a 2x2, a branching diagram), then lies loose until the next one. A graphic takes the top half, the whole frame, or the whole frame with the face in a stitched circle, cutting on the word; the footage is graded warm and soft; plain white captions. Built on HyperFrames; renders 1080x1920 for Reels/TikTok or 1920x1080 for YouTube. Best for salons, beauty, tailoring and handmade sellers, and coaches who teach step by step. Use whenever the user wants a felt or stitched look or a hand-sewn explainer, or types /goat-felt-thread, /эсгий-утас, or says \"эсгий дээр оёсон мэт хий\", \"улаан утсаар оё\", \"оёдолтой график хий\", \"make it look stitched\", \"felt explainer\", even if they don't name the skill."
---

# Felt Thread · Эсгий утас

A talking-head clip with graphics on dark grey felt, sewn by hand. When a point needs a picture, one red wool thread sews it onto the felt as the words are said: running-stitch lines and arrows, a loop round the answer, lists, steps, a 2x2, a branching diagram. The tallest bar is filled with satin stitch. When the graphic is done the thread lies loose, and between graphics two stitches and a loose curl rest in a corner clear of the face. A graphic takes the top half of the frame, the whole frame, or the whole frame with the face in a stitched circle, and cuts in on the word with no fade. The footage is graded warm and soft, like wool in daylight, and the captions are plain white.

**Good for:** salons, beauty, tailoring, handmade sellers, and coaches teaching step by step.
**Not for:** footage whose exact colour matters (nail or hair shades: the grade warms them), a voice-over with no clips (refused: Felt Thread needs the face), and fast handheld footage.

Talk to the user in the language they write in (usually Mongolian). Keep messages short and plain; many users are not technical. `SKILL_DIR` means this skill's base directory (shown when the skill loads). Run commands from the user's project folder with absolute paths into `SKILL_DIR`. `goat` below means `node SKILL_DIR/scripts/goat.mjs`.

## 1. Setup check (first time on a machine)

**Every new video, first:** run `claude plugin marketplace update goat-felt-thread`, then `claude plugin update goat-felt-thread@goat-felt-thread`. If it installs a new version, tell the user a new version was installed and ask them to type `/reload-plugins` before you go on. If either command fails (offline, or installed from a zip), carry on and don't mention it.

Run `node --version` (needs 22 or newer) and `ffmpeg -version`. If either is missing, show the install command and ask before installing (it is their computer):
- Mac: `brew install node ffmpeg whisper-cpp` (whisper-cpp makes the captions; Homebrew's build uses the Mac's graphics chip, so it is fast).
- Windows: `winget install OpenJS.NodeJS.LTS` and `winget install Gyan.FFmpeg`, then close and reopen the terminal. For captions, download `whisper-bin-x64.zip` from https://github.com/ggml-org/whisper.cpp/releases, unzip it, and set `HYPERFRAMES_WHISPER_PATH` to the `whisper-cli.exe` inside (`setx HYPERFRAMES_WHISPER_PATH "C:\path\to\whisper-cli.exe"`, then reopen the terminal). Without it the captions step tries to build Whisper and needs developer tools.

The first video downloads, once, the speech model (Whisper large-v3-turbo, about 1.6 GB), and the first render a private copy of Chrome that draws the frames. Tell the user the first run takes a while; after that it starts at once. Nothing is uploaded: everything runs on their computer, with no account.

**Long steps:** the first `transcribe` (the 1.6 GB download) and every `render` can run longer than a normal command timeout. Run them in the background, or with a 600000 ms timeout, and wait for them to end. Never stop one and start it again: an interrupted download starts again from zero. Whisper needs about 2 GB of memory; on an 8 GB computer ask the user to close other heavy apps first.

**Windows has not been tested yet.** If a step fails there, show the error to the user in plain words.

## 2. Collect the clips and words

Make `raw/` and `output/` in the current folder. Ask for:
1. **The clips.** Drag them into the chat or copy them into `raw/`.
2. **The format.** 9:16 for Reels and TikTok (the default), or 16:9 for YouTube (`"format": "16:9"`).
3. **What the video says.** The graphics come from the speech: its steps, its lists, its two-by-two. Never invent a price, phone number or date. Ask.

**What to film:** from the chest up, looking at the lens, with the chin about halfway down the screen so the captions fit under it. For 16:9, film landscape. A phone video in a 16:9 plan is cropped to fill the frame, so it comes out zoomed in about 1.8x.

If they speak English, add `"language": "en"` to plan.json, so the transcript comes out in English (Whisper hears Mongolian otherwise).

Then run `goat probe raw/*`. It prints each file's size, length, whether it has sound, and `speech` spans.

## 3. Prepare, transcribe, cut and write plan.json

Write `plan.json` in the project folder. Start with the clips, and add `visuals` after `cut` (paths are relative to the file). This one is 9:16. Its words only show the shape: use the speaker's own, and take the times from `words.json`.

```json
{
  "output": "output/felt-thread.mp4",
  "clips": [
    {"src": "raw/talk.mov", "in": 0.0, "out": 40.0, "cy": 0.3}
  ],
  "visuals": [
    {"start": 3.0, "end": 8.0, "mode": "split", "recipe": "steps", "items": [
      {"text": "Үйлчилгээ", "say": "үйлчилгээ"},
      {"text": "Цаг", "say": "цаг"},
      {"text": "Төлбөр", "say": "төлбөр"}]},
    {"start": 12.0, "end": 19.0, "mode": "full", "recipe": "matrix", "cells": [
      {"title": "Шууд хий", "say": "шууд хий", "key": true},
      {"title": "Төлөвлө", "say": "төлөвлө"},
      {"title": "Дараа нь", "say": "дараа нь"},
      {"title": "Бүү хий", "say": "бүү хий"}],
     "x": "Хүчин чармайлт", "y": "Үр дүн"},
    {"start": 24.0, "end": 29.0, "mode": "pip", "recipe": "link",
     "from": {"text": "Төлөвлө", "say": "төлөвлө"}, "to": {"text": "Шууд хий", "say": "шууд хий"}}
  ]
}
```

**clips** play in order with plain cuts. `in`/`out` trim a video (seconds). `cx`/`cy` (0–1, default 0.5) choose which part of a wider frame is kept; for 16:9, `cy` about 0.25 keeps the face high. Add `"sound": false` to mute one clip. Add `"captions": "word"` for one big word at a time while the face is full screen.

Then run these in order. Each one says what to run first if a step is missing.
1. `goat prep plan.json`: joins the clips into one video in the plan's format, graded warm and soft. **Run it again whenever `clips` change.**
2. `goat transcribe plan.json`: writes what the speaker says, word by word with times, to `.work-felt-thread/transcript.json`, and prints it as caption lines.
3. **Fix the words.** Whisper gets many Mongolian words wrong. Fix obvious spelling yourself, then show the user the caption lines and ask them to correct anything wrong. Change only the `text` of each word in `transcript.json`; keep `start` and `end`. If two words came out as one, split the time between them; if one word came out as two, give the merged word the first one's `start` and the second one's `end`. If Whisper missed words the user did say, add them with times between their neighbours. Never add words they didn't say; delete words Whisper made up. A caption character Alegreya Sans can't draw (an emoji or a symbol) is refused at render, with the word named: fix it here.
4. `goat cut plan.json`: cuts the pauses down to a short breath and moves the word times to match. It stops with a message if it would cut more than 60% of the video. Add `"cut": false` to plan.json to keep everything. **If the words are fixed after this step, run `cut` again**; `render` refuses to run on an old cut. Then read `.work-felt-thread/words.json` (the words with their times after the cut) to time the visuals.

<!-- visuals -->
<!-- this section is copied from core/skill-visuals.md by build.py; edit it there -->
## Motion graphics, drawn while it's said

A visual is a small drawing that acts out what is being said: a ticked list, one big word, bars that rise, a before and after, a chat bubble, a browser with a link being typed. Each part draws itself on as its words are said. You decide what is drawn and when. The look decides the fonts, colours, texture, motion and where it sits on the screen.

### How to pick and sketch

1. Run `cut` first, then read `words.json` in the `.work-…` folder. It is the edited video, with the time of every word.
2. Mark the moments worth a visual: a number, a list of 2 or more things, a contrast or a change, steps in order, a place, a key claim, a question and its answer, an announcement. Skip filler.
3. Give each moment one visual at most. Put at most one visual every 6 s or so in a talking video; in a voice-only video, see below (never more than 2 s empty). Put none in the first 0.8 s unless it starts at 0. A visual at 0 is drawn complete on the first frame, which is the thumbnail.
4. Start from the recipe that fits (table below). When none fits, build one from parts: an icon and two words, a ring around a word, three icons in a row. Keep it to one idea, 6 parts at most, and short words taken from the speech.
5. Tie each part to its words with `"say"`, so it draws as it is said.
6. Show a number only when it is said (as digits in the transcript, with `"source": "said"`) or when the user gave it (`"source": "member"`, and quote it back to them when you hand the video over). If nothing was said with numbers, use a `trend` arrow, a before and after, or ticks. Never a chart.
7. Leave fonts, colours, texture, motion and placement to the look.

| When they say… | Use |
|---|---|
| one number that matters (years, clients, a price the user gave) | `count` |
| one word or claim | `big` |
| a part of a whole | `ring` |
| shares of a whole, all given | `ring` with `parts` |
| 2–6 amounts side by side | `bars` |
| one amount at 3 or more times | `line` |
| a change with no numbers ("more clients", "less waiting") | `trend` |
| a change between two states or two numbers | `compare` |
| how to do something, in order | `steps` |
| what you get, what's done | `checklist` |
| two options on 2–4 points | `table` |
| dates or stages in order | `timeline` |
| a place | `pin` |
| a strong line, a customer's words | `quote` |
| a question and its answer, a DM | `chat` |
| an announcement (new, opening, launch) | `news` |
| a website, an app, a prompt or a comment on a phone or computer | `screen` |
| a clear picture no recipe fits | parts: icons, arrows, rings and ticks in a row or a column |
| nothing concrete | no visual (in a voice-only video, keep the one before up) |

**Keep it calm.** One hero per visual (the key value or the takeaway) and everything else quieter. The look's one accent colour marks only that hero. Recipes choose it themselves; in a picture built from parts, put `*stars*` around the key word. A chart carries a `title` with the takeaway in the speaker's own words.

### In plan.json

```json
"visuals": [
  {"start": 0.9, "end": 7.6, "recipe": "checklist", "items": [
    {"text": "Articulation", "say": "articulation"},
    {"text": "Speaking on demand", "say": "speaking on demand"}]},
  {"start": 30.5, "end": 37.0, "row": [
    {"column": [{"icon": "home"}, {"text": "Main feed"}, {"tick": false, "say": "not go on my main feed"}]},
    {"column": [{"icon": "sparkle"}, {"text": "Trial reel"}, {"tick": true, "say": "trial reel"}]}]}
]
```

These use the words of one of our own test clips, and the times only show the shape: take the real ones from `words.json`. The second visual is not a recipe. It is a picture built from parts for that moment.

- **`start` and `end`** are seconds of the edited video. The visual comes in over about 0.5 s from `start` and leaves over about 0.3 s before `end`. An `end` past the video's end keeps it up to the last frame.
- **`say`** is words copied from `words.json`. Capitals and commas don't matter. Parts are matched in the order they are written, each after the one before. If the words aren't found, the render stops and lists what was said there: copy the right words from that list.
- **`at`** is seconds, for a part with no words to tie it to (or when whisper-cpp isn't installed and there is no `words.json`). Parts with neither follow the part before them.
- **One visual at a time,** with at least 1 s of the look between two (in a voice-only video they may follow back to back). Every part must land after the visual is in, and the last one needs 1 s to be read before the visual leaves. The render says what to move when one of these fails.

**Parts:** `text` (1–3 rows split with `\n`; `"style"`: `value`, `title`, `label` or `small`), `number` (kept exactly as written, with its unit), `path` (up to 24 `[x, y]` points in a 0–100 box), `arrow` (right, left, up, down, up-right, down-right), `ring`, `bar`, `tick` (true ✓ or false ✗), `icon` and `image` (a photo in `raw/`). Any part can add `"circle": true`, `"underline": true` or `"frame": true` (the look's panel behind it). Icons: clock, calendar, pin, phone, chat, heart, star, person, people, scissors, car, home, bag, camera, sparkle, money, chip, gear, cursor.

**Layouts:** `"row": […]` side by side, `"column": […]` stacked, `"grid": […]` with `"cols"`, `"stack": […]` (up to 5 images or cards, fanned), and `"axis"` (a baseline with labelled points, `"plot"`: bars, line or dots, and a `"unit"`). At most 6 things in a group, 24 parts and 40 words in a visual.

**Recipes:**

| Recipe | Fields |
|---|---|
| `count` | `number`, `line?` |
| `big` | `text`, `line?` |
| `bars` | `bars: [{label, value, say?}]` (2–6), `unit`, `title?` |
| `line` | `points: [{label, value, say?}]` (3–6), `unit`, `title?` |
| `ring` | `value`, `of?`, `unit`, `label?`, or `parts: [{label, value, say?}]` (2–4) and `unit` |
| `steps` | `items: [{text, say?}]` (2–4) |
| `checklist` | `items: [{text, tick?, say?}]` (2–4) |
| `compare` | `before`, `after` (a text or a number, or `{"text": …, "say": …}`) |
| `trend` | `dir: "up"` or `"down"`, `text` (no digits) |
| `quote` | `text` (1–3 rows), `who?` |
| `timeline` | `points: [{when, what, say?}]` (2–5) |
| `table` | `head: [a, b]`, `rows: [{label, cells: [x, y], say?}]` (2–4); a cell is text, a number, or true/false for a tick |
| `pin` | `place`, `line?` (the map is a drawing, never a real map) |
| `chat` | `message`, `reply?`, `name?` |
| `news` | `headline`, `badge?`, `line?` |
| `screen` | `kind: "browser"`, `"app"` or `"comment"`, `field` (typed in), `button?` (a cursor presses it), `result?` (text, or `{"image": "raw/…"}`) |

### Numbers: only true ones

- Every word, number, date and place on screen comes from what is said or from the user. Never invent a price, a phone number, a date or a figure, not even as an example. If one is missing, ask.
- Any visual with a digit in it needs `"source"`:
  - `"said"`: the number is in the speech. It must be in `words.json` as digits, between 5 s before the visual and its end. When you fix the transcript, write the numbers that are said as digits, so the captions show them too. If one is missing, the render stops and says where it looked.
  - `"member"`: the user typed it in the chat. Quote it back to them when you hand the video over.
  - `"test"`: only for our own tests. It shows a TEST DATA tag. Never use it in the user's video.
- Charts are only bars, a line or a ring. Each has a `unit`. Bars start at 0. There is no scale and no legend: each value is written on its mark. A line has 3 to 6 points. A ring needs `of` (the whole), unless the unit is `"%"`. No chart without real values: when nothing was said with numbers, show it another way.
- A number shows exactly as written, with its separators, decimals and unit. A count-up ends on that exact text.

This is how our own graph tests look, with true counts from the GOAT Academy files (fonts per look), so it carries the TEST DATA tag:

```json
{"start": 2, "end": 8, "source": "test", "recipe": "bars", "unit": "fonts", "title": "Fonts per look",
 "bars": [{"label": "Hype Cut", "value": 1}, {"label": "Glass Ribbon", "value": 2}, {"label": "Fluted Studio", "value": 3}]}
```

### Voice-only videos

A plan with a `"voiceover"` and no clip with its own speech (no clips, or only photos and silent clips) is a voice-only video. The look draws its own background, and the visuals carry the video.

- **The user brings the voice:** an ElevenLabs file or their own recording, copied into `raw/`. These skills never make a voice.
- **A voice-only video always needs `transcribe` (whisper-cpp):** its captions come from it, and `cut` stops without it. This holds in every look. Where step 2 says to skip `transcribe` when whisper-cpp isn't installed, that's only for clips with their own speech. Here, help the user install whisper-cpp first.
- **For Mongolian, ask for the script too,** and put it in `"script"` (a `.txt` file in `raw/`, or the text itself). The words then come from the script exactly, and Whisper only times them. `transcribe` still writes them to `transcript.json`, where the user can fix a word.
  - "the script doesn't match the voice (N% of its letters found)" means the two don't go together: the wrong file, a script from another draft, or a script for only part of the voice. Ask the user for the whole script the voice reads.
  - A very long script (over 6000 letters) is refused: split the voice into parts under 4 minutes, each with its own script.
- There's no pause cut: the voice file is already finished.
- The video lasts as long as the voice, plus a 0.6 s hold at the end. Captions are always on.
- **Photos or clips under the voice** must run at least the voice plus 0.6 s in all (give each photo a `"dur"`), or `prep` stops and says how long they need to be. Footage past that is cut off.
- **The first visual starts at 0,** and the screen is never empty for more than 2 s. Visuals may follow each other back to back. To close a gap, add a visual or keep the one before it up longer.
- Anything shown on a phone or a computer (a website, an app, a prompt being typed, a comment) is a `screen`.

Your look's own section below says where its visuals sit, which options it takes, any recipe it refuses, and gives an example.
<!-- /visuals -->

<!-- frames -->
<!-- this section is copied from core/skill-frames.md by build.py; edit it there -->
## Frame modes and format

Your look's own section says which of these it takes. A plan that asks for one it doesn't take stops at render and says what to remove.

- **`"format"`** in plan.json: `"9:16"` (the default, 1080x1920, for Reels and TikTok) or `"16:9"` (1920x1080, for YouTube). A phone video in a 16:9 plan is cropped to fill the wide frame, so it comes out zoomed in about 1.8x. Give each clip a `"cy"` (0 = keep the top, 1 = keep the bottom; 0.25 or so for a person filmed from the chest up) so the face sits high and the captions stay under the chin, then look at a frame.
- **`"mode"`** on a visual changes the whole frame while that visual is up, then the face comes back full screen:
  - `"split"`: the graphic on a panel and the face beside it, both big. Use it for most points. 9:16: the panel is the top half (y 0–1000) and the face the bottom (y 1000–1920), with the caption on the line between them. 16:9: the panel is the left part (x 0–1104) and the face the right (x 1104–1920).
  - `"full"`: the graphic fills the frame and the face is gone. Use it for the one moment that carries the video: the key word, a list, a before and after.
  - `"pip"`: the graphic fills the frame and the face stays in a small circle at the top left (280 px). Use it when the graphic needs the room but the speaker should stay in view.
- The face is found on a still at the start of each split or pip and placed in its box. If no face is found there, the footage is centred and the render says so: look at that frame.
- **Pace.** In a framed run, cut to a new framed visual every 2–3 s as the speech moves on to a new point (touching framed visuals are hard cuts). This replaces "one visual every 6 s", which is for visuals over the face. When one graphic builds while he talks (a matrix filling, a diagram branching, a list growing), make it one visual and give each part the "say" of its word: up to 24 parts and 40 words, each landing as it is said, in the order they are said. Between framed runs, give the face full screen for a beat (1 s or more) now and then, so the video doesn't turn into slides.
- **Hard cuts.** Two framed visuals that touch (the next `start` is the last one's `end`) swap on that frame: no fade between them. Each still needs its own words said after it comes in, and 1 s to be read. A framed visual next to a visual without `"mode"` keeps the usual rule: 1 s of the look between them, or, only when your look allows exact replaces (its own section says so), start the next one exactly at the last one's `end`.
- **`"captions": "word"`** in plan.json shows one big word at a time (140 px down to 72) while the face is full screen, and the usual 2–4 words in the caption line while a framed visual is up. Each word shows once, in the state it is said in. Off by default; plain white either way.

### Recipes from the reels

Recipes taken from reels, for framed runs or over the face. Only a look that takes the frame modes draws them: any other look refuses them and lists the recipes it draws. Their words come from the speech only, like every visual's: a `source`'s `site` is the site said, or the one the user gave.

| When they say… | Use |
|---|---|
| a fact, with where it's from (a post, a site, a study) | `source` |
| one share of a whole | `stat` |
| one thing leading to another | `link` |
| four cases on two axes | `matrix` |
| he searched for something, or what people search | `search` |
| one thing that splits into 2–4 (a person and the roles they grow into, a choice and what comes of each) | `branch` |
| a share of a group, with its numbers said ("1 in 3", "7 of 23"; "most people" only when the share is said too) | `crowd` |

| Recipe | Fields |
|---|---|
| `source` | `site`, `headline` (1–3 rows), `key?` (words copied from one row of the headline, or `{"text": …, "say": …}`: the accent, underlined as it's said, or as the headline finishes writing when it has no `say`), `label?` (`"SOURCE"` unless given), `say?` |
| `stat` | `number` (digits with its unit, like `"33%"`; it needs `"source"`), `of?` (the whole its bar fills toward, unless the unit is `"%"`), `label`, `say?` |
| `link` | `from`, `to`: a text, or `{"icon": …, "text": …, "say": …}`; the arrow draws on the `to` card's `say`, and the card lands just after it |
| `matrix` | `cells: [{title, line?, say?, key?}]` (exactly 4, in reading order: top left, top right, bottom left, bottom right; `"key": true` tints the cell he stresses, one at most to keep one accent), `x` (under the bottom right), `y` (over the top left) |
| `search` | `query` (typed into the bar), `results: [{text, say?}]` (2–4, each landing on its say), `say?` on the window |
| `branch` | `top`, `below` (2–4): each a text or `{"icon": …, "text": …, "say": …}`. The top is the accent; each line draws down as its child's `say` is said, and the child lands with it. Four children in a 9:16 split get about 190 px each (some 12 letters) |
| `crowd` | `of` (how many in all, 2–100) and `marked` (how many of them, 1 to `of`): the share as said, so it needs `"source"`; `label`; `layout?` (`"grid"`, the default, marks the first ones; `"ring"` spreads them round); `say?` (the marked dots fade in on it). Under 10 in all, each counts as ⌈30 / `of`⌉ dots: "1 in 3" draws 30, 10 marked |
<!-- /frames -->

<!-- scenes -->
<!-- this section is copied from core/skill-scenes.md by build.py; edit it there -->
## Scenes: a Prompt Motion graphic in a visual's box

A scene is a small HyperFrames page that draws one visual. Use it only for a moment no recipe can draw: a shape that morphs, a dot drawing a graph. Say it in one sentence first. Recipes come first. One scene on screen at a time, like any visual.

### Pick a recipe and adapt it

- Open `references/scenes/INDEX.md`. Pick a recipe by its move and its families. Open its file.
- Keep its credit comment inside the scene: `<!-- from Prompt Motion <slug>, prompt © <creator> -->`.
- Keep its direction and its banned list.
- Swap its beat grid for the times the words are said. Read them in `words.json`. A scene's time starts at 0 on its own first frame, so local seconds = the word's start − the visual's `start`.
- Drop the build steps that HyperFrames already does: Playwright, frame export, tmix blur, audio, loops.
- Cut the recipe down to the one sentence it must carry.

### The file

- Put it at `scenes/<id>.html`, next to plan.json. `<id>` is lower case with hyphens, like `dot-graph`. It can't be `main`. One file per visual: a second visual needs a copy with its own name.
- Everything goes inside `<template>…</template>`. The root element has `data-composition-id="<id>"` (the file's name), `data-width` and `data-height`.
- The size is the visual's box. 9:16: split 840x650, full 840x830, pip 840x520. 16:9: split 960x876, full 1728x876, pip 1418x876. A visual without `"mode"` uses the look's own stage: its own section gives it.
- The length is the visual's `end − start`. A shorter timeline holds its last frame.
- The skeleton (fill in the id, the size and the font):

```html
<template>
  <style>
    [data-composition-id="<id>"] { position: relative; width: <W>px; height: <H>px; font-family: "<a font of the look>"; }
  </style>
  <!-- from Prompt Motion <slug>, prompt © <creator> -->
  <div data-composition-id="<id>" data-width="<W>" data-height="<H>">
    <!-- every word goes here, in the markup -->
  </div>
  <script>
    const tl = gsap.timeline({ paused: true });
    // tl.from(".x", { opacity: 0, duration: 0.5, ease: "power4.out" }, <local seconds>);
    window.__timelines = window.__timelines || {};
    window.__timelines["<id>"] = tl;
  </script>
</template>
```

### Seek-driven GSAP only

- Build one paused GSAP timeline at load and register it as `window.__timelines["<id>"]`. HyperFrames moves it to each frame.
- Never use: `Math.random`, `gsap.utils.random` or `shuffle`, a `"random(…)"` value, a stagger `from: "random"`, `Date.now`, `new Date`, `performance.now`, `setTimeout`, `setInterval`, `requestAnimationFrame`, `element.animate()`, SVG `<animate>`, `<animateTransform>`, `<animateMotion>` or `<set>`, CSS `@keyframes`, `transition:` or `animation:` (with or without `-webkit-`).
- Load nothing but the two GSAP scripts the look already loads. No other URL, image, font file or stylesheet. Draw everything in code.

### Fonts and colours

- Use only the look's fonts: the families in its `@font-face` rules. Set `font-family` on the root, so Mongolian Ө and Ү draw.
- Write `font-family` and `font-size`. The `font:` shorthand is refused.
- Every text is 28 px or more, at 4.5:1 contrast against what it sits on, and a scene shows 40 words at most.
- Use the look's colours: the variables in the `:root` of its `look.css`.

### Words and numbers

- Every word is in the markup, taken from what is said or what the member gave. Never write a word from script (`textContent`, `innerHTML`, a string passed to `append` or `prepend`, `nodeValue`, canvas text) or from CSS `content`.
- A visible digit needs `"source": "said"` or `"member"` on the visual, by the same rule as every visual. `"test"` is refused. No made-up numbers.

### The house banned list

Glows. Particle bursts. Crossfades. Bouncy or elastic easing. Text in the corners. Dead time. Anything that looks like a template. And the design floor: never ease-in. Enters use the look's `goat.out`, moves use `goat.inOut`.

### In plan.json

```json
{"start": 12.0, "end": 16.5, "mode": "full", "scene": "scenes/dot-graph.html"}
```

Render checks the file first. It refuses with the file, the rule and the fix. A look that doesn't play scenes says so: remove `"scene"` from that visual. A scene that replaces another on the same frame swaps on that frame.
<!-- /scenes -->

## Visuals in Felt Thread

**Where they sit.** Frame modes work as the section above says: `split`, `full` and `pip`. A framed visual cuts in on its word and cuts out with no fade, and the face comes back full screen. A visual without `"mode"` is a felt cutaway over the face, on a stage of 840x830 (840x700 with `"captions": "word"`), or 1728x876 in 16:9 (1728x736 with `"captions": "word"`). A scene written for it uses those sizes.

**What the thread does on its own.**
- Lines, arrows, axes, icons, rings and loops are sewn in running stitch. The tallest bar and a stat's fill are filled with satin stitch. A key cell gets a sewn border, and a key node a darker pill with a red thread under its words. A key word's underline is sewn under it.
- When a graphic is done, the thread lies loose until the next one comes. Two cases leave the loose tail out: a pip whose only stitches are its ring, and a graphic where every way the tail could lie would cross its words.
- Between graphics the thread rests top left (two stitches and a loose curl), or in the next corner (clockwise) clear of the speaker's head and the captions. When no corner is clear, it rests out of sight that time.

**Pace.** The thread sews about 900 px a second, so a graphic with long lines needs its time. A part said quickly sews faster, to land on its word.

**What it draws.** All 23 recipes are drawn and none is refused. Words are Alegreya Sans. In numbers, the digits and their separators are set in the serif (Alegreya) and letter units stay in the sans. Keep key words in the style's own weight: emphasis comes from colour and stitch, not a heavier face.

**Scenes** use the families "Alegreya Sans" and "Alegreya" and the `:root` colours of `look.css`. Exact replaces are allowed: a visual may start exactly where the last one ends.

Auto sound effects: a soft swish as each graphic comes in, a quiet click as a line starts sewing or a part lands, typing under typed text; none within 0.5 s of another.

<!-- audio: this section is copied from core/skill-audio-node.md by build.py; edit it there -->
## Sound effects, voice-over and music

**Sound effects are on by default.** The look adds its own (see "Auto sound effects" above). They are made in code, so there's nothing to license, and they sit quietly under the voice.
- Turn them off: `"sfx": false`. Make them quieter or louder: `"sfx": {"volume": 0.6}`.
- Add one: `"sfx": {"add": [{"sound": "ding", "at": 4.2}]}`. Sounds: whoosh, swish, pop, click, type, shutter, boom, thud, hit, riser, ding, notify, shimmer, paper, tape, marker, projector, tick. `type`, `marker`, `projector` and `riser` also take `"dur"` in seconds; a riser should end on the moment it builds to.
- Let the user hear one render before adding more. Too many sounds feel cheap.

**Voice-over.** If the user wants to talk over the video, ask them to record it on their phone (a voice memo is fine: m4a, mp3 or wav) and copy it into `raw/`. Then add `"voiceover": {"src": "raw/vo.m4a", "at": 0.5}` (`at` = when it starts; optional `"volume"`). While the voice plays, the clips' own sound and the music dip automatically. Run `node SKILL_DIR/scripts/goat.mjs probe raw/vo.m4a` to get its `speech` spans and time the words on screen to them. How long the clips must run: when a clip has its own sound, the clips must add up to at least the voice-over's length (if not, the render warns and the voice is cut off where the video ends). When none does (photos, silent clips, clips with `"sound": false`), the voice is the speech: `prep` stops if the clips add up to less than the voice plus 0.6 s and says how long they need to be, and footage past that is cut off; with no clips at all, the video lasts the voice plus 0.6 s. Recording tips for the user: a small quiet room (a parked car or a wardrobe works), phone about 20 cm from the mouth, read the script out loud once before recording.

**Music.** `"music": {"src": "raw/song.mp3", "volume": 0.25}`. Only use music the user has the rights to. Music added inside the Instagram/TikTok app is the safe choice, so suggest that first.
<!-- /audio -->

## 4. Render and check

`goat render plan.json`

It finds the face, grades the footage, draws the felt and the thread, mixes the sound and writes the MP4 plus a contact sheet (one frame per second) at `.work-felt-thread/sheet.jpg`. Run the next render only after the last one ends.

Read the contact sheet, then pull full-size frames 0.4 s after each visual starts and 0.1 s before it ends, never at `end` itself (it is usually already the next clip). Check that:
- the thread stays inside the frame, and between graphics it rests in a corner clear of the face;
- every word is spelled right (Ө ө Ү ү!) and whole;
- the captions are plain white and clear of the graphics;
- in a split or pip, the face sits in its box and isn't cut off. If the render says no face was found, the footage is centred: look at that frame.

If a render fails twice, stop and explain the error in plain words. Don't loop.

## 5. Hand over

Tell the user where the file is (`output/felt-thread.mp4`) and that it is ready to post. Music can be added in the Instagram/TikTok app.

## Rules

- Every word and graphic on screen comes from what this video says, or from what the user gave you. The examples in this file are only examples: never put them in a video. If the user hasn't given the words, ask.
- Any digit on screen needs its source: said, or given by the user. Never invent a price, number or date; ask.
- Use only the fonts bundled in `SKILL_DIR/fonts` (Alegreya Sans and Alegreya; they have Ө ө Ү ү). Don't swap in other fonts.
- Captions stay plain white with no highlight, pop or bounce.
- The speech model and Chrome run on the user's computer. Nothing is uploaded.
- The output is 1080x1920 or 1920x1080 (the plan's format), 30 fps, H.264, sound normalised to -14 LUFS.
