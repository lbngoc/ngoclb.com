// Kiểm nhóm `arcade` của spec 006 (research R8, build-contract §3): hàm thuần, không đọc đĩa — scripts/verify.mjs đọc
// output rồi gọi `verifyArcade`. Test: test/verify-arcade.test.js.
import { SITES, HUB } from "../src/_data/sites.js";
import { PLAIN_LANGS } from "./markdown/reading-marks.js";

/** gzip -9 của `assets/main.css` sau spec 006 (main 23fa4d2, đo 2026-12-19 — một file CSS chung cho 3 site);
 *  spec 007 FR-026: trần = BASE + 4096. */
export const BASE = { blog: 13173, work: 13173, about: 13173 };
export const FONT_MAX = 16384;
export const CSS_DELTA_MAX = 4096;
const ITERATION_MAX = 4;
const LANG_RE = /^[a-z0-9][a-z0-9+#._-]{0,23}$/;
// Selector thuộc vùng đọc / thành phần tĩnh của spec 007: cấm animation / transition (kiểm (10)).
const STATIC_SEL = /\.prose|\.code-frame|\.arc-window|\.arc-cmd|\.arc-portrait|--static|\.toc|\.arc-after|\.arc-dialog|\.arc-link/;
const FONT_FAMILY = "JetBrains Mono";

// ---- Tiện ích CSS (CSS đã minify) ----

/** Nội dung các khối `@<name> <điều kiện chứa cond> { … }` (khớp ngoặc nhọn). */
function atBlocks(css, atRe) {
  const out = [];
  for (const m of css.matchAll(atRe)) {
    const open = css.indexOf("{", m.index);
    if (open < 0) continue;
    let depth = 0;
    let i = open;
    for (; i < css.length; i++) {
      if (css[i] === "{") depth++;
      else if (css[i] === "}" && --depth === 0) break;
    }
    out.push(css.slice(open + 1, i));
  }
  return out;
}

const fontFaceBlocks = (css) => atBlocks(css, /@font-face\s*(?=\{)/g);

/** `url()` của @font-face JetBrains Mono (gồm `?v=`), hoặc null. */
function fontUrl(css) {
  for (const b of fontFaceBlocks(css)) {
    if (!b.includes(FONT_FAMILY)) continue;
    const m = /url\(\s*["']?([^)"']+?)["']?\s*\)/.exec(b);
    if (m) return m[1];
  }
  return null;
}

/** Mọi khai báo `animation` / `animation-iteration-count` có lặp vô hạn hoặc > 4: mảng mô tả. */
function badAnimations(css) {
  const bad = [];
  for (const m of css.matchAll(/(?:^|[;{}])\s*(animation|animation-iteration-count)\s*:\s*([^;}]*)/g)) {
    const prop = m[1];
    const value = m[2].replace(/!important/i, "").trim();
    if (!value || value === "none") continue;
    for (const part of value.replace(/\([^)]*\)/g, "").split(",")) {
      const tokens = part.trim().split(/\s+/);
      if (tokens.includes("infinite")) bad.push(`${prop}:${value} (infinite)`);
      else {
        const counts = tokens.filter((t) => /^\d+(\.\d+)?$/.test(t)).map(Number);
        if (counts.some((n) => n > ITERATION_MAX)) bad.push(`${prop}:${value} (> ${ITERATION_MAX} lần)`);
      }
    }
  }
  return bad;
}

// ---- Tiện ích HTML ----

const TAG = /<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g;
const VOID = new Set("area base br col embed hr img input link meta param source track wbr".split(" "));

const attr = (attrs, name) => {
  const m = new RegExp(`(?:^|\\s)${name}(?:\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+)))?(?=\\s|/|$)`, "i").exec(attrs);
  return m ? (m[1] ?? m[2] ?? m[3] ?? "") : null;
};
const classes = (attrs) => (attr(attrs, "class") ?? "").split(/\s+/).filter(Boolean);

/** Với mỗi phần tử khớp `pick(name, attrs)`: { attrs, inner } (HTML bên trong, đếm lồng cùng tên thẻ). */
function elementsOf(html, pick) {
  const out = [];
  for (const m of html.matchAll(TAG)) {
    if (m[1] || VOID.has(m[2].toLowerCase()) || !pick(m[2].toLowerCase(), m[3])) continue;
    const name = m[2].toLowerCase();
    const start = m.index + m[0].length;
    let depth = 1;
    const re = new RegExp(`<(/?)${name}(?=[\\s>/])(?:"[^"]*"|'[^']*'|[^>"'])*>`, "gi");
    re.lastIndex = start;
    let end = html.length;
    for (let t; (t = re.exec(html)); ) {
      depth += t[1] ? -1 : 1;
      if (depth === 0) {
        end = t.index;
        break;
      }
    }
    out.push({ attrs: m[3], inner: html.slice(start, end) });
  }
  return out;
}

/** Với mỗi phần tử khớp `pick(name, attrs)`: HTML bên trong. */
const innerOf = (html, pick) => elementsOf(html, pick).map((e) => e.inner);

const hasArcClass = (html, allow = () => false) => [...html.matchAll(/\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)].some((m) => (m[1] ?? m[2]).split(/\s+/).some((c) => c.startsWith("arc-") && !allow(c)));
const isBtnClass = (c) => c === "arc-btn" || c.startsWith("arc-btn--");

/** Trang danh sách có lưới + dòng lệnh (data-model §2) — xác định theo URL, không đoán từ layout. */
export function isDecorUrl(site, url) {
  const seg = url.split("/").filter(Boolean);
  if (!url.endsWith("/")) return false; // /404.html, /index.xml…
  if (site === "blog") {
    const tax = SITES.blog.taxonomies;
    if (seg.length === 0) return true;
    if (seg.length === 2 && seg[0] === "page") return /^\d+$/.test(seg[1]);
    if (seg.length === 1) return tax.includes(seg[0]);
    return seg.length === 2 && tax.includes(seg[0]);
  }
  if (site === "work") return seg.length === 0 || (seg[0] === "technologies" && seg.length <= 2);
  return false;
}

/** `.arc-prompt` của trang: mảng { hidden, n, cmd, anim } (đúng 1 phần tử mỗi dòng lệnh). */
function promptsOf(html) {
  const out = [];
  for (const m of html.matchAll(/<p\b((?:"[^"]*"|'[^']*'|[^>"'])*)>([\s\S]*?)<\/p>/gi)) {
    if (!classes(m[1]).includes("arc-prompt")) continue;
    const typed = /<span\b([^>]*)>([^<]*)<\/span>/gi;
    let t;
    let found = null;
    while ((t = typed.exec(m[2]))) if (classes(t[1]).includes("arc-typed")) found = t;
    const cmd = found ? found[2].replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"') : "";
    const n = found ? /--n:\s*(\d+)/.exec(attr(found[1], "style") ?? "") : null;
    out.push({
      hidden: (attr(m[1], "aria-hidden") ?? "") === "true",
      n: n ? Number(n[1]) : null,
      cmd,
      anim: found ? classes(found[1]).includes("arc-typed--anim") : false,
    });
  }
  return out;
}

/** Kiểm (9) trên một đoạn HTML vùng đọc: trả { errors, frames, labeled }. */
function codeFrameErrors(label, html) {
  const errors = [];
  const frames = elementsOf(html, (_n, a) => classes(a).includes("code-frame"));
  let pres = 0;
  let labeled = 0;
  for (const { attrs, inner } of frames) {
    const n = (inner.match(/<pre\b/gi) || []).length;
    pres += n;
    if (n !== 1) errors.push(`${label}: .code-frame phải chứa đúng 1 <pre>, có ${n}`);
    const outside = inner.replace(/<pre\b[\s\S]*?<\/pre>/gi, "").replace(/<[^>]*>/g, "").trim();
    if (outside) errors.push(`${label}: .code-frame có chữ ngoài <pre> ("${outside.slice(0, 30)}")`);
    const lang = attr(attrs, "data-lang");
    if (lang !== null) {
      labeled++;
      if (!LANG_RE.test(lang) || PLAIN_LANGS.includes(lang)) errors.push(`${label}: data-lang="${lang}" sai mẫu hoặc là văn bản thuần`);
    }
  }
  const total = (html.match(/<pre\b/gi) || []).length;
  if (total > pres) errors.push(`${label}: có <pre> trong vùng đọc nằm ngoài .code-frame`);
  return { errors, frames: frames.length, labeled };
}

/** Nội dung feed sau khi giải CDATA (giữ nguyên) và entity XML của phần còn lại. */
function decodeFeed(xml) {
  const unent = (t) => t.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'").replace(/&amp;/g, "&");
  let out = "";
  let last = 0;
  for (const m of xml.matchAll(/<!\[CDATA\[([\s\S]*?)\]\]>/g)) {
    out += unent(xml.slice(last, m.index)) + m[1];
    last = m.index + m[0].length;
  }
  return out + unent(xml.slice(last));
}

/** Kiểm (10): quy tắc CSS (đã minify) thuộc vùng đọc / thành phần tĩnh khai animation / transition khác none. */
function staticCssErrors(css) {
  const errors = [];
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selector = m[1].trim();
    if (!STATIC_SEL.test(selector)) continue;
    for (const d of m[2].split(";")) {
      const kv = /^\s*(animation|transition)(?:-[a-z-]+)?\s*:\s*(.*?)\s*$/i.exec(d);
      if (!kv) continue;
      const value = kv[2].replace(/!important/i, "").trim();
      if (value && value !== "none") errors.push(`CSS: ${selector} khai ${d.trim()} — vùng đọc / thành phần tĩnh không được animation / transition`);
    }
  }
  return errors;
}

const READ_REGIONS = [
  [".prose", (_n, a) => classes(a).includes("prose")],
  [".toc", (_n, a) => classes(a).includes("toc")],
  ["#comments", (_n, a) => attr(a, "id") === "comments"],
];

/**
 * @param {{ site: "blog"|"work"|"about", css: string, cssGzip: number, fontSize: number|null,
 *           pages: { url: string, html: string }[], feed?: string }} input
 * @returns {{ errors: string[], info: object }}
 */
export function verifyArcade({ site, css, cssGzip, fontSize, pages, feed }) {
  const errors = [];

  // (1) font
  const ff = fontFaceBlocks(css).find((b) => b.includes(FONT_FAMILY));
  if (!ff) errors.push(`main.css thiếu @font-face "${FONT_FAMILY}"`);
  else if (!/font-display\s*:\s*optional/.test(ff)) errors.push(`@font-face "${FONT_FAMILY}" phải có font-display:optional`);
  if (fontSize == null) errors.push("thiếu file font assets/fonts/jbm-700.woff2");
  else if (fontSize > FONT_MAX) errors.push(`font ${fontSize} B > ${FONT_MAX} B`);

  // (5) animation + chế độ
  for (const a of badAnimations(css)) errors.push(`animation phải lặp hữu hạn ≤ ${ITERATION_MAX} lần, không infinite: ${a}`);
  if (!atBlocks(css, /@media[^{]*prefers-reduced-motion[^{]*(?=\{)/g).some((b) => /animation\s*:\s*none/.test(b)))
    errors.push("CSS thiếu khối prefers-reduced-motion tắt animation (animation:none)");
  if (!atBlocks(css, /@media[^{]*forced-colors[^{]*(?=\{)/g).some((b) => /box-shadow\s*:\s*none/.test(b)))
    errors.push("CSS thiếu khối forced-colors bỏ box-shadow");

  // (6) ngân sách
  const base = BASE[site];
  if (base == null) errors.push(`không có mốc BASE cho site "${site}"`);
  else if (cssGzip > base + CSS_DELTA_MAX) errors.push(`gzip main.css ${cssGzip} B > mốc ${base} + ${CSS_DELTA_MAX} B`);

  // (10) vùng đọc / thành phần tĩnh
  errors.push(...staticCssErrors(css));

  // theo trang
  let codeFrames = 0;
  let labeled = 0;
  let projectWindows = 0;
  const want = fontUrl(css);
  let readPages = 0;
  let decorPages = 0;
  for (const { url, html } of pages) {
    // (2) preload font
    const pre = [...html.matchAll(/<link\b((?:"[^"]*"|'[^']*'|[^>"'])*)>/gi)]
      .map((m) => m[1])
      .find((a) => (attr(a, "rel") ?? "").toLowerCase() === "preload" && (attr(a, "as") ?? "").toLowerCase() === "font");
    if (!pre || attr(pre, "crossorigin") === null) errors.push(`${url}: thiếu <link rel="preload" as="font" crossorigin> cho font mono`);
    else if (want && attr(pre, "href") !== want) errors.push(`${url}: preload font ${attr(pre, "href")} ≠ url() trong CSS (${want}) — lệch ?v= ⇒ tải font 2 lần`);

    // (8) body
    const body = /<body\b((?:"[^"]*"|'[^']*'|[^>"'])*)>/i.exec(html);
    if (!body || !classes(body[1]).includes(`arc-${site}`)) errors.push(`${url}: <body> thiếu class arc-${site}`);

    // (3)(4) lưới + dòng lệnh chỉ ở trang danh sách
    const grid = !!body && classes(body[1]).includes("arc-grid");
    const prompts = promptsOf(html);
    if (isDecorUrl(site, url)) {
      decorPages++;
      if (!grid) errors.push(`${url}: trang danh sách thiếu arc-grid trên <body>`);
      if (prompts.length !== 1) errors.push(`${url}: cần đúng 1 .arc-prompt, có ${prompts.length}`);
      for (const p of prompts) {
        if (!p.hidden) errors.push(`${url}: .arc-prompt thiếu aria-hidden="true"`);
        if (p.n !== p.cmd.length) errors.push(`${url}: .arc-prompt --n=${p.n} ≠ độ dài lệnh ${p.cmd.length}`);
        if (!/^[\x20-\x7e]*$/.test(p.cmd)) errors.push(`${url}: lệnh .arc-prompt phải là ASCII ("${p.cmd}")`);
        if (p.anim !== p.cmd.length <= 32) errors.push(`${url}: .arc-typed--anim chỉ khi lệnh ≤ 32 ký tự (có ${p.cmd.length})`);
      }
    } else {
      if (grid) errors.push(`${url}: trang đọc / còn lại không được có arc-grid`);
      if (prompts.length) errors.push(`${url}: trang đọc / còn lại không được có .arc-prompt`);
    }

    // (7) vùng đọc sạch
    let touched = false;
    for (const [label, pick] of READ_REGIONS) {
      for (const inner of innerOf(html, pick)) {
        touched = true;
        if (hasArcClass(inner, label === "#comments" ? isBtnClass : undefined)) errors.push(`${url}: có class arc-* trong ${label} (vùng đọc không được đụng)`);
      }
    }
    if (touched) readPages++;

    // (14) blog: TOC trong khung widget + vùng sau bài (spec 007 US7, FR-039..FR-044)
    if (site === "blog") {
      const toc = elementsOf(html, (n, a) => n === "section" && attr(a, "data-widget") === "toc");
      for (const s of toc) {
        if (!classes(s.attrs).includes("arc-widget")) errors.push(`${url}: US7 — [data-widget="toc"] thiếu arc-widget`);
      }
      for (const inner of innerOf(html, (n, a) => n === "nav" && classes(a).includes("toc"))) {
        if (/arc-label/.test(inner)) errors.push(`${url}: US7 — heading arc-label nằm trong nav.toc`);
      }
      for (const d of elementsOf(html, (n) => n === "details")) {
        if (/class\s*=\s*"[^"]*\btoc\b/.test(d.inner) && !classes(d.attrs).includes("arc-widget")) errors.push(`${url}: US7 — details chứa .toc thiếu arc-widget`);
      }
      for (const inner of innerOf(html, READ_REGIONS[1][1])) {
        for (const o of inner.matchAll(/<ol\b([^>]*)>/gi)) if (attr(o[1], "role") !== "list") errors.push(`${url}: US7 — <ol> trong .toc thiếu role="list"`);
      }
      const after = innerOf(html, (_n, a) => classes(a).includes("arc-after")).join("");
      const outside = html.replace(after, "");
      if (/^\/\d{4}\/\d{2}\//.test(url) && (/\bid="comments"/.test(outside) || /aria-labelledby="related-title"/.test(outside))) errors.push(`${url}: US7 — #comments / related nằm ngoài .arc-after`);
    }

    // (15) work: không còn bình luận (spec 007 FR-048)
    if (site === "work" && (/\bid="comments"/.test(html) || /giscus/i.test(html))) errors.push(`${url}: US8 — work không có khu bình luận (id="comments" / giscus)`);

    // (13)(15) about + /404.html: dòng lệnh tĩnh duy nhất
    if (site === "about" || url === "/404.html") {
      const cmds = elementsOf(html, (_n, a) => classes(a).includes("arc-cmd"));
      if (cmds.length > 1) errors.push(`${url}: chỉ được có tối đa 1 .arc-cmd, có ${cmds.length}`);
      for (const { attrs, inner } of cmds) {
        if ((attr(attrs, "aria-hidden") ?? "") !== "true") errors.push(`${url}: .arc-cmd thiếu aria-hidden="true"`);
        const t = inner.replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
        if (!/^[\x20-\x7e]*$/.test(t)) errors.push(`${url}: chữ .arc-cmd phải là ASCII ("${t}")`);
      }
      if (elementsOf(html, (_n, a) => classes(a).includes("arc-typed")).length) errors.push(`${url}: không được có .arc-typed (dòng lệnh tĩnh)`);
    }

    // (11) lối về hub: header
    const header = elementsOf(html, (n) => n === "header")[0];
    if (header) {
      const hubUrl = `${HUB.origin}/`;
      const hubLinks = (h) => elementsOf(h, (n, a) => n === "a" && attr(a, "href") === hubUrl);
      const logo = elementsOf(header.inner, (n, a) => n === "a" && attr(a, "href") !== null)[0];
      const logoHref = logo ? attr(logo.attrs, "href") : null;
      const wantLogo = SITES[site].logoHome === "hub" ? hubUrl : `${SITES[site].origin}/`;
      if (logoHref !== wantLogo) errors.push(`${url}: hub — logo href ${logoHref} ≠ ${wantLogo}`);
      const menus = [
        ["nav Main", elementsOf(header.inner, (n, a) => n === "nav" && attr(a, "aria-label") === "Main")[0]],
        ["#mobile-menu", elementsOf(header.inner, (n, a) => n === "nav" && attr(a, "id") === "mobile-menu")[0]],
      ];
      for (const [label, nav] of menus) {
        const links = nav ? hubLinks(nav.inner) : [];
        if (SITES[site].logoHome === "hub") {
          if (links.length) errors.push(`${url}: hub — ${label} không được có link hub (logo đã về hub)`);
          continue;
        }
        if (links.length !== 1) {
          errors.push(`${url}: hub — ${label} cần đúng 1 link ${hubUrl}, có ${links.length}`);
          continue;
        }
        const first = elementsOf(nav.inner, (n) => n === "li")[0];
        if (!first || hubLinks(first.inner).length !== 1) errors.push(`${url}: hub — link hub phải là mục đầu của ${label}`);
        if (!/ngoclb\.com/.test(links[0].inner.replace(/<[^>]*>/g, ""))) errors.push(`${url}: hub — link hub ở ${label} thiếu chữ "ngoclb.com"`);
      }
    }

    // (12) work: cửa sổ project
    if (site === "work") {
      const wins = elementsOf(html, (_n, a) => attr(a, "data-project-detail") !== null);
      if (wins.length) {
        projectWindows++;
        const slug = url.split("/").filter(Boolean).pop() ?? "";
        const path = elementsOf(html, (_n, a) => classes(a).includes("arc-window__path"));
        if (!path.length) errors.push(`${url}: trang project thiếu .arc-window__path`);
        for (const { attrs, inner } of path) {
          if ((attr(attrs, "aria-hidden") ?? "") !== "true") errors.push(`${url}: .arc-window__path thiếu aria-hidden="true"`);
          if (inner.replace(/<[^>]*>/g, "").trim() !== `~/work/${slug}`) errors.push(`${url}: .arc-window__path phải là "~/work/${slug}"`);
        }
        const back = elementsOf(html, (n, a) => n === "a" && attr(a, "href") === "/").some((e) => /←\s*All work/.test(e.inner.replace(/<[^>]*>/g, "")));
        if (!back) errors.push(`${url}: thiếu link "← All work" href="/"`);
      }
    }

    // (9) khung code trong vùng .prose
    for (const inner of innerOf(html, READ_REGIONS[0][1])) {
      const r = codeFrameErrors(url, inner);
      errors.push(...r.errors);
      codeFrames += r.frames;
      labeled += r.labeled;
    }
  }

  // (9-feed) cùng quy tắc cho nội dung bài trong feed
  if (feed != null) errors.push(...codeFrameErrors("feed", decodeFeed(feed)).errors);

  return { errors, info: { cssGzip, base, delta: base == null ? null : cssGzip - base, fontSize, pages: pages.length, decorPages, readPages, codeFrames, labeled, projectWindows } };
}
