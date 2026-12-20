import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import markdownIt from "markdown-it";
import { createMarkdown } from "../lib/markdown/index.js";

const require = createRequire(import.meta.url);
const highlightOptions = require("@11ty/eleventy-plugin-syntaxhighlight/src/markdownSyntaxHighlightOptions.js");

// Giống eleventy.config.js: plugin syntaxhighlight gắn `highlight` vào markdown-it qua amendLibrary.
const md = createMarkdown();
md.set({ highlight: highlightOptions({ preAttributes: { tabindex: 0 } }) });
const render = (s) => md.render(s);
const fence = (info, body = "x = 1") => `\`\`\`${info}\n${body}\n\`\`\`\n`;
const text = (html) => html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();

test("fence có ngôn ngữ ⇒ code-frame[data-lang] bọc đúng 1 pre, output pre giữ nguyên", () => {
  const html = render(fence("js", "const a = 1;"));
  assert.match(html, /^<div class="code-frame" data-lang="js"><pre[^>]*tabindex="0"/);
  assert.match(html, /<\/pre>\s*<\/div>\s*$/);
  assert.equal((html.match(/<pre/g) || []).length, 1);
  assert.equal((html.match(/tabindex/g) || []).length, 1);
  assert.match(html, /<code[^>]*>/);
});

test("fence `JS/1-3` ⇒ data-lang=js (chữ thường, cắt trước /)", () => {
  const html = render(fence("JS/1-3", "a\nb\nc"));
  assert.match(html, /<div class="code-frame" data-lang="js">/);
});

test("fence trống và các tên văn bản thuần ⇒ có khung nhưng KHÔNG data-lang", () => {
  for (const info of ["", "text", "plaintext", "txt", "plain", "none"]) {
    const html = render(fence(info));
    assert.match(html, /^<div class="code-frame"><pre/, `info="${info}"`);
    assert.doesNotMatch(html, /data-lang/, `info="${info}"`);
  }
});

test("lang không khớp mẫu (dài 25 ký tự, có `<`) ⇒ không data-lang", () => {
  const long = "a".repeat(25);
  assert.doesNotMatch(render(fence(long)), /data-lang/);
  assert.doesNotMatch(render(fence("a<b")), /data-lang/);
  assert.match(render(fence("a".repeat(24))), /data-lang="a{24}"/);
});

test("khối thụt 4 dấu cách ⇒ bọc, không data-lang, pre có tabindex=0", () => {
  const html = render("para\n\n    indented 1\n    indented 2\n");
  assert.match(html, /<div class="code-frame"><pre tabindex="0">/);
  assert.doesNotMatch(html, /data-lang/);
});

test("fence không ngôn ngữ ⇒ <pre tabindex=\"0\"> (không nhân đôi khi đã có)", () => {
  const plain = render(fence(""));
  assert.equal((plain.match(/tabindex="0"/g) || []).length, 1);
  const js = render(fence("js"));
  assert.equal((js.match(/tabindex/g) || []).length, 1);
});

test("đoạn chỉ có ảnh / link bọc ảnh ⇒ p.md-img; ảnh giữa chữ ⇒ không class", () => {
  assert.match(render("![a](/x.png)"), /<p class="md-img">/);
  assert.match(render("[![a](/x.png)](https://example.com)"), /<p class="md-img">/);
  assert.match(render("![a](/x.png)\n"), /<p class="md-img">/);
  assert.doesNotMatch(render("chữ ![a](/x.png) chữ"), /md-img/);
  assert.doesNotMatch(render("![a](/x.png) và chữ"), /md-img/);
  assert.doesNotMatch(render("chỉ chữ"), /md-img/);
});

test("bất biến: textContent trước / sau plugin giống hệt trên fixture nhiều khối", () => {
  const fixture = [
    "# T\n",
    "đoạn có [link](https://a.b) và ![i](/x.png) giữa chữ\n",
    fence("js", "const a = '<b>' && 1;"),
    fence("", "plain <tag>"),
    fence("text", "t"),
    "    indented\n",
    "![solo](/y.png)\n",
    "> quote\n",
  ].join("\n");
  // Bản gốc: markdown-it trần (không plugin của repo) với cùng highlight.
  const bare = markdownIt({ html: true });
  bare.set({ highlight: highlightOptions({ preAttributes: { tabindex: 0 } }) });
  assert.equal(text(render(fixture)), text(bare.render(fixture)));
});
