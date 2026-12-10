// The red thread, Node side: every stitch with its time, the loose tail after each graphic, the pip's sewn ring and the
// rest pose between graphics, worked out from the parts the core composed and timed (look.mjs's prepare hands them to
// look.js, which only draws them at the times given). The thread sews itself at a steady hand, never eased. Node
// built-ins only; it imports nothing from the core.

// px: a stitch's length, the gap after it, how much both wobble (±), and the thread's width
export const SPECS = {
  stitch: { len: 26, gap: 14, jitter: 2.5, w: 10 }, // lines, arrows, rings, loops
  fine: { len: 11, gap: 6, jitter: 1, w: 6 }, // icons, ticks, any subpath under 120 px
  axis: { len: 18, gap: 12, jitter: 2, w: 7 }, // chart axes
  tack: { len: 8, gap: 10, jitter: 1, w: 4 }, // tracks and maps, in --tack grey
};
// a hand sews 900 px a second; the loose tail draws for 0.4 s, 7 px wide; the pip's ring sits 7 px inside the face
// circle; a satin strand is 12 px wide
export const HAND = 900, TAIL = { dur: 0.4, w: 7 }, RING_IN = 7, SATIN = 12;
const EPS = 1e-6;
const SEWN = ["path", "axis", "arrow", "tick", "icon", "ring"];

// shortcut: a third copy of mulberry32 (core/visuals.mjs and GOAT.rng in core/goat-lib.js) and of frameUp
// (core/visual-time.mjs), which the core doesn't export; change all of them together (Ruling P13)
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const frameUp = (t) => Math.ceil(t * 30 - EPS) / 30;
const r1 = (n) => Math.round(n * 10) / 10;
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const lengthOf = (P) => P.slice(1).reduce((s, p, i) => s + dist(P[i], p), 0);

// Each inner corner as 3 points of a quadratic from r px before it to r px after it (r at most half of each side), the
// ends kept: hand-sewn corners are never sharp.
export function round(pts, r) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const [p, c, n] = [pts[i - 1], pts[i], pts[i + 1]], l1 = dist(p, c), l2 = dist(c, n);
    if (!l1 || !l2) { out.push(c); continue; }
    const k = Math.min(r, l1 / 2, l2 / 2), a = [c[0] + ((p[0] - c[0]) * k) / l1, c[1] + ((p[1] - c[1]) * k) / l1];
    const b = [c[0] + ((n[0] - c[0]) * k) / l2, c[1] + ((n[1] - c[1]) * k) / l2];
    out.push(a, [(a[0] + 2 * c[0] + b[0]) / 4, (a[1] + 2 * c[1] + b[1]) / 4], b);
  }
  if (pts.length > 1) out.push(pts.at(-1));
  return out;
}
// SKIN.texture (pts, seed, k): only the corners soften; the stitches are the look's, sewn in look.js (Decision 14)
export const softCorners = (pts) => round(pts, 9);

// The core's stroke data "M x y L x y … M …" as point lists.
export const polylines = (d) => d.split("M").filter((s) => s.trim()).map((s) => {
  const n = s.replaceAll("L", " ").trim().split(/\s+/).map(Number);
  return Array.from({ length: n.length / 2 }, (_, i) => [n[2 * i], n[2 * i + 1]]);
});

// The point s px along a point list.
function pointAt(P, s) {
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], l = dist(a, b);
    if (s <= l || i === P.length - 1) {
      const k = l ? Math.min(1, Math.max(0, s / l)) : 0;
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    }
    s -= l;
  }
  return P[0];
}

// Running stitch along each point list in turn: segs [x0, y0, x1, y1, w] (w the stitch's width), ends each stitch's
// far end along the run, len the run's length. The thread goes under the felt between lists, so no length is added
// there. A list under 120 px is sewn fine (but tacking stays tacking).
export function stitchRun(lines, spec, seed) {
  const r = rng(seed), segs = [], ends = [];
  let base = 0;
  for (const P of lines) {
    const L = lengthOf(P), sp = spec !== "tack" && L < 120 ? SPECS.fine : SPECS[spec];
    for (let s = 2; s < L; ) {
      const e = Math.min(s + sp.len + (r() - 0.5) * 2 * sp.jitter, L);
      if (e - s >= 4) {
        const [x0, y0] = pointAt(P, s), [x1, y1] = pointAt(P, e);
        segs.push([x0, y0, x1, y1, sp.w]);
        ends.push(base + e);
      }
      s = e + sp.gap + (r() - 0.5) * 2 * sp.jitter;
    }
    base += L;
  }
  return { segs, ends, len: base };
}

// A run is done by its part's t + dur, or sooner at the hand's speed (Decision 15); its stitches land on frames, in
// order, linearly (no easing: a steady hand). A run with no time (a visual at 0) is all there at t (Ruling P11).
export const runEnd = (len, t, dur) => t + Math.min(dur, len / HAND);
export const appear = (ends, len, t, end) => ends.map((e) => frameUp(len > 0 ? t + (e / len) * (end - t) : t));

// The part of the segment a-z inside box b (Liang-Barsky), as [x0, y0, x1, y1] in a-z's direction, or null when under
// 1 px of it is (a strand that only touches a corner draws nothing).
function clip([ax, ay], [zx, zy], [x0, y0, x1, y1]) {
  let t0 = 0, t1 = 1;
  const dx = zx - ax, dy = zy - ay;
  for (const [p, q] of [[-dx, ax - x0], [dx, x1 - ax], [-dy, ay - y0], [dy, y1 - ay]]) {
    if (p === 0) { if (q < 0) return null; continue; }
    if (p < 0) t0 = Math.max(t0, q / p); else t1 = Math.min(t1, q / p);
  }
  return (t1 - t0) * Math.hypot(dx, dy) >= 1 ? [ax + t0 * dx, ay + t0 * dy, ax + t1 * dx, ay + t1 * dy] : null;
}

// Satin stitch over a box, worked 10 px in from its edges: strands 10 px apart, each clipped to that inner box. "up":
// across, each rising min(30, 0.2 · width) px left to right, laid from the bottom up; "right": up, each leaning
// min(30, 0.2 · height) px right, laid from the left. A strand is SATIN (12) px wide with butt caps, so no felt shows
// between them. No wobble and so no seed: laid edge to edge, a strand 2 px off would open a gap.
export function satinRows([x0, y0, x1, y1], dir) {
  const [a, b, c, d] = [x0 + 10, y0 + 10, x1 - 10, y1 - 10], box = [a, b, c, d], out = [];
  const tilt = Math.min(30, 0.2 * (dir === "up" ? c - a : d - b)), n = Math.floor((dir === "up" ? d - b : c - a) / 10 + tilt / 10 + EPS);
  for (let k = 0; k <= n; k++) {
    const s = dir === "up" ? clip([a, d + tilt - 10 * k], [c, d - 10 * k], box) : clip([a - tilt + 10 * k, d], [a + 10 * k, b], box);
    if (s) out.push(s);
  }
  return out;
}

// n points evenly along a chain of cubics [[c1, c2, end], …] from a (in parameter, both ends included)
function bezier(a, cs, n = 24) {
  return Array.from({ length: n }, (_, i) => {
    const g = (i / (n - 1)) * cs.length, k = Math.min(cs.length - 1, Math.floor(g)), u = g - k;
    const p0 = k ? cs[k - 1][2] : a, [c1, c2, p3] = cs[k];
    return [0, 1].map((j) => (1 - u) ** 3 * p0[j] + 3 * (1 - u) ** 2 * u * c1[j] + 3 * (1 - u) * u ** 2 * c2[j] + u ** 3 * p3[j]);
  });
}
const circle = (cx, cy, r) => Array.from({ length: 64 }, (_, i) => {
  const a = -Math.PI / 2 + (2 * Math.PI * i) / 63; // from the top, clockwise, back to the top
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
});

// The pip's ring: round the face circle (its box), RING_IN inside it, so the stitches hold the face on the felt.
export const ringRun = ([x0, y0, x1, y1]) => [circle((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2 - RING_IN)];

// The loose tail from (x, y): the mock's curl, up and to the right, turned left near the box's right and down near
// its top, so it stays in the box. turnsOf: its four turns that lie inside the box (all four when none does), that
// rule's own turn first. Given words' boxes (avoid), tailOf takes the turn whose thread lies on the fewest of them, the
// first on a tie: a thread lying across the words would hide them. When every turn's thread lies on words, null: no
// tail (rulings T4-a, T4-d).
const CURL = [[[50, 0], [72, -28], [58, -70]], [[46, -110], [58, -150], [48, -190]]];
const inBox = (b, [x, y]) => x >= b[0] - EPS && x <= b[2] + EPS && y >= b[1] - EPS && y <= b[3] + EPS;
export function turnsOf([x, y], box) {
  const sx = x + 80 > box[2] ? -1 : 1, sy = y - 200 < box[1] ? -1 : 1, curl = bezier([0, 0], CURL);
  const turns = [[sx, sy], [-sx, sy], [sx, -sy], [-sx, -sy]].map(([a, b]) => curl.map(([u, v]) => [x + a * u, y + b * v]));
  const fit = turns.filter((pts) => pts.every((p) => inBox(box, p)));
  return fit.length ? fit : turns;
}
export function tailOf(pt, box, avoid = []) {
  const hits = (pts) => pts.filter((p) => avoid.some((b) => inBox(b, p))).length;
  const best = turnsOf(pt, box).reduce((a, pts) => (hits(pts) < hits(a) ? pts : a));
  return hits(best) ? null : best;
}

// The rest pose between graphics, in the safe box's top left: the mock's face frame (9:16 safe box at 120, 270)
// moved to this safe box. Two given stitches (a run look.js draws as any other) and the loose curl (loose: its width).
export function restPose(safe) {
  const dx = safe[0] - 120, dy = safe[1] - 270, at = ([x, y]) => [x + dx, y + dy];
  const curl = bezier([232, 312], [[[280, 320], [300, 360], [270, 386]], [[246, 406], [250, 438], [300, 444]]]).map(at);
  return { spec: "stitch", w: SPECS.stitch.w,
    segs: [[150, 300, 175.7, 303.8], [189.6, 305.8, 215.3, 309.6]].map(([a, b, c, d]) => [...at([a, b]), ...at([c, d])].map(r1)),
    curl, loose: TAIL.w };
}
// The rest pose in a corner of the safe box: [sx, sy] 1 mirrors it across the box's middle, left-right or top-bottom,
// so its stitches sit in the corner and its curl reaches in. restClear: the first corner, the top left then clockwise,
// whose pose (stitches and curl, 12 px round them for their widths) meets none of the boxes in avoid, the head and the
// captions; null when none is clear, and that beat has no rest pose (ruling T6-b).
export function restIn(safe, [sx, sy]) {
  const p = restPose(safe), X = (x) => (sx ? safe[0] + safe[2] - x : x), Y = (y) => (sy ? safe[1] + safe[3] - y : y);
  return { ...p, segs: p.segs.map(([a, b, c, d]) => [X(a), Y(b), X(c), Y(d)].map(r1)), curl: p.curl.map(([x, y]) => [X(x), Y(y)]) };
}
export function restClear(safe, avoid = []) {
  for (const corner of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
    const p = restIn(safe, corner), pts = [...p.segs.flatMap(([a, b, c, e]) => [[a, b], [c, e]]), ...p.curl];
    const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
    const own = [Math.min(...xs) - 12, Math.min(...ys) - 12, Math.max(...xs) + 12, Math.max(...ys) + 12];
    if (!avoid.some((b) => own[0] < b[2] && b[0] < own[2] && own[1] < b[3] && b[1] < own[3])) return p;
  }
  return null;
}

// When a visual goes (its ring with it, and the rest after it starts): a framed one as its frame state ends (it holds
// to the end when it stays), an unframed one as it starts to leave.
const hideOf = (v, next) => (v.mode ? (v.stays ? null : Math.min(v.end, next?.start ?? Infinity)) : v.out);

// Every point list pulled in about its box's middle by w/2, so a stitch w wide stays inside the box, and the box is
// inside the stage, inside the safe box (Ruling P5). A ring scales by (r − w/2) / r this way.
function inset(lines, [x0, y0, x1, y1], w) {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, kx = Math.max(0, 1 - w / (x1 - x0)), ky = Math.max(0, 1 - w / (y1 - y0));
  return lines.map((P) => P.map(([x, y]) => [mx + (x - mx) * kx, my + (y - my) * ky]));
}
// one run of a part: its stitches each with its time and width [x0, y0, x1, y1, at, w], their far ends along it (ends),
// its length and its time
function run(lines, spec, seed, t, dur) {
  const { segs, ends, len } = stitchRun(lines, spec, seed), end = runEnd(len, t, dur), at = appear(ends, len, t, end);
  return { spec, w: SPECS[spec].w, segs: segs.map(([x0, y0, x1, y1, w], k) => [x0, y0, x1, y1, at[k], w]), ends, len, t, end };
}
// a satin run: its strands laid one at a time, evenly over [t, end] (ends 1, 2, …, n: a strand a step)
function satinRun(strands, t, end) {
  const ends = strands.map((_, k) => k + 1), at = appear(ends, strands.length, t, end);
  return { spec: "satin", w: SATIN, segs: strands.map((s, k) => [...s, at[k], SATIN]), ends, len: strands.length, t, end };
}
// a part's spec: tacking for a map, axis for an axis, fine for a tick, an icon or anything under 200 px, else stitch
const specOf = (p) => (p.map ? "tack" : p.type === "axis" ? "axis"
  : ["tick", "icon"].includes(p.type) || Math.max(p.box[2] - p.box[0], p.box[3] - p.box[1]) < 200 ? "fine" : "stitch");

// A part's runs: its strokes (paths, axes, arrows, ticks, icons, rings) sewn along their lines; a bar's outline, and
// satin after it in the chart's key bar; a stat's track tacked along its middle and its fill in satin; a key cell's
// border; a key word's underline (in its em's width, 0 to 1: the browser lays it under the words)
function runsFor(p, seed, keyBar, parts) {
  const [x0, y0, x1, y1] = p.box, { t, dur } = p;
  if (p.type === "bar") {
    if (p.track) return [run([[[x0 + 4, (y0 + y1) / 2], [x1 - 4, (y0 + y1) / 2]]], "tack", seed, t, dur)];
    // the fill is 24 px tall: its box grown for satinRows' 10 px, so its strands run its height and stop 6 px (half a
    // strand) from its ends
    if (p.across) return [satinRun(satinRows([x0 - 4, y0 - 10, x1 + 4, y1 + 10], "right"), t, t + dur)];
    if (p.frac === 0) return []; // a 0 bar sews nothing (ruling T4-e)
    // a bar under 10 px tall gets one flat line of stitches at y1 − 5, never an outline turned inside out (T4-e)
    const top = Math.min(y0 + 5, y1 - 5);
    const outline = run([round([[x0 + 5, y1 - 5], [x0 + 5, top], [x1 - 5, top], [x1 - 5, y1 - 5]], 9)], "stitch", seed, t, keyBar ? 0.55 * dur : dur);
    return keyBar ? [outline, satinRun(satinRows(p.box, "up"), outline.end, t + dur)] : [outline];
  }
  if (p.type === "frame") {
    const mx = (x0 + x1) / 2, a = x0 + 5, b = y0 + 5, c = x1 - 5, d = y1 - 5; // from the top's middle, so all 4 corners round
    return p.key ? [run([round([[mx, b], [c, b], [c, d], [a, d], [a, b], [mx, b]], 18)], "stitch", seed, t, dur)] : [];
  }
  if (p.type === "mark") { // a stitch for each starred letter, 6 to 24, each 65% of its share of the em, left to right
    const letters = parts[p.of].rows.join("\n").split("*").filter((_, j) => j % 2).join("").length;
    const n = Math.min(24, Math.max(6, letters)), ends = Array.from({ length: n }, (_, k) => k + 1), at = appear(ends, n, t, t + dur);
    return [{ spec: "under", w: 0.1, segs: ends.map((_, k) => [k / n, 0, (k + 0.65) / n, 0, at[k], 0.1]), ends, len: n, t, end: t + dur }];
  }
  if (!SEWN.includes(p.type) || p.icon === "cursor" || !p.d) return [];
  const spec = specOf(p), lines = polylines(p.d[0]), sew = [run(inset(lines, p.box, SPECS[spec].w), spec, seed, t, dur)];
  if (p.type === "ring" && p.from === undefined && p.frac < 1) // a progress ring's track, the whole: tacked as it lands
    sew.unshift(run([circle((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2 - SPECS.tack.w / 2)], "tack", seed + 500, t, 0));
  return sew;
}

// The thread for placed visuals (each with its frame state in states): copies with p.sew (an array of runs
// {spec, w, segs, ends, len, t, end}, Ruling P6) on each part runsFor sews, v.ring (a run and its gone) on a pip,
// v.tail {pts, at, dur, w} from where the sewn run that ends last stops; rests [a, b], from one visual going to the
// next one's start (only between two visuals, Decision 19).
export function sew(placed, states) {
  const visuals = placed.map((v, i) => {
    // a chart's key bar: the last of its tallest (Decision 16), in a visual of 2 bars or more
    const bars = v.composed.parts.filter((p) => p.type === "bar" && !p.track && !p.across);
    const key = bars.length >= 2 ? bars.findLast((p) => p.frac === 1) : null;
    const parts = v.composed.parts.map((p) => {
      // a run too short for one stitch (under 6 px, or a fill under 20 px wide) is left out; with none, the part keeps
      // the core's own drawing
      const sew = runsFor(p, i * 1000 + p.id, p === key, v.composed.parts).filter((r) => r.segs.length);
      return sew.length ? { ...p, sew } : p;
    });
    const out = { ...v, composed: { ...v.composed, parts } };
    const face = v.mode === "pip" && states.find((s) => s.mode === "pip" && Math.abs(s.start - v.start) < EPS);
    // the ring goes as its visual does (gone, null when it stays)
    if (face) out.ring = { ...run(ringRun(face.boxes.face.circle), "stitch", i * 1000 + 999, v.start, v.in - v.start),
      gone: hideOf(v, placed[i + 1]) };
    // the tail leaves the graphic, not the ring: a pip with nothing sewn gets none, nor does a graphic whose tail would
    // lie on words wherever it turned (ruling T4-a). Nor does an underline (its stitches are fractions of its em's
    // width, whose x only the browser knows: Decision 20) or a run drawn at once (Ruling P11).
    const last = parts.flatMap((p) => p.sew ?? []).filter((r) => r.spec !== "under" && r.end > r.t + EPS)
      .reduce((a, r) => (!a || r.end > a.end + EPS || (Math.abs(r.end - a.end) <= EPS && r.t >= a.t) ? r : a), null);
    const pts = last && tailOf(last.segs.at(-1).slice(2, 4), v.composed.stage, parts.filter((p) => p.rows).map((p) => p.box));
    if (pts) out.tail = { pts, at: frameUp(last.end), ...TAIL };
    return out;
  });
  return { visuals, rests: restsOf(placed) };
}
// When the thread rests: [a, b] from one visual going to the next one's start, only between two visuals
export const restsOf = (placed) => placed.slice(1).flatMap((n, i) => {
  const a = hideOf(placed[i], n);
  return a !== null && n.start > a + EPS ? [[a, n.start]] : [];
});
