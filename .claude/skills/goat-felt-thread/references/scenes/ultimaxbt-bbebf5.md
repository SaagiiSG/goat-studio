# Orange dot motion system

- Creator: [@ultimaxbt](https://x.com/ultimaxbt/status/2107486052550062398)
- Prompt Motion: https://prompt-motion.com/ultimaxbt-bbebf5
- Video: https://media.prompt-motion.com/ultimaxbt-bbebf5/video.1fb88a84.mp4
- Size: 1920x1078
- Stack: HTML
- Content tags: kinetic-type, shapes, music
- Posted: 2026-10-06

Prompt © its creator, copied verbatim from prompt-motion.com. Used with credit.

## Move

One orange dot travels through every scene and becomes each graphic: the dot over an "i", a ball tracing a spring graph to a "+22%" callout, a circle that fills the frame, a halftone field.

## Fits

morph, chart, kinetic type

## Adapt

- The "Spring" beat alone is a 2–3 s chart insert: the dot jumps off a word, draws a curve that overshoots and settles beside a % callout. The graph is drawn from the same function that moves the dot.
- Use the dot as the speaker's recurring accent across inserts (same colour, same size) so separate inserts feel like one system.
- 9:16: graph in the top panel, callout above the face line. 16:9: graph on the right 55%.
- Drop the orbiting words and halftone reveal, unless you use them as a 3–4 s end card.

## Prompt

```text
<inputs>
Ask me for: a short label for the opening toggle, one hero word, a percentage for the graph, the text for the final card, one accent color, and a track with a clear beat.
</inputs>

<direction>
A 2D motion design film in 16:9. Use a warm off-white canvas, near-black backgrounds, bold typography and one vivid orange accent. The orange dot connects every scene: it starts in the UI, becomes the dot over a letter, traces a spring graph, grows into a shape and returns on the end card. A cursor makes the opening click feel real. Keep the motion sharp and controlled, with small spring overshoots and no dead time.
Banned: stock footage, gradients, glows, particle bursts, random transitions and motion that isn't connected to an element already on screen.
</direction>

<structure>
Around 15 seconds, with a visual change on every major beat.
Open: a cursor clicks the orange toggle beside "Reduce Motion". The letters bend and move into place until only "Motion" remains, with the orange dot above the "i".
Spring: the dot jumps away from the word and lands on a graph. Its path draws a spring response, overshoots the target and settles beside a "+22%" callout.
Shape: the dot shoots across a line, grows into an orange circle and fills the frame. A black rounded square rotates inside it, then stretches into a pill. The scene contracts to a single orange dot on black.
Type: words like "SPRINGS", "EASING", "KINETIC TYPE", "3D" and "SOUND" orbit the dot. The circle of type opens out into a field of tiny dots.
Reveal: the halftone field expands and flips to black, revealing the final card: "Opus 5.5", "Motion designer." and "0 keyframes".
Return: the orange dot moves back through the halftone, graph and toggle. Match the final frame to the first so the video loops cleanly.
</structure>

<build>
1. One HTML file, 1920x1080 at 60fps. Compute every visual from time inside seek(t): no CSS transitions, timers or state carried between frames.
2. Use closed-form springs for the toggle, bouncing dot and graph. Draw the graph from the same spring function that moves the dot.
3. Animate letters individually for the "Reduce Motion" to "Motion" transformation. Keep the orange dot attached to the "i" until it begins its jump.
4. Make the orange circle, rotating square and pill different states of the same shape. Preserve its position and motion through each transformation.
5. Place the orbiting words along a circular path, then move their letters outward to hand the frame over to the halftone grid.
6. Draw the halftone as a grid of dots whose sizes respond to the orange dot. Let it grow past the frame edges before revealing the end card.
7. Sync the click, dot landing, graph peak, shape changes and final title to measured beats. Render one frame per beat to check the pacing before the full export.
</build>

<gotchas>
The graph and dot must follow the same motion or the spring will feel fake. Keep the orange accent consistent across every scene. Give outgoing and incoming text separate timing so letters don't overlap. When a shape fills the screen, scale it past all four corners. Match the cursor, dot and typography in the first and last frames to avoid a loop stutter.
</gotchas>

<start>
Ask me for the inputs, then show me the beat map and four stills (toggle, graph, kinetic type, end card) before building the full video.
</start>
```
