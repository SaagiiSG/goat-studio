# Paper-style product launch film

- Creator: [@ik_builds](https://x.com/ik_builds/status/2103890476885585923)
- Prompt Motion: https://prompt-motion.com/ik-builds-b8bdcf
- Video: https://media.prompt-motion.com/ik-builds-i-was-quoted-3000/video.12e81ac7.mp4
- Size: 1920x1080
- Stack: HyperFrames + GSAP
- Content tags: charts, diagrams, music
- Posted: 2026-09-26

Prompt © its creator, copied verbatim from prompt-motion.com. Used with credit.

## Move

A paper-light canvas with marker notes that draw on, huge kinetic type and hard light/dark switches: a new idea every 1.5–2 s, with a sound on every hit.

## Fits

collage, kinetic type, diagram. Also works as a whole-video style.

## Adapt

- Already HyperFrames + GSAP and already paced at 1.5–2 s per idea, the closest match to the target rhythm.
- Fill the {{PRODUCT}}, {{BANNED_WORDS}} etc. slots from the speaker's script. Keep "no invented results: no %, multipliers, customer names or figures".
- Caveat handwriting drawn on with stroke-dashoffset becomes annotation arrows and notes beside the face in split-screen.
- 9:16: stack the type in the top panel. 16:9: notes beside the face. Check that Anton and Caveat cover Cyrillic before using them with Mongolian text.

## Prompt

```text
Create a 15s motion-graphics film explaining {{PRODUCT}}. HyperFrames + GSAP, no voiceover, no footage.
Style: paper-light canvas, marker notes that draw on, real physics, huge kinetic type,
hard light/dark switches, a new idea every 1.5–2 s, a sound on every hit.

COPY: read {{POSITIONING_DOCS}} first. {{ONE_LINER}} For {{AUDIENCE}}. {{WHAT_IT_DOES}}
Name what the product learns, never the abstraction.

RULES
- No chrome (scrubber, timecode, fps, headers). No animator jargon on screen
  ("squash", "stagger", "easing"...). Every word speaks to the buyer.
- No invented results: no %, multipliers, customer names or figures.
- Never use: {{BANNED_WORDS}}.
- Logo: real mark {{LOGO_FILE}} + "{{PRODUCT}}" in {{WORDMARK_FONT}}; never a boxed logo file.

CRAFT
- Colours {{COLOR_CANVAS}} / {{COLOR_INK}} / {{COLOR_ACCENT_1}} / {{COLOR_ACCENT_2}}; notes in the
  accents; dark mode = charcoal matching the palette.
- Fonts {{BRAND_FONTS}}; Anton for kinetic type; Caveat handwriting via stroke-dashoffset.
- Real easing, squash/stretch, stagger, overlap, onion skin, smear, follow-through. Check the
  HyperFrames registry first. Set every from-state at t=0 (seek-safe); never cover an exit.
  One primary move per transition; no generic push/slide/rotate-swing.
- Music in sections: drums drop on the dark switch and while the ball is airborne, slam back
  on the type and the logo. SFX: pops, pen scribbles, whooshes, logo sub-hit. CC0 or generated
  only; log sources. Master -14 LUFS, -2 dBTP, re-measured after AAC encode.
```
