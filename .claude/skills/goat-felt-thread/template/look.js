// Felt Thread · Эсгий утас: the felt drawn here from PLAN.felt (patches, fibres, and the nap over the footage), the
// footage moved into each frame state by the core, each split's soft seam, the felt cutaway over the face, the parts
// mounted by the core with their strokes sewn (thread.mjs worked out every stitch and its time; this only draws
// them), the loose tails, the pip's ring, the rest pose, and the plain caption line.
const P = window.PLAN, V = P.visuals, D = P.dur, { EASE } = GOAT.visuals;
const tl = gsap.timeline({ paused: true });
const doc = document, root = doc.getElementById("root"), cut = doc.getElementById("cut"), footage = doc.getElementById("footage");
// the page and #root at the format's size (PLAN.W x PLAN.H): CSS can't take the {{W}}/{{H}} placeholders
for (const e of [doc.documentElement, doc.body, root]) Object.assign(e.style, { width: `${P.W}px`, height: `${P.H}px` });

// The felt on a W x H canvas (the mock's felt, seeded with GOAT.rng so every render matches): soft patches
// where it's thicker, then short wool fibres pointing every way. Patches never stack: each pixel keeps its strongest
// light and its strongest dark patch, so none is lighter than the felt under one light patch at T.lightMax, which
// felt-thread.test.mjs keeps at or under feltHi (Ruling P2). With no palette.felt it's the fibres alone on clear,
// drawn wrapped so the tile repeats without a seam.
function feltImage(W, H, T, palette) {
  const c = Object.assign(doc.createElement("canvas"), { width: W, height: H }), g = c.getContext("2d"), r = GOAT.rng(T.seed);
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), span = ([a, b]) => a + r() * (b - a);
  if (palette.felt) {
    const light = new Float32Array(W * H), dark = new Float32Array(W * H);
    for (let i = 0; i < T.patches; i++) {
      const x = r() * W, y = r() * H, rad = span(T.patchR), lit = r() > 0.5, m = lit ? light : dark, max = lit ? T.lightMax : T.darkMax;
      for (let py = Math.max(0, Math.floor(y - rad)); py < Math.min(H, Math.ceil(y + rad)); py++)
        for (let px = Math.max(0, Math.floor(x - rad)); px < Math.min(W, Math.ceil(x + rad)); px++) {
          const dx = px + 0.5 - x, dy = py + 0.5 - y, a = max * (1 - Math.sqrt(dx * dx + dy * dy) / rad), j = py * W + px;
          if (a > m[j]) m[j] = a;
        }
    }
    const img = g.createImageData(W, H), d = img.data, [f, l, k] = [palette.felt, T.light, T.dark].map(rgb);
    for (let j = 0; j < W * H; j++) {
      for (let ch = 0; ch < 3; ch++) {
        const v = f[ch] + light[j] * (l[ch] - f[ch]);
        d[j * 4 + ch] = v + dark[j] * (k[ch] - v);
      }
      d[j * 4 + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }
  const [fl, fd] = [T.fibreLight, T.fibreDark].map(rgb);
  const offsets = palette.felt ? [[0, 0]] : [-W, 0, W].flatMap((ox) => [-H, 0, H].map((oy) => [ox, oy]));
  for (let i = 0, n = Math.round(W * H * T.perPx); i < n; i++) {
    const x = r() * W, y = r() * H, a = r() * Math.PI * 2, len = span(T.fibreLen), bend = (r() - 0.5) * 6, lit = r() > 0.45;
    g.strokeStyle = lit ? `rgba(${fl},${span(T.fibreLightA)})` : `rgba(${fd},${span(T.fibreDarkA)})`;
    g.lineWidth = span(T.fibreW);
    const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len, mx = (x + ex) / 2 - Math.sin(a) * bend, my = (y + ey) / 2 + Math.cos(a) * bend;
    for (const [ox, oy] of offsets) {
      g.beginPath();
      g.moveTo(x + ox, y + oy);
      g.quadraticCurveTo(mx + ox, my + oy, ex + ox, ey + oy);
      g.stroke();
    }
  }
  return c;
}
// Each canvas as a PNG at a blob: URL in its CSS variable. Not a data: URL: the W x H felt's is about 2.8 MB, over
// Chrome's 2 MB limit on a URL, and Chrome drops it. The timeline is registered (at the end) once all three are
// decoded, so HyperFrames, which waits for it, never captures a frame before the felt is there.
const T = P.felt.texture, image = (k, c) => new Promise((done) => c.toBlob(done)).then((blob) => {
  const url = URL.createObjectURL(blob), i = new Image();
  doc.documentElement.style.setProperty(k, `url("${url}")`);
  i.src = url;
  return i.decode();
});
const ready = Promise.all([image("--felt-img", feltImage(P.W, P.H, T, P.felt.palette)),
  image("--nap-img", feltImage(P.W, P.H, { ...T, seed: T.nap.seed }, { felt: T.nap.base })),
  image("--fibre-img", feltImage(T.tile, T.tile, T, {}))]); // the fibres alone, a tile for felt cards

// #footage (a W x H box at 0,0 round the video) into each frame state on its first frame, each panel showing the felt
// at its own place in the frame
const at = (e, b) => (e.style.backgroundPosition = `${-b[0]}px ${-b[1]}px`);
const shown = GOAT.visuals.frames(root, footage, P.frames, tl);
// Each split's seam: the shade over the face's edge, then the felt fading out over it, right after #footage (over the
// face, under the visuals), each only during its state, as frames() shows a panel
P.frames.forEach((s, i) => {
  if (shown[i].panel) at(shown[i].panel, s.boxes.panel);
  if (s.mode !== "split") return;
  const band = (cls, [l, t, r, b]) => {
    const e = doc.createElement("div");
    e.className = cls;
    Object.assign(e.style, { position: "absolute", left: `${l}px`, top: `${t}px`, width: `${r - l}px`, height: `${b - t}px`, visibility: "hidden" });
    tl.set(e, { visibility: "visible" }, s.start).set(e, { visibility: "hidden" }, s.end);
    return e;
  };
  const seam = band("ft-seam", s.boxes.seam);
  at(seam, s.boxes.seam);
  footage.after(band("ft-shade", s.boxes.shade), seam);
});

// The felt cutaway is up for each run of unframed visuals that replace one another: in with the first, out with the
// last, and gone on the frame a framed visual takes over (it has its own panel). One that replaces a framed visual is
// up on its first frame: that frame is the face's, full frame, so a fade would flash the face.
V.forEach((v, i) => {
  if (v.mode) return;
  const prev = V[i - 1], next = V[i + 1];
  if (v.at0) gsap.set(cut, { opacity: 1 });
  else if (v.replaces && prev.mode) tl.set(cut, { opacity: 1 }, v.start);
  else if (!v.replaces)
    tl.fromTo(cut, { opacity: 0 }, { opacity: 1, duration: v.in - v.start, ease: EASE.out, immediateRender: false }, v.start);
  if (next && next.replaces && next.mode) tl.set(cut, { opacity: 0 }, next.start);
  else if (!v.stays && !(next && next.replaces))
    tl.fromTo(cut, { opacity: 1 }, { opacity: 0, duration: v.end - v.out, ease: EASE.out, immediateRender: false }, v.out);
});

// ---- The thread. A stitch: its shadow, the wool strand and the ridges of its twist, shortened by w/2 at each end so
// the round caps end where the stitch does (a line's caps reach w/2 past it, which would close a 14 px gap to 4) and a
// stitch shorter than its width is a knot. A satin strand runs its full length with butt caps, edge to edge with the
// next (its shadow on the one before is what shows each strand). Hidden until its frame, then there: a stitch is
// never eased in. Then it inherits, not "visible": a visible child of a hidden layer would stay on screen after the
// core hides it (gone).
const SVG = "http://www.w3.org/2000/svg";
const svgEl = (tag, parent, attrs = {}) => {
  const e = parent.appendChild(doc.createElementNS(SVG, tag));
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  return e;
};
let clips = 0;
function stitches(svg, run) {
  if (run.spec === "satin") { // satin is clipped to its strands' own box: a 12 px strand reaches past its line's end
    const xs = run.segs.flatMap((s) => [s[0], s[2]]), ys = run.segs.flatMap((s) => [s[1], s[3]]), id = `ft-clip${++clips}`;
    const [x, y] = [Math.min(...xs), Math.min(...ys)];
    svgEl("rect", svgEl("clipPath", svg, { id }), { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y });
    svg = svgEl("g", svg, { "clip-path": `url(#${id})` });
  }
  for (const [x0, y0, x1, y1, at = 0, w = run.w] of run.segs) {
    const g = svgEl("g", svg, { class: `ft-st ft-${run.spec}` }), L = Math.hypot(x1 - x0, y1 - y0);
    const k = run.spec === "satin" ? 0 : L > w ? w / 2 / L : 0.5;
    const ends = { x1: x0 + (x1 - x0) * k, y1: y0 + (y1 - y0) * k, x2: x1 - (x1 - x0) * k, y2: y1 - (y1 - y0) * k };
    svgEl("line", g, { ...ends, class: "ft-sh", "stroke-width": w + 1, transform: "translate(2 3)" });
    svgEl("line", g, { ...ends, class: "ft-sd", "stroke-width": w });
    if (run.spec !== "tack") svgEl("line", g, { ...ends, class: "ft-cr", "stroke-width": 0.5 * w, transform: "translate(-.5 -1.4)" });
    if (at > 0) {
      g.setAttribute("visibility", "hidden");
      tl.set(g, { attr: { visibility: "inherit" } }, at);
    }
  }
}
// Loose thread lying on the felt (a tail, the rest pose's curl): one strand, drawn on from its start over dur at a
// steady hand (ease none), or there at once
function loose(svg, pts, w, at = 0, dur = 0) {
  const g = svgEl("g", svg, { class: "ft-loose" }), d = "M" + pts.map(([x, y]) => `${x} ${y}`).join(" L");
  const paths = [["ft-sh", w + 1, "translate(2 3)"], ["ft-sd", w, ""], ["ft-cr", 0.3 * w, "translate(-.5 -1.4)"]]
    .map(([cls, sw, tr]) => svgEl("path", g, { d, class: cls, "stroke-width": sw, transform: tr, pathLength: 1, "stroke-dasharray": "1 2" }));
  if (dur <= 0) return;
  g.setAttribute("visibility", "hidden");
  tl.set(g, { attr: { visibility: "inherit" } }, at);
  tl.fromTo(paths, { attr: { "stroke-dashoffset": 1 } }, { attr: { "stroke-dashoffset": 0 }, duration: dur, ease: "none" }, at);
}
// p's runs in an svg over its box in host (the same viewBox, so the stitches' coordinates are frame px): last in it,
// or first (under what's there)
function sewIn(host, p, first = false) {
  const [x0, y0, x1, y1] = p.box, s = svgEl("svg", host, { viewBox: `${x0} ${y0} ${x1 - x0} ${y1 - y0}` });
  if (first) host.prepend(s);
  p.sew.forEach((r) => stitches(s, r));
}
// A stroked part, sewn: the core's own path hidden (.ft-sewn), its runs over it
function sewn(e, p) {
  if (!p.sew) return;
  e.classList.add("ft-sewn");
  sewIn(e, p);
}
// A part that fades in, sewn (a bar's outline and satin, a stat's track, a key cell's border): its stitches in a box
// of their own right after it, over it but not in it, so none fades in with it
function sewnOver(e, p) {
  if (!p.sew) return;
  e.classList.add("ft-sewn");
  const [x0, y0, x1, y1] = p.box, box = doc.createElement("div");
  box.className = "v ft-over";
  Object.assign(box.style, { left: `${x0}px`, top: `${y0}px`, width: `${x1 - x0}px`, height: `${y1 - y0}px` });
  e.after(box);
  sewIn(box, p);
}
// A stat's fill: its satin in it, under its knot (.v-cap), which is tied once the last strand is laid. The fill's own
// wipe runs ahead of the strands (goat.out is ahead of their steady hand all the way), so it never cuts one.
function bar(e, p) {
  if (!p.across) return sewnOver(e, p);
  if (!p.sew) return;
  e.classList.add("ft-sewn");
  sewIn(e, p, true);
  const done = p.sew[0].end;
  if (done > 0) for (const x of e.details ?? []) {
    x.style.visibility = "hidden";
    tl.set(x, { visibility: "inherit" }, done);
  }
}
// A key word's underline, sewn under it stitch by stitch: each stitch at its share of the em's width (Node gave the
// shares and times; only here are the words' x known, Decision 20)
function underline(e, p) {
  for (const [x0, , x1, , at] of p.sew?.[0]?.segs ?? []) {
    const b = e.appendChild(doc.createElement("b"));
    b.className = "ft-u";
    Object.assign(b.style, { left: `${100 * x0}%`, width: `${100 * (x1 - x0)}%` });
    if (at > 0) {
      b.style.visibility = "hidden";
      tl.set(b, { visibility: "inherit" }, at);
    }
  }
}
// The rest pose between graphics (PLAN.rests), each in its own corner of the safe box clear of his head and the
// captions (PLAN.restPoses, null: none that beat): two stitches and the loose curl
const thread = doc.getElementById("thread");
P.rests.forEach(([a, b], i) => {
  const r = P.restPoses[i];
  if (!r) return;
  const rest = svgEl("g", thread, { class: "ft-rest", visibility: "hidden" });
  stitches(rest, r);
  loose(rest, r.curl, r.loose);
  tl.set(rest, { attr: { visibility: "visible" } }, a).set(rest, { attr: { visibility: "hidden" } }, b);
});
// a pip's ring, out of its visual's layer: it sews while that layer comes in (blurred when it replaces one), and a
// stitch is never eased in. It goes on the frame its visual does (ring.gone).
for (const { ring } of V) {
  if (!ring) continue;
  const g = svgEl("g", thread, { class: "ft-ring", visibility: "inherit" }); // a value for a seek back to restore
  stitches(g, ring);
  if (ring.gone !== null) tl.set(g, { attr: { visibility: "hidden" } }, ring.gone);
}

const layers = GOAT.visuals.mount(doc.getElementById("visuals"), V, tl, {
  ease: EASE.out,
  flourish: { ...Object.fromEntries(["path", "axis", "arrow", "tick", "icon", "ring"].map((k) => [k, sewn])), bar, frame: sewnOver,
    mark: underline, number: (e) => e.classList.add("ft-num") }, // a number's digits in the serif (look.css)
  // a framed visual cuts in on its frame state's first frame and out with it (the core hides its layer then: gone);
  // one over the face fades in and out
  enter(layer, v) {
    if (v.at0) return;
    if (!v.mode) return tl.fromTo(layer, { opacity: 0 }, { opacity: 1, duration: v.in - v.start, ease: EASE.out }, v.start);
    gsap.set(layer, { opacity: 0 });
    tl.set(layer, { opacity: 1 }, v.start);
  },
  exit(layer, v) {
    if (!v.stays && !v.mode)
      tl.fromTo(layer, { opacity: 1 }, { opacity: 0, duration: v.end - v.out, ease: EASE.out, immediateRender: false }, v.out);
  },
});
// a graphic's tail in its own layer, so it leaves with it
V.forEach((v, i) => {
  if (v.tail) loose(svgEl("svg", layers[i], { class: "ft-layer", width: P.W, height: P.H }), v.tail.pts, v.tail.w, v.tail.at, v.tail.dur);
});

// each caption group in its state's caption box (a 16:9 split's sits under the face: look.mjs's seamStates); with
// "captions": "word", one big word at a time while the face is full frame
tl.add(GOAT.visuals.captions(doc.getElementById("captions"), P.captions,
  { max: 56, min: 36, boxes: P.frames, ...(P.oneWord && { words: P.words }) }), 0);

tl.set({}, {}, D);
ready.then(() => {
  window.__timelines = window.__timelines || {};
  window.__timelines["main"] = tl;
});
