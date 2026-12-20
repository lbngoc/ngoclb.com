import { test } from "node:test";
import assert from "node:assert/strict";
import { verifyArcade, BASE, FONT_MAX, CSS_DELTA_MAX } from "../lib/verify-arcade.js";

const FONT = "/assets/fonts/jbm-700.woff2?v=abc1234567";
const CSS_OK =
  '@font-face{font-family:"JetBrains Mono";font-style:normal;font-weight:700;font-display:optional;src:url(' + FONT + ') format("woff2")}' +
  ".arc-caret{animation:logo-blink 1s steps(1,end) 1.4s 4}.logo-cursor{animation:logo-blink 1s steps(1,end) 4}" +
  "@media (prefers-reduced-motion:reduce){*,:before,:after{animation:none!important;transition:none!important}}" +
  "@media (forced-colors:active){.arc-card,.arc-btn{box-shadow:none}}";
const page = (url = "/x/", { head, body = '<body class="min-h-screen arc-blog">', main = "<main><p>hi</p></main>" } = {}) => ({
  url,
  html: `<!doctype html><html><head>${head ?? `<link rel="preload" href="${FONT}" as="font" type="font/woff2" crossorigin="">`}</head>${body}${main}</body></html>`,
});
const input = (over = {}) => ({
  site: "blog",
  css: CSS_OK,
  cssGzip: BASE.blog + 100,
  fontSize: 4720,
  pages: [page()],
  ...over,
});
const errs = (over) => verifyArcade(input(over)).errors;

test("đầu vào hợp lệ ⇒ không lỗi; có số đo", () => {
  const r = verifyArcade(input());
  assert.deepEqual(r.errors, []);
  assert.equal(r.info.cssGzip, BASE.blog + 100);
  assert.equal(r.info.fontSize, 4720);
});

test("(1) thiếu @font-face JetBrains Mono ⇒ lỗi", () => {
  assert.ok(errs({ css: CSS_OK.replace("JetBrains Mono", "Other") }).some((e) => /@font-face/.test(e)));
});
test("(1) font-display khác optional ⇒ lỗi", () => {
  assert.ok(errs({ css: CSS_OK.replace("font-display:optional", "font-display:swap") }).some((e) => /font-display/.test(e)));
});
test("(1) font > 16 384 B hoặc thiếu file ⇒ lỗi; đúng 16 384 ⇒ ok", () => {
  assert.ok(errs({ fontSize: FONT_MAX + 1 }).some((e) => /font/.test(e)));
  assert.ok(errs({ fontSize: null }).some((e) => /font/.test(e)));
  assert.deepEqual(errs({ fontSize: FONT_MAX }), []);
});

test("(2) trang thiếu preload font ⇒ lỗi", () => {
  const e = errs({ pages: [page("/a/", { head: "" })] });
  assert.ok(e.some((m) => m.includes("/a/") && /preload/.test(m)));
});
test("(2) preload thiếu crossorigin hoặc sai as ⇒ lỗi", () => {
  const nocors = `<link rel="preload" href="${FONT}" as="font" type="font/woff2">`;
  assert.ok(errs({ pages: [page("/a/", { head: nocors })] }).some((m) => /preload/.test(m)));
});
test("(2) ?v= của preload ≠ url() trong CSS ⇒ lỗi", () => {
  const stale = '<link rel="preload" href="/assets/fonts/jbm-700.woff2?v=zzzzzzzzzz" as="font" type="font/woff2" crossorigin="">';
  const e = errs({ pages: [page("/a/", { head: stale })] });
  assert.ok(e.some((m) => m.includes("/a/") && /\?v=/.test(m)));
});

test("(5) thiếu khối reduced-motion tắt animation ⇒ lỗi", () => {
  const css = CSS_OK.replace(/@media \(prefers-reduced-motion:reduce\)\{.*?\}\}/, "");
  assert.ok(errs({ css }).some((e) => /reduced-motion/.test(e)));
});
test("(5) thiếu khối forced-colors bỏ box-shadow ⇒ lỗi", () => {
  const css = CSS_OK.replace("@media (forced-colors:active){.arc-card,.arc-btn{box-shadow:none}}", "@media (forced-colors:active){.a{color:red}}");
  assert.ok(errs({ css }).some((e) => /forced-colors/.test(e)));
});
test("(5) animation infinite hoặc lặp > 4 ⇒ lỗi; lặp 4 hoặc không ghi ⇒ ok", () => {
  assert.ok(errs({ css: CSS_OK + ".x{animation:spin 1s linear infinite}" }).some((e) => /animation/.test(e)));
  assert.ok(errs({ css: CSS_OK + ".x{animation:a 1s steps(2) 5}" }).some((e) => /animation/.test(e)));
  assert.ok(errs({ css: CSS_OK + ".x{animation-iteration-count:infinite}" }).some((e) => /animation/.test(e)));
  assert.deepEqual(errs({ css: CSS_OK + ".x{animation:a 1s steps(2) 4}.y{animation:b .5s ease}.z{animation:none}" }), []);
});
test("(5) animation vô hạn của .arc-caret / .logo-cursor bị bắt", () => {
  assert.ok(errs({ css: CSS_OK.replace("1.4s 4}", "1.4s infinite}") }).some((e) => /arc-caret|animation/.test(e)));
  assert.ok(errs({ css: CSS_OK.replace("steps(1,end) 4}@media", "steps(1,end) infinite}@media") }).some((e) => /animation/.test(e)));
});

test("(6) gzip CSS > BASE + 4096 ⇒ lỗi; = BASE + 4096 ⇒ ok", () => {
  assert.ok(errs({ cssGzip: BASE.blog + CSS_DELTA_MAX + 1 }).some((e) => /gzip/.test(e)));
  assert.deepEqual(errs({ cssGzip: BASE.blog + CSS_DELTA_MAX }), []);
});

test("(7) class arc- trong .prose / .toc / #comments ⇒ lỗi; ngoài vùng đọc ⇒ ok", () => {
  const bad = (inner) => errs({ pages: [page("/2020/01/x/", { main: `<main><div class="prose prose-lg"><p>a</p>${inner}</div></main>` })] });
  assert.ok(bad('<a class="arc-chip" href="/">t</a>').some((e) => /\.prose/.test(e) && e.includes("/2020/01/x/")));
  assert.ok(errs({ pages: [page("/y/", { main: '<main><nav class="toc"><ol><li><a class="x arc-btn">t</a></li></ol></nav></main>' })] }).some((e) => /\.toc/.test(e)));
  assert.ok(errs({ pages: [page("/y/", { main: '<main><section id="comments"><div><span class="arc-tag">c</span></div></section></main>' })] }).some((e) => /#comments/.test(e)));
  assert.deepEqual(errs({ pages: [page("/y/", { main: '<main><div class="prose"><p>a</p></div><a class="arc-chip" href="/">ok</a></main>' })] }), []);
});

test("(7) #comments cho phép arc-btn / arc-btn--*, vẫn cấm arc-label", () => {
  const c = (inner) => errs({ pages: [page("/y/", { main: `<main><section id="comments">${inner}</section></main>` })] });
  assert.deepEqual(c('<button class="arc-btn">Show</button><button class="arc-btn arc-btn--solid">x</button>'), []);
  assert.ok(c('<h2 class="arc-label">C</h2>').some((e) => /#comments/.test(e)));
  assert.ok(c('<button class="arc-btn arc-chip">x</button>').some((e) => /#comments/.test(e)));
});

test("(10) .toc / .arc-after / .arc-dialog khai transition ⇒ lỗi", () => {
  assert.ok(errs({ css: CSS_OK + ".toc a{transition:color .2s}" }).some((e) => /\.toc/.test(e)));
  assert.ok(errs({ css: CSS_OK + ".arc-after{transition:all .2s}" }).some((e) => /arc-after/.test(e)));
  assert.ok(errs({ css: CSS_OK + ".arc-dialog{animation:x 1s}" }).some((e) => /arc-dialog/.test(e)));
});

const POST = "/2020/01/x/";
const postPage = (main) => errs({ pages: [page(POST, { main: `<main>${main}</main>` })] }).filter((e) => /US7|toc|arc-after/.test(e));
const GOOD_TOC = '<section data-widget="toc" class="arc-widget"><h2 class="arc-label">t</h2><nav class="toc"><ol role="list"><li><a href="#a">A</a></li></ol></nav></section>';
test("(14) blog: TOC rail / mobile / ol / vùng sau bài", () => {
  assert.deepEqual(postPage(GOOD_TOC), []);
  assert.ok(postPage(GOOD_TOC.replace(' class="arc-widget"', "")).some((e) => /arc-widget/.test(e)));
  assert.ok(postPage('<section data-widget="toc" class="arc-widget"><nav class="toc"><h2 class="arc-label">t</h2><ol role="list"><li>a</li></ol></nav></section>').some((e) => /arc-label/.test(e)));
  assert.ok(postPage('<details><div class="toc"><ol role="list"><li>a</li></ol></div></details>').some((e) => /details/.test(e)));
  assert.deepEqual(postPage('<details class="arc-widget"><div class="toc"><ol role="list"><li>a</li></ol></div></details>'), []);
  assert.ok(postPage(GOOD_TOC.replace('<ol role="list">', "<ol>")).some((e) => /role="list"/.test(e)));
  assert.ok(postPage('<section id="comments"></section>').some((e) => /arc-after/.test(e)));
  assert.ok(postPage('<section aria-labelledby="related-title"></section>').some((e) => /arc-after/.test(e)));
  assert.deepEqual(postPage('<div class="arc-after"><section id="comments"></section><section aria-labelledby="related-title"></section></div>'), []);
});

test("(8) <body> thiếu arc-<site> ⇒ lỗi; đủ ⇒ ok (không nhầm arc-blogger)", () => {
  assert.ok(errs({ pages: [page("/z/", { body: '<body class="min-h-screen">' })] }).some((e) => /arc-blog/.test(e) && e.includes("/z/")));
  assert.ok(errs({ pages: [page("/z/", { body: '<body class="arc-blogger">' })] }).some((e) => /arc-blog/.test(e)));
  assert.ok(errs({ site: "work", cssGzip: BASE.work, pages: [page("/z/", { body: '<body class="arc-blog">' })] }).some((e) => /arc-work/.test(e)));
});

// ---- (3)(4) trang trí: lưới + dòng lệnh (research R8) ----
import { isDecorUrl } from "../lib/verify-arcade.js";

test("isDecorUrl: đúng tập trang danh sách theo URL (data-model §2)", () => {
  for (const u of ["/", "/page/2/", "/page/13/", "/categories/", "/tags/", "/series/", "/authors/", "/tags/javascript/", "/categories/web/", "/series/x-y/", "/authors/ngoc/"])
    assert.equal(isDecorUrl("blog", u), true, `blog ${u}`);
  for (const u of ["/2020/01/x/", "/404.html", "/page/", "/page/x/", "/tags/a/b/", "/about/", "/technologies/", "/index.xml", "/technologies/php/"])
    assert.equal(isDecorUrl("blog", u), false, `blog ${u}`);
  for (const u of ["/", "/technologies/", "/technologies/php/"]) assert.equal(isDecorUrl("work", u), true, `work ${u}`);
  for (const u of ["/page/2/", "/tags/", "/storywoolf/", "/project/x/", "/404.html", "/technologies/php/x/"]) assert.equal(isDecorUrl("work", u), false, `work ${u}`);
  for (const u of ["/", "/cv/", "/404.html"]) assert.equal(isDecorUrl("about", u), false, `about ${u}`);
});

const prompt = (cmd = "cd /tags/", { n = cmd.length, hidden = true, anim = cmd.length <= 32 } = {}) =>
  `<p class="arc-prompt"${hidden ? ' aria-hidden="true"' : ""}><span>&gt; </span><span class="arc-typed${anim ? " arc-typed--anim" : ""}" style="--n: ${n}">${cmd}</span><span class="arc-caret"></span></p>`;
const decor = (url, extra = {}) =>
  page(url, { body: '<body class="min-h-screen arc-blog arc-grid">', main: `<main>${extra.prompt ?? prompt("cd " + url)}<h1>t</h1></main>` });

test("(3) trang thuộc tập trang trí: đủ arc-grid + 1 .arc-prompt ⇒ ok, đếm vào decorPages", () => {
  const r = verifyArcade(input({ pages: [decor("/tags/"), decor("/"), page("/2020/01/x/")] }));
  assert.deepEqual(r.errors, []);
  assert.equal(r.info.decorPages, 2);
});
test("(3) trang thuộc tập thiếu arc-grid hoặc số .arc-prompt ≠ 1 ⇒ lỗi", () => {
  const nogrid = page("/tags/", { main: `<main>${prompt("cd /tags/")}</main>` });
  assert.ok(errs({ pages: [nogrid] }).some((e) => e.includes("/tags/") && /arc-grid/.test(e)));
  const none = page("/tags/", { body: '<body class="arc-blog arc-grid">', main: "<main><h1>t</h1></main>" });
  assert.ok(errs({ pages: [none] }).some((e) => e.includes("/tags/") && /arc-prompt/.test(e)));
  const two = decor("/tags/", { prompt: prompt("cd /tags/") + prompt("cd /tags/") });
  assert.ok(errs({ pages: [two] }).some((e) => e.includes("/tags/") && /arc-prompt/.test(e)));
});
test("(3) trang ngoài tập (bài, project, about, 404) có arc-grid hoặc .arc-prompt ⇒ lỗi", () => {
  const grid = page("/2020/01/x/", { body: '<body class="arc-blog arc-grid">' });
  assert.ok(errs({ pages: [grid] }).some((e) => e.includes("/2020/01/x/") && /arc-grid/.test(e)));
  const pr = page("/404.html", { main: `<main>${prompt("cd /404.html")}</main>` });
  assert.ok(errs({ pages: [pr] }).some((e) => e.includes("/404.html") && /arc-prompt/.test(e)));
  assert.ok(errs({ site: "about", cssGzip: BASE.about, pages: [page("/", { body: '<body class="arc-about arc-grid">' })] }).some((e) => /arc-grid/.test(e)));
});
test("(4) .arc-prompt thiếu aria-hidden, --n sai độ dài, lệnh không ASCII, gõ khi n > 32 ⇒ lỗi", () => {
  const e = (p) => errs({ pages: [decor("/tags/", { prompt: p })] });
  assert.ok(e(prompt("cd /tags/", { hidden: false })).some((m) => /aria-hidden/.test(m)));
  assert.ok(e(prompt("cd /tags/", { n: 3 })).some((m) => /--n/.test(m)));
  assert.ok(e(prompt("cd /tags/é/")).some((m) => /ASCII/.test(m)));
  const long = "cd /tags/" + "x".repeat(30);
  assert.ok(e(prompt(long, { anim: true })).some((m) => /32/.test(m)));
  assert.deepEqual(e(prompt(long, { anim: false })), []);
  assert.deepEqual(e(prompt("cd /tags/" + "x".repeat(23), { anim: true })), []); // đúng 32 ký tự ⇒ vẫn gõ
});

// ---- Spec 007: (9) khung code, (10) vùng đọc tĩnh ----
const prose = (inner) => page("/2020/01/x/", { main: `<main><div class="prose">${inner}</div></main>` });
const frameErrs = (inner) => errs({ pages: [prose(inner)] }).filter((e) => /code-frame|<pre|data-lang/.test(e));

test("(9) <pre> trong .prose nằm ngoài .code-frame ⇒ lỗi", () => {
  assert.ok(frameErrs("<pre><code>x</code></pre>").length > 0);
});
test("(9) .code-frame có chữ ngoài pre hoặc 2 pre ⇒ lỗi", () => {
  assert.ok(frameErrs('<div class="code-frame">oops<pre>x</pre></div>').length > 0);
  assert.ok(frameErrs('<div class="code-frame"><pre>a</pre><pre>b</pre></div>').length > 0);
  assert.ok(frameErrs('<div class="code-frame"></div>').length > 0);
});
test('(9) data-lang="text" hoặc "Bad Lang" ⇒ lỗi', () => {
  assert.ok(frameErrs('<div class="code-frame" data-lang="text"><pre>x</pre></div>').length > 0);
  assert.ok(frameErrs('<div class="code-frame" data-lang="Bad Lang"><pre>x</pre></div>').length > 0);
});
test("(9) khung hợp lệ ⇒ không lỗi; có số đo codeFrames / labeled", () => {
  const html = '<div class="code-frame" data-lang="js"><pre tabindex="0">x</pre>\n</div><div class="code-frame"><pre tabindex="0">y</pre></div>';
  assert.deepEqual(errs({ pages: [prose(html)] }), []);
  const r = verifyArcade(input({ pages: [prose(html)] }));
  assert.equal(r.info.codeFrames, 2);
  assert.equal(r.info.labeled, 1);
});
test("(9-feed) feed: .code-frame có chữ ngoài pre ⇒ lỗi; feed hợp lệ hoặc vắng ⇒ không lỗi", () => {
  const cdata = (h) => `<rss><channel><item><description><![CDATA[${h}]]></description></item></channel></rss>`;
  const escaped = (h) => `<rss><channel><item><description>${h.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</description></item></channel></rss>`;
  const bad = '<div class="code-frame">oops<pre>x</pre></div>';
  const ok = '<div class="code-frame" data-lang="js"><pre>x</pre></div>';
  assert.ok(errs({ feed: cdata(bad) }).some((e) => /feed/.test(e)));
  assert.ok(errs({ feed: escaped(bad) }).some((e) => /feed/.test(e)));
  assert.deepEqual(errs({ feed: cdata(ok) }), []);
  assert.deepEqual(errs({ feed: escaped(ok) }), []);
  assert.deepEqual(errs({}), []);
});

test("(10) .prose a{transition} hoặc .code-frame>pre{animation} ⇒ lỗi; transition:none ⇒ ok", () => {
  assert.ok(errs({ css: CSS_OK + ".prose a{transition:color .2s}" }).some((e) => /transition|animation/.test(e) && /\.prose/.test(e)));
  assert.ok(errs({ css: CSS_OK + ".code-frame>pre{animation:x 1s}" }).some((e) => /code-frame/.test(e)));
  assert.ok(errs({ css: CSS_OK + ".arc-card--static{transition:transform .1s}" }).some((e) => /--static/.test(e)));
  assert.deepEqual(errs({ css: CSS_OK + ".prose a{transition:none}.arc-window{animation:none}" }), []);
  // quy tắc không liên quan vẫn được phép có transition
  assert.deepEqual(errs({ css: CSS_OK + ".arc-btn{transition:transform .1s}" }), []);
});

// ---- Spec 007: (13) about ----
const about = (main) => errs({ site: "about", cssGzip: BASE.about, pages: [page("/", { body: '<body class="arc-about">', main: `<main>${main}</main>` })] });
const CMD = '<p class="arc-cmd" aria-hidden="true"><span>$</span> whoami</p>';

test("(13) about: 2 .arc-cmd, thiếu aria-hidden, chữ không ASCII ⇒ lỗi", () => {
  assert.ok(about(CMD + CMD).some((e) => /arc-cmd/.test(e)));
  assert.ok(about('<p class="arc-cmd"><span>$</span> whoami</p>').some((e) => /aria-hidden/.test(e)));
  assert.ok(about('<p class="arc-cmd" aria-hidden="true">$ whoamí</p>').some((e) => /ASCII/.test(e)));
});
test("(13) about: có .arc-typed hoặc .arc-prompt ⇒ lỗi", () => {
  assert.ok(about(CMD + '<p class="arc-prompt" aria-hidden="true"><span class="arc-typed" style="--n:3">cd /</span></p>').length > 0);
  assert.ok(about(CMD + '<span class="arc-typed" style="--n:1">x</span>').some((e) => /arc-typed/.test(e)));
});
test("(13) about: 1 .arc-cmd aria-hidden `$ whoami` ⇒ không lỗi; không có .arc-cmd cũng ok", () => {
  assert.deepEqual(about(CMD), []);
  assert.deepEqual(about("<h1>x</h1>"), []);
});

// ---- Spec 007: (12) cửa sổ project ----
const proj = (url, main) => errs({ site: "work", cssGzip: BASE.work, pages: [page(url, { body: '<body class="arc-work">', main: `<main>${main}</main>` })] });
const WIN = (slug = "foo") =>
  `<div data-project-detail class="arc-window"><div class="arc-window__bar"><p class="arc-window__path" aria-hidden="true">~/work/${slug}</p><a href="/" class="arc-btn">← All work</a></div></div>`;

test("(12) work: thiếu path / path không aria-hidden / chữ ≠ ~/work/<slug> / thiếu link ⇒ lỗi", () => {
  assert.ok(proj("/foo/", '<div data-project-detail><a href="/">← All work</a></div>').some((e) => /arc-window__path/.test(e)));
  assert.ok(proj("/foo/", WIN().replace(' aria-hidden="true"', "")).some((e) => /aria-hidden/.test(e)));
  assert.ok(proj("/foo/", WIN("bar")).some((e) => /~\/work\/foo/.test(e)));
  assert.ok(proj("/foo/", WIN().replace('<a href="/" class="arc-btn">← All work</a>', "")).some((e) => /All work/.test(e)));
});
test("(12) work: đủ ⇒ không lỗi, có projectWindows; trang không có [data-project-detail] ⇒ bỏ qua", () => {
  assert.deepEqual(proj("/foo/", WIN()), []);
  assert.deepEqual(proj("/other/", "<h1>work</h1>"), []);
  const r = verifyArcade(input({ site: "work", cssGzip: BASE.work, pages: [page("/foo/", { body: '<body class="arc-work">', main: `<main>${WIN()}</main>` })] }));
  assert.equal(r.info.projectWindows, 1);
});

// ---- Spec 007: (11) lối về hub ----
const HUBA = (cls = "arc-nav") => `<a href="https://ngoclb.com/" class="${cls}"><span aria-hidden="true">~</span><span class="sr-only">ngoclb.com</span></a>`;
const HUBM = '<a href="https://ngoclb.com/" class="arc-nav"><span aria-hidden="true">~&nbsp;</span>ngoclb.com</a>';
const header = ({ logo = "https://blog.ngoclb.com/", desk = `<li>${HUBA()}</li><li><a href="/">Blog</a></li>`, mob = `<li>${HUBM}</li><li><a href="/">Blog</a></li>` } = {}) =>
  `<header><a href="${logo}" aria-label="home">logo</a><nav aria-label="Main"><ul>${desk}</ul></nav><nav id="mobile-menu" aria-label="Mobile"><ul>${mob}</ul></nav></header>`;
const hubErrs = (main, over = {}) =>
  errs({ pages: [page("/2020/01/x/", { main: header(main) + "<main></main>", ...over })] }).filter((e) => /hub/.test(e));
const hubPage = (site, hdr) => errs({ site, cssGzip: BASE[site], pages: [page("/z/", { body: `<body class="arc-${site}">`, main: hdr + "<main></main>" })] }).filter((e) => /hub/.test(e));

test("(11) blog: header đúng ⇒ không lỗi", () => {
  assert.deepEqual(hubPage("blog", header()), []);
});
test("(11) blog: thiếu link hub ở menu mobile / không phải mục đầu / 2 link hub / logo sai ⇒ lỗi", () => {
  assert.ok(hubPage("blog", header({ mob: '<li><a href="/">Blog</a></li>' })).length > 0);
  assert.ok(hubPage("blog", header({ desk: `<li><a href="/">Blog</a></li><li>${HUBA()}</li>` })).length > 0);
  assert.ok(hubPage("blog", header({ desk: `<li>${HUBA()}</li><li>${HUBA()}</li>` })).length > 0);
  assert.ok(hubPage("blog", header({ logo: "https://ngoclb.com/" })).length > 0);
});
test("(11) blog: link hub thiếu chữ ngoclb.com ⇒ lỗi", () => {
  assert.ok(hubPage("blog", header({ desk: `<li><a href="https://ngoclb.com/">~</a></li>` })).length > 0);
});
test("(11) about: logo về hub, 0 link hub ở menu ⇒ ok; sai ⇒ lỗi", () => {
  const ok = header({ logo: "https://ngoclb.com/", desk: '<li><a href="/">Blog</a></li>', mob: '<li><a href="/">Blog</a></li>' });
  assert.deepEqual(hubPage("about", ok), []);
  assert.ok(hubPage("about", header({ logo: "https://about.ngoclb.com/", desk: '<li><a href="/">Blog</a></li>', mob: '<li><a href="/">Blog</a></li>' })).length > 0);
  assert.ok(hubPage("about", header({ logo: "https://ngoclb.com/" })).length > 0);
});

// ---- Spec 007: (15) work không bình luận; 404 có dòng lệnh tĩnh ----
test("(15) work: trang có id=\"comments\" hoặc chữ giscus ⇒ lỗi; blog giữ nguyên", () => {
  const w = (main, site = "work") => errs({ site, cssGzip: BASE[site], pages: [page("/x/", { body: `<body class="arc-${site}">`, main: `<main>${main}</main>` })] });
  assert.ok(w('<section id="comments"></section>').some((e) => /comments|giscus/.test(e)));
  assert.ok(w("<p>giscus</p>").some((e) => /giscus/.test(e)));
  assert.deepEqual(w("<p>ok</p>"), []);
  assert.deepEqual(w('<section id="comments"></section>', "blog").filter((e) => /bình luận/.test(e)), []);
});
test("(15) /404.html mọi site: 2 .arc-cmd, thiếu aria-hidden, không ASCII ⇒ lỗi; 1 hợp lệ ⇒ ok", () => {
  for (const site of ["blog", "work", "about"]) {
    const f = (main) => errs({ site, cssGzip: BASE[site], pages: [page("/404.html", { body: `<body class="arc-${site}">`, main: `<main>${main}</main>` })] });
    assert.ok(f(CMD + CMD).some((e) => /arc-cmd/.test(e)), site);
    assert.ok(f('<p class="arc-cmd"><span>$</span> cd</p>').some((e) => /aria-hidden/.test(e)), site);
    assert.ok(f('<p class="arc-cmd" aria-hidden="true">$ cd: không</p>').some((e) => /ASCII/.test(e)), site);
    assert.deepEqual(f(CMD), [], site);
  }
});
