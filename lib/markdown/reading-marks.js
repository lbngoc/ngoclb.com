// Dấu hiệu cho vùng đọc arcade (spec 007, research R1 / R4, data-model §3–§4).
// Chỉ thêm phần tử bọc + thuộc tính, 0 chữ ⇒ textContent của bài và feed không đổi (FR-024).
//   - fence / code_block: bọc `<div class="code-frame"[ data-lang]>` (nhãn ngôn ngữ vẽ bằng CSS, nằm ngoài vùng cuộn của pre);
//   - đoạn chỉ có ảnh (hoặc link bọc ảnh): `<p class="md-img">` để CSS chỉ viền ảnh khối.

export const PLAIN_LANGS = ["text", "plaintext", "txt", "plain", "none"];
const LANG_RE = /^[a-z0-9][a-z0-9+#._-]{0,23}$/;

/** Tên ngôn ngữ dùng làm nhãn; "" khi không có nhãn (rỗng, văn bản thuần, hoặc sai mẫu). */
export function langOf(info) {
  const lang = String(info ?? "").trim().split(/\s+/)[0].split("/")[0].trim().toLowerCase();
  return LANG_RE.test(lang) && !PLAIN_LANGS.includes(lang) ? lang : "";
}

/** Bọc HTML của một khối code (đã có `<pre>`) thành khung có nhãn tuỳ chọn. */
export function codeFrame(html, lang) {
  return `<div class="code-frame"${lang ? ` data-lang="${lang}"` : ""}>${html}</div>`;
}

// `<pre>` là vùng cuộn ngang ⇒ phải focus được bằng phím (axe: scrollable-region-focusable).
const withTabindex = (html) => html.replace(/^(\s*)<pre(?![^>]*\btabindex\b)/, '$1<pre tabindex="0"');

export default function readingMarks(md) {
  for (const rule of ["fence", "code_block"]) {
    const original = md.renderer.rules[rule];
    md.renderer.rules[rule] = (tokens, idx, options, env, slf) => {
      const token = tokens[idx];
      const html = withTabindex(original(tokens, idx, options, env, slf));
      return codeFrame(html, rule === "fence" ? langOf(token.info) : "");
    };
  }

  md.core.ruler.push("md_img", (state) => {
    const { tokens } = state;
    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i].type !== "paragraph_open" || tokens[i + 1]?.type !== "inline") continue;
      const kids = (tokens[i + 1].children ?? []).filter(
        (t) => t.type !== "softbreak" && !(t.type === "text" && !t.content.trim()),
      );
      const types = kids.map((t) => t.type).join(",");
      if (types === "image" || types === "link_open,image,link_close") tokens[i].attrJoin("class", "md-img");
    }
  });
}
