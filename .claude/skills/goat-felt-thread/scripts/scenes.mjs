// Scenes, Node side: a visual drawn by its own HyperFrames composition, scenes/<id>.html next to plan.json, that the
// member's Claude writes from a Prompt Motion recipe. The page plays it in the visual's stage box through a host div
// (HyperFrames seeks its paused timeline). Each file is read here before HyperFrames runs: one that would draw a
// different frame on a seek, load anything but GSAP, write words the checks can't see, or use a font the look lacks is
// refused, naming the file, the rule and the fix; its words' numbers are checked like any visual's. Node built-ins only.
import { existsSync, readFileSync, mkdirSync, copyFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { numbersIn, SCENE_PATH, LIMITS } from "./visuals.mjs";
import { said } from "./visual-time.mjs";

export const GSAP = ["https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js",
  "https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/CustomEase.min.js"];
const NAMESPACES = ["http://www.w3.org/2000/svg", "http://www.w3.org/1999/xlink"]; // names, not loads
const GENERIC = ["sans-serif", "serif", "monospace"];
const ENTITY = { amp: "&", lt: "<", gt: ">", quot: '"', nbsp: " " };
// what can load a file: an attribute, a CSS url() or @import, a script's import() or fetch(), or any http(s) address
const LOADS = [/\b(?:src|href)\s*=\s*["']?([^"'\s>]+)/gi, /\burl\(\s*["']?([^"')\s]+)/gi, /@import\s+(?:url\(\s*)?["']?([^"')\s;]+)/gi,
  /\b(?:import|fetch)\(\s*["'`]?([^"'`)\s]+)/gi, /(https?:\/\/[^\s"'`)<>]+)/gi];

const unquote = (s) => s.trim().replace(/^(["'])(.*)\1$/, "$2");
const noComments = (html) => html.replace(/<!--[\s\S]*?-->/g, "");
const inside = (html) => /<template\b[^>]*>([\s\S]*)<\/template>/i.exec(html)?.[1] ?? "";
const markup = (html) => html.replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/<style\b[\s\S]*?<\/style>/gi, " ");
const blocks = (html, tag) => [...html.matchAll(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`, "gi"))].map((m) => m[1]);
// A script's /* */ and // comments and a style's /* */ out, so a comment is never read as code; a script's strings
// are kept whole (the "//" in "https://…" is not a comment).
const JS_NOTE = /("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g;
const uncomment = (html) => noComments(html)
  .replace(/(<script\b[^>]*>)([\s\S]*?)(?=<\/script>)/gi, (_, a, js) => a + js.replace(JS_NOTE, (m, str) => str ?? " "))
  .replace(/(<style\b[^>]*>)([\s\S]*?)(?=<\/style>)/gi, (_, a, css) => a + css.replace(/\/\*[\s\S]*?\*\//g, " "));

// The family of every @font-face rule in a look's CSS, quotes stripped.
export function fontFamilies(css) {
  return [...css.matchAll(/@font-face\s*{[^}]*?font-family\s*:\s*([^;}]+)/gi)].map((m) => unquote(m[1]));
}

// The words a scene shows: what's inside <template>, its scripts, styles, comments and tags gone, entities decoded once.
export function sceneText(html) {
  return markup(inside(noComments(html))).replace(/<[^>]*>/g, " ")
    .replace(/&(amp|lt|gt|quot|nbsp|#\d{1,6});/g, (_, e) => ENTITY[e] ?? String.fromCodePoint(Number(e.slice(1))))
    .replace(/\s+/g, " ").trim();
}

// A scene file checked for its box (W x H) and the look's fonts; returns the words it shows. src is its path in the plan.
export function checkScene(html, { src, id, W, H, fonts }) {
  const all = uncomment(html);
  if (!/<template\b/i.test(all)) throw new Error(`${src} has no <template>: put the scene's markup, style and script inside <template>…</template>`);
  const root = /<[a-z][^>]*?\sdata-composition-id\s*=\s*["']([^"']*)["'][^>]*>/i.exec(markup(inside(all)));
  if (root?.[1] !== id) throw new Error(`${src}'s root data-composition-id is "${root?.[1] ?? ""}": it must be "${id}", the file's name`);
  const attr = (k) => new RegExp(`\\s${k}\\s*=\\s*["']?([^"'\\s>]*)`, "i").exec(root[0])?.[1];
  const [w, h] = [attr("data-width"), attr("data-height")];
  if (w === undefined || h === undefined)
    throw new Error(`${src}'s root has no data-width and data-height: set data-width="${W}" data-height="${H}" and lay it out at that size`);
  if (w !== String(W) || h !== String(H))
    throw new Error(`${src} is ${w}x${h} but its box is ${W}x${H}: set data-width="${W}" data-height="${H}" and lay it out at that size`);
  if (!new RegExp(`window\\.__timelines\\s*\\[\\s*(["'\`])${id}\\1\\s*\\]\\s*=`).test(all))
    throw new Error(`${src} never registers its timeline: end its script with window.__timelines["${id}"] = tl`);
  // The CSS rules read the code: the styles, the style="…" attributes and the scripts (GSAP vars and cssText set CSS
  // too), never the words shown ("Font: Inter" is a label)
  const tags = (markup(all).match(/<[a-z][^>]*>/gi) ?? []).join("\n");
  const code = [...blocks(all, "style"), ...[...tags.matchAll(/\sstyle\s*=\s*(["'])([\s\S]*?)\1/gi)].map((m) => m[2]),
    ...blocks(all, "script")].join(";\n"); // ";": a style attribute's last declaration ends with it
  // GSAP's own random helpers, its "random(…)" string values and a stagger from "random" draw anew on each page load
  // too; the Web Animations API, CSS animations and transitions and SVG's own animation tags play on the wall clock
  const js = /\b(Math\.random|Date\.now|new\s+Date|performance\.now|setTimeout|setInterval|requestAnimationFrame|(?:gsap\.)?utils\.(?:random|shuffle))\b|(["'`]random\()|\bfrom\s*:\s*["'`]random["'`]|\.animate\s*\(/i.exec(all);
  const motion = /@(?:-webkit-)?keyframes\b|(?<![-\w])((?:-webkit-)?(?:transition|animation)(?:-[a-z]+)*)\s*:/i.exec(code);
  const smil = /<(animate(?:Transform|Motion)?|set)[\s/>]/i.exec(tags);
  const seek = js ? js[1] ?? (js[2] ? '"random(…)"' : /^from/i.test(js[0]) ? 'from: "random"' : ".animate()")
    : motion ? motion[1] ?? motion[0] : smil && `<${smil[1]}>`;
  if (seek) throw new Error(`${src} uses ${seek.replace(/\s+/g, " ")}: a scene must draw the same frame every time it is seeked, ` +
    "so drive everything from its paused timeline");
  for (const re of LOADS) for (const [, url] of all.matchAll(re))
    if (!GSAP.includes(url) && !NAMESPACES.includes(url) && !url.startsWith("#")) // #id: a gradient or symbol drawn in the file
      throw new Error(`${src} loads ${url}: a scene loads only GSAP from cdn.jsdelivr.net (gsap.min.js, CustomEase.min.js); draw everything else in code`);
  // fillText and strokeText too: a canvas's words would skip the checks as much as textContent's; and a string handed
  // to append, prepend, replaceChildren, before or after, or written into a text node's nodeValue
  const writes = /\b(textContent|innerText|innerHTML|outerHTML|insertAdjacentHTML|insertAdjacentText|createTextNode|document\.write(?:ln)?|fillText|strokeText)\b|\.(append|prepend|replaceChildren|before|after)\s*\((?:(?:[^()"'`]|\([^()]*\))*,)?\s*["'`]|\b(nodeValue)\s*=(?!=)/.exec(all);
  if (writes) throw new Error(`${src} writes words from its script (${writes.slice(1).find(Boolean)}): put every word in its markup, where it is checked`);
  for (const [, value] of code.matchAll(/(?<![-\w])content\s*:\s*([^;}]*)/gi))
    if (!['""', "''", "none"].includes(value.trim())) throw new Error(`${src} writes words with CSS content: put every word in its markup, where it is checked`);
  if (/(?<![-\w])font\s*:|\.font\s*=(?!=)/i.test(code)) throw new Error(`${src} sets a font with "font:": write font-family and font-size instead, so the font can be checked`);
  const families = [...code.matchAll(/(?<![-\w])font-family\s*:\s*((?:"[^"<>;{}\n]*"|'[^'<>;{}\n]*'|[^;}"'<>])+)/gi),
    ...code.matchAll(/\bfontFamily\s*[:=]\s*(["'`])(.*?)\1/g), ...tags.matchAll(/(?<![-\w])font-family\s*=\s*(["'])(.*?)\1/gi)]
    .map((m) => m.at(-1)); // CSS, a script's fontFamily, an SVG font-family attribute
  const none = "this look has no @font-face fonts, so its scenes show no words: draw the words with a recipe";
  for (const value of families) {
    const bad = value.replace(/!\s*important\s*$/i, "").split(",").map(unquote).find((f, i) => (i ? !GENERIC.includes(f) : !fonts.includes(f)));
    if (bad !== undefined) throw new Error(`${src} uses the font "${bad}", ${fonts.length ? `which this look doesn't have: use "${fonts.join('", "')}"` : `but ${none}`}`);
  }
  for (const [, px] of code.matchAll(/(?<![-\w])font-size\s*:\s*(\d*\.?\d+)px\b/gi))
    if (Number(px) < LIMITS.minPx) throw new Error(`${src} sets a ${Number(px)} px font-size: every text in a scene is ${LIMITS.minPx} px or more`);
  const text = sceneText(html), words = text ? text.split(" ").length : 0;
  if (text && !fonts.length) throw new Error(`${src} shows words, but ${none}`);
  if (text && !families.length) throw new Error(`${src} shows words but names no font: set font-family on its root to "${fonts[0]}"`);
  if (words > LIMITS.words) throw new Error(`${src} shows ${words} words: ${LIMITS.words} words at most; keep the words that are said`);
  return text;
}

// The host that plays placed scene visual v (the i-th scene) in its box from its start for its length. Track 100 + i
// is above every track a look gives its clips. Its id is for HyperFrames' lint (an element on the timeline needs one),
// "scene-" first so it can't take a look's own id ("cut", "visuals").
export function sceneHost(v, i) {
  const { id, box: [x0, y0, x1, y1] } = v.composed.scene, W = x1 - x0, H = y1 - y0;
  return `<div id="scene-${id}" class="g-scene" data-composition-id="${id}" data-composition-src="scenes/${id}.html" data-start="${v.start.toFixed(3)}" ` +
    `data-duration="${(v.end - v.start).toFixed(3)}" data-track-index="${100 + i}" data-width="${W}" data-height="${H}" ` +
    `style="position:absolute;left:${x0}px;top:${y0}px;width:${W}px;height:${H}px;overflow:hidden"></div>`;
}

// Each placed scene visual's file checked (its rules, its numbers, one visual per file) and copied to
// <hfDir>/scenes/<id>.html; returns their hosts, one a line, for the page's {{SCENES}}.
export function stageScenes(placed, { planDir, hfDir, words, fonts }) {
  const seen = new Map();
  return placed.map((v, i) => {
    const { src, id, box } = v.composed.scene, T = v.start.toFixed(2), file = resolve(planDir, src);
    if (!SCENE_PATH.test(src)) throw new Error(`the scene at ${T} s: "${src}" is not a file in scenes/`); // compose made it; kept honest
    if (!existsSync(file)) throw new Error(`the scene at ${T} s: ${src} isn't there: write it in scenes/ next to plan.json`);
    if (seen.has(src)) throw new Error(`${src} is used by two visuals (at ${seen.get(src)} and ${T} s): copy it to a second file with its own name`);
    seen.set(src, T);
    const text = checkScene(readFileSync(file, "utf8"), { src, id, W: box[2] - box[0], H: box[3] - box[1], fonts });
    const [first] = numbersIn(text), source = v.composed.source;
    if (first !== undefined && !["said", "member"].includes(source))
      throw new Error(`the scene at ${T} s shows ${first}: a visual with numbers needs "source": "said" or "member"`);
    if (source === "said") said({ start: v.start, end: v.end, text }, words);
    mkdirSync(join(hfDir, "scenes"), { recursive: true });
    copyFileSync(file, join(hfDir, "scenes", `${id}.html`));
    return sceneHost(v, i);
  }).join("\n");
}
