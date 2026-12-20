# Build contract — Spec 007

## §1 Markdown (`lib/markdown/reading-marks.js`, dùng trong `createMarkdown()` sau `rewrite`)

- `fence` / `code_block`: output = `<div class="code-frame"[ data-lang]>` + output gốc của rule + `</div>` (data-model §3).
  Output gốc (plugin Prism, `tabindex="0"`, `language-*`) không đổi, trừ `<pre>` chưa có `tabindex` được thêm `tabindex="0"`.
- Export `codeFrame(html, lang)` — shortcode `highlight` gọi trên chuỗi trả về (cả nhánh `linenos`).
- Core rule đánh `class="md-img"` lên `paragraph_open` của đoạn chỉ có ảnh (data-model §4).
- Bất biến: `textContent` của HTML render từ mọi bài trước / sau plugin giống hệt (test so `textContent` trên fixture).

## §2 Bộ kiểm `verifyArcade` (`lib/verify-arcade.js`)

Đầu vào `{ site, css, cssGzip, fontSize, pages, feed? }` — `feed` (mới, tuỳ chọn) là nội dung `index.xml` do
`scripts/verify.mjs` truyền khi `site.feed`. Kiểm (1)–(8) của spec 006 giữ, trừ `BASE` đổi mốc.

| # | Kiểm | Lỗi khi |
|---|------|---------|
| 6 | ngân sách | `cssGzip > BASE[site] + 4096` (BASE = mốc sau 006) |
| 7 | vùng đọc | class `arc-*` trong `.prose` / `.toc`; trong `#comments` mọi class `arc-*` trừ `arc-btn` (US7) |
| 9 | khung code | `pre` trong `.prose` ngoài `.code-frame`; `.code-frame` ≠ 1 `pre` hoặc có chữ ngoài `pre`; `data-lang` sai mẫu hoặc thuộc `PLAIN_LANGS`; áp cả cho `feed` sau khi giải CDATA / entity |
| 10 | CSS tĩnh | quy tắc có selector chứa `.prose`, `.code-frame`, `.arc-window`, `.arc-cmd`, `.arc-portrait`, `--static`, `.toc`, `.arc-after` mà khai `animation` / `transition` ≠ `none` |
| 11 | lối về hub | blog / work: ≠ 1 link hub ở mỗi menu, không phải mục đầu, thiếu chữ "ngoclb.com", logo ≠ origin site. about: logo ≠ hub, có link hub trong menu |
| 12 | cửa sổ project | work, trang có `[data-project-detail]`: thiếu `.arc-window__path[aria-hidden=true]` = `~/work/<slug>`; thiếu link "← All work" `href="/"` |
| 14 | TOC / sau bài (blog) | `[data-widget="toc"]` thiếu `arc-widget` hoặc heading `arc-label` nằm trong `nav.toc`; `details` chứa `.toc` thiếu `arc-widget`; `<ol>` trong `.toc` thiếu `role="list"`; trang bài có `#comments` hoặc bài liên quan mà không nằm trong `.arc-after` |
| 15 | work bỏ bình luận + 404 (US8) | work: có `id="comments"` hoặc `giscus` trên bất kỳ trang nào; 404 (3 site): > 1 `.arc-cmd`, thiếu `aria-hidden="true"`, chữ không ASCII |
| 13 | about | > 1 `.arc-cmd`, `.arc-cmd` thiếu `aria-hidden="true"` hoặc chữ không ASCII; có `.arc-typed` / `.arc-prompt` / `arc-grid` |

`info` thêm: `codeFrames` (số khung), `labeled` (số có nhãn), `projectWindows`.

## §3 Test

| File | Phủ |
|------|-----|
| `test/reading-marks.test.js` (mới) | fence có / không lang, `text`, `js/1-3`, lang dài / lạ, khối thụt 4 dấu cách, ảnh khối / inline / link bọc ảnh, bất biến `textContent` |
| `test/hugo-shortcodes.test.js` | `highlight` bọc `code-frame` (cả `linenos`) |
| `test/site.test.js` | `logoHref`, `logoLabel`, `hubInMenu`, `hub.url` theo `SITE` |
| `test/verify-arcade.test.js` | dương / âm cho (6) mốc mới, (9)–(13) |
| `test/toc.test.js` | `<ol role="list">` ở mọi cấp |
| `test/verify-arcade.test.js` (US7) | dương / âm cho (7) mới (`arc-btn` được phép trong `#comments`, `arc-label` không) và (14) |
| `test/profile.test.js` | (nếu kiểm HTML about) cập nhật class mới, JSON-LD không đổi |

## §4 Không hồi quy

- `npm run build` (mọi site + verify + `legacy:check`) xanh; `npm test` xanh.
- Hub: output `_site/hub` chỉ khác chuỗi `?v=` (CSS hub không import `arcade-prose.css`).
- So output `main` ↔ nhánh (quickstart §4): URL, sitemap, `_redirects`, `<title>`, meta description, canonical, JSON-LD giống
  hệt; `textContent` của mọi vùng `.prose` và của `index.xml` giống hệt. Chữ ngoài vùng nội dung chỉ được thêm đúng các
  phần tử trang trí / điều hướng của spec: mục hub `~` + "ngoclb.com" (blog / work), `$ whoami` (about), `~/work/<slug>` và
  ngoặc `[ ]` của năm / bộ đếm (work) — tất cả `aria-hidden` trừ mục hub.
