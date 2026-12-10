// 17 Felt Thread · Эсгий утас: the talking footage graded warm and soft, each graphic on grey felt in every frame mode
// (split, full, pip, or a felt cutaway over the face), its strokes sewn on by one red wool thread, light Alegreya type
// on the felt, plain white captions. 9:16 and 16:9.
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { checkSkin, stageImages } from "./scripts/visuals.mjs";
import { placeVisuals, visualSfx, spaceSfx } from "./scripts/visual-time.mjs";
import { formatOf, frameBoxes, frameStates, frameCrops } from "./scripts/frame.mjs";
import { headsAt } from "./scripts/cutout.mjs";
import { missing, textWidth } from "./scripts/fonts.mjs";
import { softCorners, sew, restsOf, restClear } from "./thread.mjs";

export const NAME = "felt-thread";
export const TALKS = true;
export const FORMATS = ["9:16", "16:9"];

// felt the ground and feltHi its lightest patch (the worst ground for the light inks), patch a raised felt card and
// patchKey a key one, the madder thread with its twist's light and shadow, grey tacking thread, the inks, the captions
export const PALETTE = { felt: "#55504A", feltHi: "#605A54", patch: "#46423D", patchKey: "#3B3733", thread: "#D04A3C",
  threadHi: "#EE9A86", threadLo: "#1E0B09", tack: "#8C847A", ink: "#F4EFE6", muted: "#DCD5C9", caption: "#FFFFFF" };

const font = (f) => join(dirname(fileURLToPath(import.meta.url)), "fonts", f);
export const FONTS = { medium: font("AlegreyaSans-Medium.ttf"), bold: font("AlegreyaSans-Bold.ttf"),
  extra: font("AlegreyaSans-ExtraBold.ttf"), serif: font("Alegreya[wght].ttf") };

// factor: each Alegreya Sans file is its own weight (1), raised so numbers drawn in Alegreya 700 (1.0256 x its default,
// summed over Latin, Cyrillic and digits as the other skins measure) are never wider than measured: "0123456789 ,.%₮"
// needs 1.006 in ExtraBold, 1.017 in Bold, 1.031 in Medium. on: the felt's lightest patch, the worst ground text sits on
const style = (file, weight, factor, max, min, color = PALETTE.ink) => ({ file, weight, factor, max, min, color, on: PALETTE.feltHi });
export const SKIN = {
  place: "cutaway",
  // unframed: the full mode's stage (inside the safe box, 30 px over the caption box); with "captions": "word" it
  // ends 30 px over the one-word box, which shows over it (9:16 840x700, 16:9 1728x736: ruling F-1)
  stage: (v, plan) => {
    const fmt = formatOf(plan), [x0, y0, x1, y1] = frameBoxes("full", fmt).stage;
    return [x0, y0, x1, plan?.captions === "word" ? frameBoxes("face", fmt).word[1] - 30 : y1];
  },
  styles: { value: style(FONTS.extra, 800, 1.006, 200, 64), title: style(FONTS.extra, 800, 1.006, 84, 40),
    label: style(FONTS.bold, 700, 1.017, 64, 32), small: style(FONTS.medium, 500, 1.031, 36, 28, PALETTE.muted) },
  // bar fades, never wipes: a wipe would clip the stitches sewn inside it (Ruling P10)
  reveal: { text: "fade", number: "fade", stroke: "draw", bar: "fade", ring: "draw", icon: "draw", image: "fade" },
  counts: false,
  variants: 1,
  replace: true,
  frames: true,
  flashes: { enter: false, exit: false },
  pace: { draw: 0.9 },
  // strokes keep their path with soft corners; the stitches are sewn along it in look.js (thread.mjs, Decision 14)
  texture: softCorners,
  // a thread pull (swish) as each graphic comes in, a click as each part sews or lands; no exit sound
  sounds: { enter: ["swish", 0.15], draw: ["click", 0.12], land: ["click", 0.09], tick: ["click", 0.12], type: ["type", 0.15] },
};

// voice: false, since a voice-over here always comes with clips, so a bare canvas's never-empty rules don't apply
export const place = (plan, ctx) => placeVisuals(plan.visuals ?? [], ctx?.dur ?? Infinity, SKIN,
  { plan, words: ctx?.words ?? null, voice: false });

// the visuals' sounds, none within 0.5 s of another (Decisions 7, 21)
export const sfx = (plan, ctx) => spaceSfx(visualSfx(place(plan, ctx), SKIN));

export function validate(plan) {
  checkSkin(SKIN); // its stage probe is 9:16's; compose checks each stage against the plan's own safe box
  if (plan.voice && !plan.clips?.length)
    throw new Error("Felt Thread sews beside a talking face: it needs the clips. For a voice-over with no footage, pick another GOAT look");
  place(plan);
}

// The footage, warm and soft like wool in daylight: lifted blacks, a warm cast (shadows and mids), a little less
// contrast and colour, and a slight softness
export const GRADE = "colorlevels=romin=0.075:gomin=0.06:bomin=0.05,colorbalance=rs=0.03:gs=0.01:bs=-0.03:rm=0.05:gm=0.02:bm=-0.04:rh=0.02:bh=-0.02," +
  "eq=contrast=0.93:saturation=0.85,gblur=sigma=0.6";
export async function clipFilter() {
  return GRADE;
}

// The felt, drawn in the browser (look.js) from a seed: soft patches where it's thicker (light or dark, each at most
// its max: patches never stack, so the lightest ground is the felt under one light patch, at or under feltHi), short
// fibres pointing every way, and the nap (the same fibres on mid grey, laid over the footage). tile: the fibres alone,
// for felt cards.
export const TEXTURE = { seed: 11, patches: 45, patchR: [90, 350], light: "#FFF8EC", lightMax: 0.06, dark: "#181411", darkMax: 0.10,
  perPx: 1 / 38, fibreLen: [3, 15], fibreW: [0.4, 1.1], fibreLight: "#D6CEC2", fibreLightA: [0.05, 0.12], fibreDark: "#181512",
  fibreDarkA: [0.06, 0.14], nap: { seed: 5, base: "#808080", opacity: 0.18 }, tile: 256 };

// The split's soft seam (Decisions 12-13): the face shows from the stage's edge, the felt fades out over SEAM px
// past it, and a shade darkens the footage beyond it so the caption reads. In 16:9 the caption moves under the face.
export const SEAM = 90;
const SHADE = { "9:16": 330, "16:9": 240 };
export function seamStates(states, fmt) {
  return states.map((s) => {
    if (s.mode !== "split") return s;
    const wide = fmt.name === "16:9", b = structuredClone(s.boxes), e = b.stage[wide ? 2 : 3];
    const band = (n) => (wide ? [e, 0, e + n, fmt.H] : [0, e, fmt.W, e + n]);
    b.face[wide ? 0 : 1] = e;
    Object.assign(b, { seam: band(SEAM), shade: band(SHADE[fmt.name]) });
    if (wide) b.caption = [e + SEAM, 940, fmt.SAFE[2], fmt.SAFE[3]];
    return { ...s, boxes: b };
  });
}

// A caption with a character Alegreya Sans doesn't have (an emoji or a symbol Whisper wrote) is refused before render
export function checkCaptions(captions) {
  for (const { text } of captions) {
    const bad = missing(text, FONTS.bold);
    if (bad.length)
      throw new Error(`the caption "${text}" uses ${bad.join(" ")}, which Alegreya Sans can't draw: fix that word in transcript.json and run cut again`);
  }
}

const faced = (s) => s.mode === "split" || s.mode === "pip";
const EPS = 1e-6, stateAt = (states, t) => states.findLast((s) => s.start <= t + EPS) ?? states[0];

// Each caption group cut where the frame changes state: each word in the state its middle is said in (as the core's
// word mode does), the words in one state one group, shown from max(its start, the state's) to min(its end, the
// state's). A group's words are those starting in [its start, its end) (groupCaptions' times). Ruling T6-d.
// shortcut: core/goat-visuals.js:456 (group mode) keeps a group in the box of the state it starts in for its whole
// time; the root fix is there, splitting group captions at state edges as word mode does. Drop this then.
export function splitCaptions(groups, words, states) {
  return groups.flatMap((g) => {
    const pieces = [];
    for (const w of words.filter((w) => w.start >= g.start - EPS && w.start < g.end - EPS)) {
      const s = stateAt(states, (w.start + w.end) / 2), p = pieces.at(-1);
      if (p && p.s === s) p.ws.push(w);
      else pieces.push({ s, ws: [w] });
    }
    if (pieces.length < 2 && (!pieces.length || (g.start >= pieces[0].s.start - EPS && g.end <= pieces[0].s.end + EPS))) return [g];
    return pieces.map(({ s, ws }) => {
      const star = ws.findIndex((w) => w.star);
      return { text: ws.map((w) => w.text).join(" "), start: Math.max(g.start, s.start), end: Math.min(g.end, s.end), ...(star >= 0 && { star }) };
    });
  });
}

// The ink box of the widest of texts shown in box, as the core's captions() draws them (core/goat-visuals.js:446-473):
// each at the size GOAT.fit picks, from hi px down to lo until it fits the box's width (one word alone in
// the one-word band: 140 to 72; a caption line: 56 to 36, look.js's), centred in the box, with 0.6 of the largest size
// above and below the box's middle for the line's ascent and descent. In the captions' Alegreya Sans Bold. null with
// no text: nothing shows there. Rulings T6-e, F-2.
// shortcut: BIG, LINE and the foot (captionInk) are copied by hand from core captions() and look.js, so they drift if
// those change; import them once core exports them.
const BIG = [140, 72], LINE = [56, 36], CAPTION = { file: FONTS.bold, factor: 1 };
export function wordInk(box, texts, [hi, lo] = BIG) {
  if (!texts.length) return null;
  const room = Math.ceil(box[2] - box[0]), sizes = texts.map((t) => {
    let px = hi;
    while (px > lo && textWidth(t, CAPTION, px) > room) px--;
    return px;
  });
  const w = Math.max(...texts.map((t, i) => textWidth(t, CAPTION, sizes[i]))), h = 0.6 * Math.max(...sizes);
  const cx = (box[0] + box[2]) / 2, cy = (box[1] + box[3]) / 2;
  return [cx - w / 2, cy - h, cx + w / 2, cy + h];
}

// The captions' ink over a rest [a, b] in face state s, which the rest pose keeps clear of: with "captions": "word",
// the widest word whose middle is said then, alone in the one-word box (T6-e); otherwise the widest caption line shown
// then (captions: the groups as the core gets them), in the state's caption box, or the safe box's foot when it has
// none, as captions() places it (F-2). null: no caption shows then ("captions": false gives no groups).
export function captionInk(s, [a, b], { oneWord = false, words = [], captions = [] }, fmt) {
  const mid = (w) => (w.start + w.end) / 2, S = fmt.SAFE;
  if (oneWord) return wordInk(s.boxes.word, words.filter((w) => mid(w) >= a - EPS && mid(w) < b - EPS).map((w) => w.text));
  const foot = [S[0], S[3] - Math.round((fmt.H * 118) / 1920), S[2], S[3]];
  return wordInk(s.boxes.caption ?? foot, captions.filter((g) => g.start < b - EPS && g.end > a + EPS).map((g) => g.text), LINE);
}

// A number with a letter unit ("23 reel"): the unit and the space before it in a span of their own (.ft-unit), which
// look.css sets in the sans the style measured, so only the digits and their separators are in the serif (ruling
// T4-f). A stat's unit is already its own span (.v-unit); a space between digit groups ("25 000") stays in the serif.
export const unitSpans = (visuals) => visuals.map((v) => ({ ...v, composed: { ...v.composed, parts: v.composed.parts.map((p) => {
  const post = p.type === "number" && !p.spans ? p.number?.post ?? "" : "", n = p.rows?.[0]?.length;
  return /^\s+\p{L}/u.test(post) ? { ...p, spans: [[0, n - post.length, n, "ft-unit"]] } : p;
}) } }));

// PLAN.frames: the frame states (each split with its seam), each split and pip with its footage crop from the head on
// a still at its start, the crop covering the widened face box. PLAN.felt: what look.js draws the felt from.
// PLAN.visuals carry their stitches (thread.mjs's sew), PLAN.rests when the thread lies in the rest pose and
// PLAN.restPoses its pose each time (a corner clear of his head and the captions' ink, or null: rulings T6-b, T6-e,
// F-2). PLAN.captions, in group mode, split where the frame changes state (T6-d).
export async function prepare(ctx) {
  checkCaptions(ctx.captions ?? []);
  const fmt = formatOf(ctx.plan), placed = place(ctx.plan, ctx), states = seamStates(frameStates(placed, ctx.dur, fmt), fmt);
  // the head on a still at each split's and pip's start, and at each rest's first and last frame (ruling T6-b)
  const want = states.filter(faced), rests = restsOf(placed), restAt = rests.flatMap(([a, b]) => [a, Math.max(a, b - 1 / 30)]);
  const times = [...want.map((s) => s.start), ...restAt];
  const found = times.length ? (await headsAt(ctx, times)) ?? [] : [];
  const box = (h) => h && [h.cx - h.width / 2, h.top, h.cx + h.width / 2, h.chin];
  let k = 0;
  const frames = frameCrops(states, states.map((s) => (faced(s) ? box(found[k++]) : null)), fmt);
  const { visuals, ...thread } = sew(await stageImages(placed, ctx), frames);
  const oneWord = ctx.plan.captions === "word", captions = !oneWord && splitCaptions(ctx.captions ?? [], ctx.words ?? [], states);
  // each rest's pose: the first corner clear of the head (at its first and last frame) and of the captions shown then
  const restPoses = rests.map(([a, b], i) => restClear(fmt.SAFE, [box(found[k + 2 * i]), box(found[k + 2 * i + 1]),
    captionInk(stateAt(states, a), [a, b], { oneWord, words: ctx.words ?? [], captions: captions || [] }, fmt)].filter(Boolean)));
  return { visuals: unitSpans(visuals), ...thread, restPoses, frames, oneWord,
    ...(captions && { captions }), // word mode splits in the core
    felt: { palette: PALETTE, texture: TEXTURE }, html: { RES: fmt.name === "16:9" ? "landscape" : "portrait" } };
}
