# Research — Spec 007 (arcade nhẹ cho vùng đọc, about, chi tiết project, lối về hub)

Đọc mã ở commit `23fa4d2` (main sau PR #21 của spec 006). Mọi quyết định giữ nguyên tắc: **chỉ thêm thuộc tính / phần tử bọc
không chứa chữ** vào nội dung Markdown; chữ trang trí đi bằng CSS `content: … / ""` (alt rỗng ⇒ không vào cây truy cập).

## R1 — Nhãn ngôn ngữ code: bọc `<div class="code-frame" data-lang>` ở tầng markdown

- **Decision** (bổ sung sau analyze C1): rule bọc thêm `tabindex="0"` cho `<pre>` chưa có (fence không ngôn ngữ, khối thụt
  lề) — markdown-it mặc định không đặt, axe báo `scrollable-region-focusable`.
- **Decision**: Plugin markdown mới `lib/markdown/reading-marks.js` bọc output của rule `fence` và `code_block` thành
  `<div class="code-frame"[ data-lang="<lang>"]>…<pre>…</pre></div>`. `<lang>` = từ đầu của info string fence (trước `/`
  — cú pháp highlight dòng của plugin), chữ thường; bỏ `data-lang` khi rỗng hoặc thuộc tập văn bản thuần
  `text | plaintext | txt | none | plain`. Shortcode Hugo `highlight` (`lib/shortcodes/highlight.js`) gọi cùng hàm bọc
  `codeFrame(html, lang)` export từ plugin. Nhãn vẽ bằng `.code-frame[data-lang]::before { content: attr(data-lang) / ""; }`.
- **Rationale**: `<pre>` là vùng cuộn ngang (có `tabindex="0"` để cuộn bằng phím); pseudo-element của chính `<pre>` sẽ
  cuộn theo code ⇒ nhãn phải nằm ở phần tử bọc ngoài vùng cuộn (FR-005 "đứng yên khi cuộn ngang"). Bọc ở tầng markdown
  áp cho mọi site (blog, mô tả project, trang tĩnh) từ một chỗ; chỉ thêm `div` + thuộc tính, 0 chữ ⇒ feed và nội dung văn
  bản không đổi (FR-024). Alt text rỗng của `content` không cho trình đọc màn hình đọc nhãn (Chrome 77+, Safari 17.4+,
  Firefox 128+); khai báo `content: attr(data-lang)` trước làm fallback cho trình duyệt cũ — chấp nhận được (chỉ đọc
  thêm tên ngôn ngữ).
- **Alternatives**: (a) `preAttributes: { "data-lang": fn }` của `@11ty/eleventy-plugin-syntaxhighlight` 5.0.2 (có hỗ trợ
  hàm) — có thuộc tính nhưng nhãn vẫn nằm trong vùng cuộn; fence không ngôn ngữ không qua plugin. (b) Chuyển cuộn ngang
  từ `<pre>` xuống `<code>` để `pre::before` đứng yên — làm hỏng cuộn bằng bàn phím (focus ở `pre`, vùng cuộn là con).
  (c) Chèn `<span>` nhãn thật — thêm chữ vào nội dung / feed, vi phạm FR-005 / FR-024.

## R2 — Khung code: viền + bóng trên `<pre>`, lề dời sang phần tử bọc

- **Decision**: `.prose .code-frame { position: relative; margin: <lề hiện tại của prose pre>; }`,
  `.code-frame > pre { margin: 0; border: 2px solid var(--arc-ink); border-radius: 10px; box-shadow: 4px 4px 0 var(--c); }`.
  Nền, màu token, cỡ chữ, line-height, padding của `pre` giữ nguyên (khối Prism ở `main.css` không đổi). Nhãn: thẻ nhỏ chữ
  mono nền `--arc-ink` chữ `--arc-card`, đặt góc trên phải, `translateY(-50%)` nằm vắt trên viền (nửa dưới rơi vào padding
  1 rem của `pre`, không che dòng code), `max-width: 60%`, `text-overflow: ellipsis`.
- **Rationale**: Bóng 4 px < bóng card 6 px (FR-004). `box-shadow` không tạo vùng cuộn tràn ⇒ không cuộn ngang ở 320 px.
  Tương phản nhãn: neutral-900 / trắng và neutral-200 / neutral-900 ≫ 4.5:1 ở hai theme.
- **Alternatives**: Nhãn nằm trên viền trái kiểu tab — tranh chỗ với dòng đầu khi code ngắn; nhãn dưới khối — xa ngữ cảnh.

## R3 — Tiền tố `##` / `###`, dấu `>` trích dẫn: pseudo-element có alt rỗng

- **Decision**: `.prose h2::before { content: "## "; content: "## " / ""; font: 700 .85em var(--arc-mono); color: var(--arc-muted); }`
  (h3: `"### "`). `.prose blockquote:not(.embed-social)` đổi `border-left-color: var(--c)`, tăng nhẹ `padding-left`, thêm
  `::before { content: ">" / ""; position: absolute; … }` trong vùng padding. Trích dẫn lồng: mỗi blockquote một dấu (đúng
  FR-006). Chỉ áp trong `.prose` (không TOC, không tiêu đề trang ngoài prose).
- **Rationale**: Pseudo-element không có trong DOM ⇒ TOC (lọc `toc` đọc HTML), neo `#slug`, feed, sao chép đều không có
  tiền tố (FR-009). Font mono subset có `#` và `>` (ASCII). `font-display: optional` ⇒ lần đầu dùng font hệ thống, không
  đổi giữa chừng ⇒ không CLS.
- **Alternatives**: Chèn `<span aria-hidden>` qua markdown-it-anchor — vẫn vào chữ của feed và bản sao chép.

## R4 — Link, bảng, ảnh khối

- **Decision**:
  - Link: `.prose a { text-decoration-color: var(--c); text-decoration-thickness: 1px }`, hover/focus `2px` (tín hiệu
    không chỉ màu); màu chữ link giữ như `main.css` hiện tại. Không `transition`.
  - Bảng: `th, td { border: 1px solid var(--arc-ink) }`, `table { border: 2px solid var(--arc-ink) }`; giữ
    `display:block; overflow-x:auto`.
  - Ảnh khối: core rule trong cùng plugin `reading-marks.js` gắn `class="md-img"` vào `<p>` khi đoạn chỉ chứa 1 ảnh (hoặc 1 link bọc 1 ảnh) và khoảng trắng;
    CSS `.prose :is(p.md-img, figure) img { border: 1px solid var(--arc-ink); border-radius: 6px }`. `figure` của shortcode
    Hugo nhận viền qua selector `figure`. Ảnh inline (badge, emoji) không bị gắn.
- **Rationale**: CSS không phân biệt được ảnh đứng riêng hay nằm giữa chữ (`:only-child` bỏ qua text node) ⇒ cần đánh
  dấu lúc build; chỉ là thuộc tính. Ảnh qua `eleventyImageTransformPlugin` vẫn nằm trong `<p class="md-img">` nên selector
  theo `p` (không theo `img`) bền với `<picture>`.
- **Alternatives**: Viền mọi `img` trong `.prose` — làm xấu badge / ảnh inline (edge case của spec).

## R5 — Trang mẫu: bài nháp

- **Decision**: `content/posts/arcade-reading-sample.md` với `draft: true` (cơ chế có sẵn: `posts.11tydata.js` ẩn bài nháp
  khi `DRAFTS` ≠ `true` — permalink `false`, ra khỏi collections). Xem bằng `DRAFTS=true npm run dev:blog`. Nội dung: code
  nhiều ngôn ngữ (`js`, `bash`, `diff`, tên dài `typescriptreact`), fence không ngôn ngữ, khối thụt 4 dấu cách, `text`,
  shortcode `highlight` (có `linenos`), code trong list / trích dẫn, bảng rộng, trích dẫn lồng, embed tweet, ảnh khối,
  figure, ảnh inline, h2/h3 có code / chữ có dấu, footnote, link. Duyệt ghi vào spec (mục "Duyệt trang mẫu") — SC-010.
- **Rationale**: Không cần route / flag mới; build production không bao giờ xuất trang (FR-028); preview không index
  (`site.indexing` false ⇒ noindex).
- **Alternatives**: Trang riêng `/dev/…` với `permalink` theo env — thêm cơ chế mới cho một nhu cầu đã có lời giải.

## R6 — Lối về hub: dữ liệu ở registry

- **Decision**: `sites.js`: thêm `logoHome: "hub"` cho `about` (mặc định `"site"`). `site.js` xuất
  `hub: { url: HUB.origin + "/", label: "ngoclb.com" }`, `logoHref`, `logoLabel` (`"ngoclb — Blog home"` / `"ngoclb.com home"`),
  `hubInMenu = logoHome !== "hub"`. `header.njk`: logo dùng `site.logoHref` / `site.logoLabel`; khi `site.hubInMenu`, chèn
  `<li>` đầu menu desktop: `<a href=hub class="arc-nav …" title="ngoclb.com — all sites"><span aria-hidden="true">~</span><span class="sr-only">ngoclb.com</span></a>`;
  mobile: `<span aria-hidden="true">~ </span>ngoclb.com` (tên truy cập chứa chữ hiển thị — WCAG 2.5.3).
- **Rationale**: Constitution III (dữ liệu ở `_data/`, không hardcode URL hub trong template). Mục hub không bao giờ có
  `aria-current` vì không thuộc `site.menu`. Desktop: chữ hiển thị là ký hiệu `~`, tên truy cập "ngoclb.com" — WCAG 2.5.3
  (Label in Name) không áp cho nhãn chỉ là ký hiệu (Understanding 2.5.3, mục "symbolic text characters"); `title` nêu rõ
  đích; mobile hiển thị đủ "ngoclb.com" nên tên truy cập chứa chữ hiển thị.
- **Alternatives**: Thêm hub vào `site.menu` — làm lẫn logic "site hiện tại" và thứ tự menu của 3 site.

## R7 — About: biến thể tĩnh của card / chip

- **Decision**: Thêm `.arc-card--static` (bóng 6 px, không `:hover/:active` transform, `cursor: auto`) và `.arc-chip--static`
  (không transform, không bóng hover) vào `arcade-site.css`; khối reduced-motion / forced-colors / print hiện có đã phủ
  `.arc-card` / `.arc-chip`. Ảnh chân dung: `.arc-portrait` (viền 3 px `--arc-ink`, bóng 6 px `--c`, bo 14 px như card —
  thay `rounded-full`; kích thước 128 / 160 px giữ nguyên). Kinh nghiệm: mỗi `<li>` là `arc-card arc-card--static`; link
  dự án `arc-chip`; học vấn: 1 card tĩnh. Liên hệ: email + social + 2 lối sang blog / work là `arc-btn` (flex-wrap). Dòng
  lệnh: `<p class="arc-cmd" aria-hidden="true"><span>$</span> whoami</p>` (class riêng, **không** `arc-prompt`, không
  `arc-typed`) đặt trên `h1`. Khối "Uses" giữ nguyên (ngoài phạm vi spec).
- **Rationale**: Phần tử không bấm được không được "trông như bấm được" (FR-015). `arc-prompt` bị bộ kiểm 006 cấm ở trang
  không phải danh sách và mang hàm ý gõ dần ⇒ dùng class tĩnh riêng.
- **Alternatives**: `arc-widget` (viền mảnh, không bóng) cho kinh nghiệm — quá nhạt so với "card"; giữ ảnh tròn — chấp
  nhận được nhưng lệch ngôn ngữ khối vuông của arcade (đổi được ở trang mẫu nếu tác giả muốn).

## R8 — Cửa sổ project: thanh tiêu đề trong partial, nút đóng trên "ray" dính 0 px

- **Decision**:
  - `project-detail.njk`: `[data-project-detail]` thêm class `arc-window` và phần tử đầu
    `<div class="arc-window__bar"><p class="arc-window__path" aria-hidden="true">~/work/{{ page.fileSlug }}</p><a href="/" class="arc-btn … in-dialog:hidden">← All work</a></div>`.
    `project.njk` bỏ đoạn `<p>← All work</p>` cũ (cùng đích `/`, cùng chữ).
  - Trang riêng: `.arc-window` = viền 3 px + bóng 6 px `--c` + bo 14 px. Trong dialog (`in-dialog:`), khung bỏ viền / bóng
    (dialog là khung); `<dialog>` nhận viền + bóng ở `sm+`, bỏ ở `max-sm` (toàn màn hình); `backdrop` giữ đen 70 %, không
    blur; không animation.
  - Nút đóng: dời từ `absolute` sang phần tử đầu của `<dialog>`: `<div class="sticky top-0 z-20 flex h-0 justify-end">` chứa
    `arc-btn arc-btn--icon` (tên "Close", handler `close()` như cũ). Ray cao 0 nên không chiếm chỗ; nút tràn xuống phủ
    đúng ô phải của thanh tiêu đề (thanh cao cố định = nút 44 px + viền). Thanh tiêu đề `in-dialog:sticky in-dialog:top-0`
    nền `--arc-card` ⇒ trên mobile cả thanh lẫn nút luôn hiện khi dialog cuộn; ở `lg` (dialog `overflow-hidden`, cột phải
    tự cuộn) thanh đứng yên trên cùng. `[data-project-detail]` trong dialog `lg` thành cột flex: thanh + `article`
    `flex-1 min-h-0` (thay `h-full`).
  - **0 dòng JS đổi**: `projectDialog` vẫn chèn `[data-project-detail]` vào `x-ref="body"`, `dialog.scrollTop = 0` vẫn đúng
    vì dialog vẫn là vùng cuộn ở mobile; focus đầu tiên của dialog là nút đóng (như hiện tại vì nút nằm trước body).
  - Slug: `page.fileSlug` (ASCII — 26 project hiện có đều là kebab-case ASCII); rút gọn bằng `text-overflow: ellipsis`.
- **Rationale**: Một partial cho cả trang và dialog (FR-031, constitution III); thanh tiêu đề có sẵn trong HTML ⇒ không
  CLS, không cần JS dựng. Ray `h-0` sticky tránh phải đổi vùng cuộn (đổi vùng cuộn sẽ cần sửa `scrollTop` trong JS — vi
  phạm FR-036).
- **Alternatives**: (a) Nút đóng nằm trong partial — handler Alpine của dialog không gắn với HTML chèn sau một cách chắc
  chắn, và trang riêng phải ẩn nút. (b) `position: fixed` cho nút ở mobile — sai vị trí ở khổ `sm–lg` (dialog không toàn
  màn hình). (c) Đổi body dialog thành vùng cuộn — cần sửa JS.

## R9 — Carousel, meta, highlights

- **Decision**:
  - Nút ‹ ›: `arc-btn arc-btn--icon` (nền `--arc-card` đặc, viền mực) thay `rounded-full bg-black/60` — tương phản viền / icon
    với nền nút cố định, không phụ thuộc ảnh.
  - Bộ đếm: giữ `<p aria-live="polite">` nhưng chuyển `sr-only` (đọc "1/5" như cũ); thêm bản hiển thị `aria-hidden`:
    `[ <span x-text="String(index + 1).padStart(2, '0')">01</span> / 05 ]` chữ mono (tổng đệm 2 chữ số lúc build). Biểu thức
    Alpine trong template, không thêm file / hàm JS.
  - Thumbnail: `rounded-md border-2 border-(--arc-ink) opacity-70`; đang xem: `border-[3px] border-(--c) opacity-100`
    (độ dày + độ đậm, không chỉ màu).
  - "Open full image ↗": `arc-btn` cỡ nhỏ (`min-h-11`).
  - Năm: `<p class="arc-mono"><span aria-hidden="true">[ </span><time>…</time><span aria-hidden="true"> ]</span></p>`.
  - `dl`: class `arc-kv` — `dt` mono 0.75 rem, `uppercase`, màu `--arc-muted` (chữ nguồn không đổi). Trạng thái: `dd`
    bọc `<span class="arc-status" data-status="live|…">` mono + ô vuông 0.5 em màu `--c` vẽ bằng `::before` (không dùng
    glyph ngoài subset; nghĩa vẫn nằm ở chữ "Live").
  - Highlights: thay `icon("check")` bằng `<span aria-hidden="true" class="text-(--c)">▶</span>` (`▶` có trong subset).
  - "Live site" trong chi tiết: `live-link.njk` biến thể `button` thêm `arc-btn--solid` (chỉ `project-detail` dùng
    `variant = "button"`; card dùng `meta`).
- **Rationale**: FR-034 / FR-035; giữ hành vi carousel (scroll-snap, phím, lazy) nguyên vẹn.

## R10 — CSS: nơi đặt và ngân sách

- **Decision**: File mới `src/assets/css/arcade-prose.css` (khung code, nhãn, tiền tố, trích dẫn, link, bảng, ảnh — mọi
  selector bắt đầu bằng `.prose`), import trong `main.css` sau `arcade-site.css`. Thành phần about / cửa sổ / mục hub thêm
  vào `arcade-site.css`. Khối `prefers-reduced-motion`, `forced-colors`, `print` mở rộng cho selector mới.
  Mốc đo: `npx tailwindcss -i src/assets/css/main.css --minify | gzip -9` = **13 307 B** (2026-12-19, commit `23fa4d2`);
  mốc chính thức lấy lại từ `_site/blog/assets/main.css` sau build ở task đầu tiên. Trần = mốc + 4 096 B.
- **Rationale**: Một file CSS chung cho 3 site (như 006) ⇒ một mốc. Ước tính thêm: vùng đọc ~0.9 KB, about ~0.4 KB, cửa
  sổ + carousel ~0.8 KB, mục hub ~0.1 KB ⇒ ~2.2 KB gzip, dư ~1.8 KB.
- **Alternatives**: Đặt luật prose vào `main.css` cạnh khối Prism — trộn trách nhiệm, khó kiểm "không animation trong
  vùng đọc".

## R11 — Bộ kiểm nhóm arcade (cập nhật `lib/verify-arcade.js`)

- **Decision**: Giữ (1)–(8) của 006; đổi `BASE` sang mốc sau 006 (R10); giữ quy tắc (7) "không class `arc-*` trong
  `.prose` / `.toc` / `#comments`" (spec 007 không đặt class `arc-*` trong nội dung — dùng `code-frame`, `md-img`). Thêm:
  - (9) **khung code**: trong `.prose`, mỗi `.code-frame` chứa đúng 1 `<pre>` và không có chữ ngoài `pre`; `data-lang` (nếu
    có) khớp `^[a-z0-9][a-z0-9+#._-]{0,23}$` và không thuộc tập văn bản thuần; không còn `<pre>` trong `.prose` nằm ngoài
    `.code-frame` (trừ khối do HTML thô của shortcode nhúng — danh sách loại trừ rỗng hiện tại).
  - (10) **vùng đọc tĩnh (CSS)**: mọi quy tắc CSS có selector chứa `.prose`, `.code-frame`, `.arc-window`, `.arc-cmd`,
    `.arc-portrait`, `--static` không khai báo `animation` / `transition` khác `none`.
  - (11) **lối về hub**: blog / work — `nav[aria-label="Main"]` và `#mobile-menu` mỗi nơi đúng 1 link `href="https://ngoclb.com/"`,
    là mục đầu, chứa chữ "ngoclb.com"; logo `href` = origin site. About — logo `href="https://ngoclb.com/"`, 0 link hub
    trong menu.
  - (12) **cửa sổ project** (work, trang có `[data-project-detail]`): có `.arc-window__path` `aria-hidden="true"` với chữ
    `~/work/<slug>` khớp URL; có link "← All work" `href="/"`.
  - (13) **about**: tối đa 1 `.arc-cmd`, `aria-hidden="true"`, chữ ASCII; 0 `.arc-typed` / `.arc-prompt` / `arc-grid`.
  Test: `test/verify-arcade.test.js` thêm ca dương / âm cho (9)–(13); `test/reading-marks.test.js` cho plugin markdown;
  `test/site.test.js` cho `logoHref` / `hubInMenu`.
- **Rationale**: FR-027, SC-009 — bắt được các vi phạm mẫu bằng kiểm thuần trên output.
- **Alternatives**: So chữ feed trước / sau trong `verify.mjs` — cần output build cũ; để thành bước thủ công trong
  quickstart (so `textContent` trang + feed giữa `main` và nhánh).

## R13 — TOC và phần quanh thân bài (US7, sửa đổi 2026-12-19)

- **Decision**:
  - **TOC rail** (`partials/sidebar/post-rail.njk`): `section[data-widget="toc"]` thêm `arc-widget`; `h2#w-toc` **dời ra ngoài**
    `nav.toc` (vẫn trong `section`, `aria-labelledby` giữ), class `arc-label mb-2`, nội dung
    `<span aria-hidden="true">&gt; </span>On this page` (`arc-label` hạ chữ thường ⇒ hiển thị `> on this page`).
    `nav.toc` chỉ còn danh sách ⇒ kiểm (7) "không `arc-*` trong `.toc`" giữ nguyên.
  - **TOC mobile** (`partials/toc.njk`): `details` thay `rounded-lg border …` bằng `arc-widget mb-8 lg:hidden`; `summary`
    class `arc-label cursor-pointer min-h-11 flex items-center` + `<span aria-hidden="true">&gt; </span>Table of contents`.
  - **CSS TOC** (sửa tại chỗ khối `.toc` trong `src/assets/css/main.css`, không thêm file): `.toc ol { list-style: none;
    padding-left: 0 }`, `.toc ol ol { padding-left: .75rem }`, `.toc a { display: block; padding: .2rem 0 .2rem .5rem;
    border-left: 3px solid transparent; font-size: .85rem; color: var(--arc-muted) }`, `.toc a[aria-current] {
    border-left-color: var(--c); font-weight: 600; color: inherit }`; bỏ 2 quy tắc `.dark .toc a…` (token đã đổi theo theme).
    `tocSpy` (JS) không đổi — vẫn chỉ bật / tắt `aria-current`.
  - **Ngữ nghĩa danh sách**: Safari / VoiceOver bỏ vai trò list khi `list-style: none` ⇒ `lib/filters/toc.js` thêm
    `role="list"` cho mọi `<ol>` nó sinh ra (chỉ HTML của TOC, không đụng nội dung / feed). Cập nhật `test/toc.test.js`.
  - **Header bài** (`layouts/post.njk`): `<header class="mb-6 border-b-2 border-(--arc-ink) pb-6">`; link category ⇒
    `arc-chip` (bỏ `rounded-full bg-primary-50 …`).
  - **Tag cuối bài**: link ⇒ `arc-chip` (giữ chữ `#tag`). **Series**: `nav` ⇒ `arc-widget mt-10`; `<p class="font-semibold">`
    ⇒ `<p class="arc-label"><span aria-hidden="true">&gt; </span>In this series: …</p>`; mục hiện tại `arc-list-current`
    (class có sẵn của 006). **Older / Newer**: mỗi `a` ⇒ `arc-card arc-card--flat` (bỏ `rounded-lg border … hover:bg-…`).
  - **Vùng sau bài**: bọc `{% include "partials/related.njk" %}` + `{% include "partials/comments.njk" %}` trong
    `<div class="arc-after">`; CSS `.arc-after { margin-top: 3rem; padding: 1rem; border-radius: 14px; background:
    var(--color-neutral-50) }`, `.dark .arc-after { background: var(--color-neutral-900) }`, `sm: padding 1.5rem`,
    `.arc-after > :first-child { margin-top: 0 }`, `.arc-after:not(:has(section)) { display: none }` (không related, không
    bình luận ⇒ không khung rỗng). `comments.njk`: nút "Show comments" ⇒ `arc-btn` (áp cả trang project — cùng partial).
  - **Chế độ**: forced-colors `.arc-after { background: none; border: 1px solid CanvasText }`,
    `.toc a[aria-current] { border-left-color: Highlight }`; print `.arc-after { background: none; padding: 0 }`.
- **Rationale**: Dùng lại `arc-widget`, `arc-label`, `arc-chip`, `arc-card--flat`, `arc-list-current` của 006 (constitution
  III), gần như chỉ đổi class. Dời heading ra ngoài `nav.toc` thay vì nới kiểm (7). Ở dark, nền vùng sau bài (neutral-900)
  trùng nền card — card vẫn tách bằng viền mực + bóng. Ước tính +0.3–0.5 KB gzip.
- **Alternatives**: Tiền tố `##` / `###` cho từng mục TOC — tốn bề ngang rail ~240 px, rối khi tiêu đề dài (bị loại ở
  Clarifications); nền nhạt cho header bài — thêm một "mặt" màu thứ ba cạnh card và khung code (bị loại).

## R14 — Rà soát đồng bộ + nhận xét trang project (US8, 2026-12-19)

Rà bằng ảnh chụp Chrome headless (light, 1280 / 390 px) các trang blog / work / about + grep class kiểu cũ trong
`src/_includes`, `src/sites`.

- **Decision**:
  - **Thanh cửa sổ**: `.arc-window__bar` đệm `.375rem` trên / dưới / phải (trái giữ `.75rem`); `--arc-bar-h` = nút 2.75 rem
    + 2 × .375 rem + viền 2 px. Ray Close dialog: thay `m-px` bằng `m-1.5` (= .375 rem) để thẳng ô nút.
  - **Không sticky ở trang riêng**: bỏ `lg:sticky lg:top-20 lg:self-start` khỏi cột thông tin trong `project-detail.njk`;
    giữ các class `in-dialog:` (dialog vẫn cột phải tự cuộn).
  - **Bỏ bình luận work**: `sites.js` `work.comments = false` ⇒ `site.commentsEnabled` false, `comments.njk` không render;
    xoá dòng include trong `layouts/project.njk`. `scripts/verify.mjs` kiểm thread giscus chỉ chạy khi `site.comments` ⇒ tự
    bỏ. Discussions cũ trên GitHub giữ nguyên.
  - **Link mono dùng chung** `.arc-link` (`arcade-site.css`): `font: 700 .8rem/1.4 var(--arc-mono); color: inherit;
    text-decoration: underline 1px var(--c); text-underline-offset: 3px`; `:hover, :focus-visible` dày 2 px; không
    transition; `min-height` không ép (link trong dòng). Áp cho breadcrumb term / technology / technologies, "All tags →",
    "All work ↗", "Browse by technology", link ghi chú cuối bảng tin work, link "Go to the home page" (404).
  - **Bảng tin work** (`sites/work/index.njk`): nhãn `Technology` ⇒ `arc-label` + `>`; `h2` năm thêm `arc-mono`; `ol`
    timeline `border-l-2 border-(--arc-ink)`; mốc `before:rounded-none` (ô vuông); ghi chú cuối bỏ viền đứt, chữ `arc-muted`,
    link `arc-link`.
  - **"Live site" meta** (`live-link.njk` biến thể `meta`): bỏ pill nền; `arc-mono text-xs uppercase arc-muted`,
    hover / focus `text-(--c) underline`; giữ `max-lg:py-2` cho vùng chạm.
  - **404** (`src/shared/404.njk`): `<p class="arc-cmd" aria-hidden="true"><span>$</span> cd: no such file or directory</p>`
    trên `h1`; mỗi danh sách gợi ý thành `section.arc-widget` + `h2.arc-label` (`> latest posts` / `> popular tags` /
    `> latest work`), bỏ chấm đầu dòng; about 404 dùng `arc-btn` như khối liên hệ about.
  - **Ảnh đại diện bài**: `rounded-lg` ⇒ `rounded-[6px] border border-(--arc-ink)`.
  - **Số dòng code**: lỗi có từ trước — `.ln { display: block }` cộng ký tự xuống dòng giữa các `span` ⇒ dòng trống xen kẽ.
    Sửa bằng CSS `pre[data-linenos] .ln { display: inline }` (giữ `\n` để sao chép đúng; bộ đếm vẫn chạy trên `::before`).
  - **About**: `dt` nhóm kỹ năng và mốc thời gian kinh nghiệm thêm `arc-mono` (giữ màu mờ / cỡ hiện tại).
  - **Bộ kiểm (15)**: work — 0 phần tử `id="comments"`, 0 `giscus` trên mọi trang; 404 của 3 site — ≤ 1 `.arc-cmd`
    `aria-hidden="true"`, chữ ASCII; vẫn cấm `.arc-prompt` / `arc-grid` ở 404 (kiểm (3)(4) có sẵn).
- **Rationale**: Một class link mono thay ~7 kiểu link rời; mọi thay đổi là class / CSS, không JS. Không bỏ breadcrumb vì
  là lối lên cấp duy nhất trên trang term (dòng lệnh `aria-hidden`, không bấm được).
- **Alternatives**: Bỏ breadcrumb — mất điều hướng lên cấp; ghép vào dòng lệnh — dòng lệnh là trang trí `aria-hidden`.
  Sửa số dòng bằng cách nối `span` không `\n` — sao chép code mất xuống dòng ở vài trình duyệt.

## R12 — Ghi chú lên spec 006

- **Decision**: Thêm một dòng dưới FR-004 / SC-002 của `specs/006-arcade-theme-sites/spec.md`: "Sửa đổi có kiểm soát bởi
  spec 007 (FR-001)". Không sửa nội dung khác của 006.
- **Rationale**: FR-001 của 007 yêu cầu truy vết.
