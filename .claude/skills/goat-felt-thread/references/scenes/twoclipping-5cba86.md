# Shape morphing through UI states

- Creator: [@twoclipping](https://x.com/twoclipping/status/2103273003555402193)
- Prompt Motion: https://prompt-motion.com/twoclipping-5cba86
- Video: https://media.prompt-motion.com/twoclipping-opus-5-5-is-f-cking/video.eef090ae.mp4
- Size: 1440x1440
- Stack: HTML + Playwright
- Content tags: product-ui, charts, music
- Posted: 2026-09-24 · Twin: demonugc-4c5753 posted the identical prompt a day later.

Prompt © its creator, copied verbatim from prompt-motion.com. Used with credit.

## Move

One rounded shape never cuts: it morphs its size, radius and colour from button to loader to check to player to slider to toggle to tabs to a self-drawing chart to ⌘K to toast, while a cursor drives each change.

## Fits

morph, UI demo, chart

## Adapt

- Keep 3–4 states that match the sentence ("you click, it loads, done" = button, loader, check), one state per stressed word at 0.6–1 s each. Drop the player and volume-slider chain.
- Replace the 120 BPM grid with word timestamps: each morph lands on a word onset.
- 9:16: the shape lives in the top panel, and the camera zoom fills the panel, not the whole frame. 16:9: shape on the right half, face on the left.
- Keep the build rules (closed-form springs summed per target change, separate enter/exit timing for text swapped inside the shape). Drop the loop requirement.

## Prompt

```text
<inputs>
Ask me for: 8 to 12 UI states I want the shape to become (e.g. button, loader, player, slider, toggle, tabs, chart, command palette, toast), pure black and white or one accent color, and a royalty-free song around 120 BPM (e.g. Mixkit, free for commercial use).
</inputs>

<direction>
Dribbble-level UI motion. One shape, never cut: every state is the same element morphing its size, radius and color while its content swaps with a short blur. A cursor drives every change with real clicks and drags. Light warm-gray canvas, black and white components, one clean UI font (Geist). Springs everywhere, a tiny overshoot at most. The camera zooms so each state fills the frame. The last frame is the first frame, so it loops.
Banned: bouncy easing, particle bursts, glows, gradients on UI chrome, mismatched icon strokes, dead time, anything that looks like a template.
</direction>

<structure>
120 BPM, 7 bars, something happens on every beat.
Button → loader → check → dynamic island → music player with a play/pause morph → scrub the progress bar → it becomes a volume slider that stretches when dragged past max → a toggle flips on the beat → the knob becomes a liquid tab indicator → the tabs open into a chart that draws itself, with a tooltip on hover → it collapses into ⌘K → type to filter → enter → toast → back to the button.
</structure>

<build>
1. One HTML file, square 1440x1440. Every style is computed from time inside seek(t): no CSS transitions, no timers, no state carried between frames.
2. Springs are closed-form step responses. A value that changes target many times is the sum of one spring per change, so it stays a pure function of time.
3. The tab indicator's two edges ride different springs, so the leading edge stretches ahead of the trailing one. Same trick for the toggle knob.
4. Drags are direct manipulation: while the cursor is held, the value is computed from its position. On release it springs back from wherever it was.
5. Analyze the song with numpy for the beat grid and start on a downbeat. Place every UI sound by its measured peak.
6. Render with Playwright: 4 subframes per frame, blended with ffmpeg tmix for motion blur at 60fps.
7. Render one frame per beat before the full render. Fix anything off the grid, cramped or hard to read.
</build>

<gotchas>
Never put will-change on anything the camera scales or the text renders blurry. Text that swaps inside a morphing container needs its own enter and exit timing or it overlaps. Make the last frame identical to the first, cursor position and speed included, or the loop stutters.
</gotchas>

<start>
Ask me for the inputs, then show me the state list on the beat grid before you write any code.
</start>
```
