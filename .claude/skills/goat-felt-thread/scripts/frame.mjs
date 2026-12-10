// The frame a plan's "format" asks for: its size in px and its safe box [x0, y0, x1, y1]. Node built-ins only.
// 9:16's safe box is where nothing is covered by Reels/TikTok buttons (Meta + TikTok guides combined): prices, phone
// numbers and offers go there, and below y 840 they keep left of x 780 (TikTok's side column). 16:9's is 5% in from
// each edge.
export const FORMATS = {
  "9:16": { W: 1080, H: 1920, SAFE: [120, 270, 960, 1248] },
  "16:9": { W: 1920, H: 1080, SAFE: [96, 54, 1824, 1026] },
};

// A plan without "format" is 9:16.
export function formatOf(plan) {
  const name = plan?.format ?? "9:16";
  if (!Object.hasOwn(FORMATS, name)) throw new Error(`"format" is "9:16" or "16:9", not "${name}"`);
  return { name, ...FORMATS[name] };
}

// A look renders the formats its look.mjs lists in `export const FORMATS` (9:16 only when it lists none).
export function checkFormat(plan, formats = ["9:16"]) {
  const { name } = formatOf(plan);
  if (formats.includes(name)) return;
  const [only] = formats;
  throw new Error(`this look renders ${only} only: ${only === "9:16" ? 'remove "format"' : `set "format": "${only}"`} or pick a look that does ${name}`);
}

// Frame modes a visual may ask for with "mode" (a look opts in with SKIN.frames): the graphic panel beside the face
// (split), over the whole frame (full), or over it with the face in a circle (pip).
export const MODES = ["split", "full", "pip"];
const EPS = 1e-6;
// Each mode's boxes in px of the format's frame: the panel, the face (a box, {circle: box}, or null), the stage the
// visual lays out in, the caption box. "face" is the face full frame between framed visuals: its caption box is the
// look's own in 9:16 (null), and word is the box "captions": "word" shows one word at a time in.
const BOXES = {
  "9:16": {
    split: { panel: [0, 0, 1080, 1000], face: [0, 1000, 1080, 1920], stage: [120, 270, 960, 920], caption: [120, 950, 960, 1050] },
    full: { panel: [0, 0, 1080, 1920], face: null, stage: [120, 270, 960, 1100], caption: [120, 1130, 960, 1248] },
    pip: { panel: [0, 0, 1080, 1920], face: { circle: [120, 270, 400, 550] }, stage: [120, 580, 960, 1100], caption: [120, 1130, 960, 1248] },
    face: { panel: null, face: [0, 0, 1080, 1920], stage: null, caption: null, word: [120, 1000, 960, 1200] },
  },
  "16:9": {
    split: { panel: [0, 0, 1104, 1080], face: [1104, 0, 1920, 1080], stage: [96, 54, 1056, 930], caption: [96, 960, 1824, 1026] },
    full: { panel: [0, 0, 1920, 1080], face: null, stage: [96, 54, 1824, 930], caption: [96, 960, 1824, 1026] },
    pip: { panel: [0, 0, 1920, 1080], face: { circle: [96, 54, 376, 334] }, stage: [406, 54, 1824, 930], caption: [96, 960, 1824, 1026] },
    face: { panel: null, face: [0, 0, 1920, 1080], stage: null, caption: [96, 960, 1824, 1026], word: [96, 820, 1824, 1000] },
  },
};
export const frameBoxes = (mode, fmt) => structuredClone(BOXES[fmt.name][mode]);

// The footage's CSS transform (origin top left: translate(x, y) scale(scale)) that fits the face into box, a
// rectangle or {circle: box}. A rectangle is covered edge to edge with the head's centre at its middle, 40% down; a
// circle is zoomed so the head is 0.6 of it, centred. Clamped so the footage still covers the whole box. With no head
// ([x0, y0, x1, y1] in the frame, or null; one with no width, no height or a non-finite edge counts as none), the
// frame's centre goes to the box's.
const real = (h) => Array.isArray(h) && h.length === 4 && h.every(Number.isFinite) && h[2] > h[0] && h[3] > h[1];
export function faceCrop(box, head, { W, H }) {
  if (!real(head)) head = null;
  const round = !Array.isArray(box), [x0, y0, x1, y1] = round ? box.circle : box, w = x1 - x0, h = y1 - y0;
  const scale = Math.max(w / W, h / H, round && head ? (0.6 * w) / (head[3] - head[1]) : 0);
  const [hx, hy] = head ? [(head[0] + head[2]) / 2, (head[1] + head[3]) / 2] : [W / 2, H / 2];
  const ty = head && !round ? y0 + 0.4 * h : (y0 + y1) / 2;
  const fit = (t, lo, hi) => Math.min(Math.max(t, lo), hi);
  return { scale, x: fit((x0 + x1) / 2 - scale * hx, x1 - scale * W, x0), y: fit(ty - scale * hy, y1 - scale * H, y0) };
}

// The frame's states over the edited video, 0 to dur with no gaps: each framed visual from placeVisuals in its mode,
// and the face full frame between them (unframed visuals sit over the face). A framed visual replaced by an unframed
// one hands the frame back to the face as the next one starts; one that stays holds it to dur.
export function frameStates(placed, dur, fmt) {
  const out = [], face = (start, end) => end > start + EPS && out.push({ start, end, mode: "face", boxes: frameBoxes("face", fmt) });
  let t = 0;
  placed.forEach((p, i) => {
    if (!p.mode) return;
    const end = p.stays ? dur : Math.min(p.end, placed[i + 1]?.start ?? Infinity);
    face(t, p.start);
    out.push({ start: p.start, end, mode: p.mode, boxes: frameBoxes(p.mode, fmt) });
    t = end;
  });
  face(t, dur);
  return out;
}

// Each state with its footage crop (null for full: no footage shows), heads[i] being state i's head box or null. A
// split or pip with no head is centred, with a note.
// It prints that note for each such state, so call it once per render.
export function frameCrops(states, heads, fmt) {
  return states.map((s, i) => {
    const head = real(heads[i]) ? heads[i] : null;
    if (!head && (s.mode === "split" || s.mode === "pip"))
      console.log(`[goat] note: no face found at ${s.start.toFixed(2)} s, so the footage is centred there`);
    return { ...s, crop: s.mode === "full" ? null : faceCrop(s.boxes.face, head, fmt) };
  });
}
