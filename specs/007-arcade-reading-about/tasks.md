---
description: "Task list — Spec 007 arcade nhẹ cho vùng đọc, about, cửa sổ project, lối về hub"
---

# Tasks: Arcade nhẹ cho thân bài viết + trang about (+ cửa sổ project, lối về hub)

**Input**: `specs/007-arcade-reading-about/` — plan.md, spec.md, research.md (R1–R12), data-model.md, contracts/ui-contract.md,
contracts/build-contract.md, quickstart.md

**Tests**: Có — spec FR-027 / SC-009 yêu cầu bộ kiểm tự động; build-contract §3 liệt kê file test. Test viết trước phần cài
đặt trong mỗi story và phải FAIL trước khi cài.

**Organization**: Theo user story. Thứ tự phase: US1 (P1) → US2 (P1) → US3 (P2, cổng duyệt trang mẫu) → US6 (P2) → US5 (P3)
→ US4 (P2, rà chế độ trên toàn bộ phần đã làm — để cuối vì kiểm mọi story) → Polish.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: chạy song song được (khác file, không phụ thuộc task chưa xong)
- Đường dẫn tính từ gốc repo (worktree `../blog-wt-feat-007-arcade-reading-about/`)
- `lib/verify-arcade.js`, `test/verify-arcade.test.js`, `src/assets/css/arcade-site.css` bị nhiều story sửa ⇒ các task đụng
  cùng file KHÔNG đánh [P] với nhau

---

## Phase 1: Setup

**Purpose**: Mốc đo + khung file

- [X] T001 Chạy `npm run build:blog`, đo `gzip -9` của `_site/blog/assets/main.css` (Node: `gzipSync(css, { level: 9 }).length`, giống `scripts/verify.mjs`); ghi số vào bảng "Mốc" cuối file này (dự kiến ≈ 13 307 B, đo trên main `23fa4d2`)
- [X] T002 Tạo `src/assets/css/arcade-prose.css` (chỉ comment đầu file: nguồn spec 007, mọi selector bắt đầu bằng `.prose`, cấm `animation` / `transition`) và thêm `@import "./arcade-prose.css";` ngay sau dòng import `arcade-site.css` trong `src/assets/css/main.css`
- [X] T003 [P] Thêm ghi chú dưới FR-004 và dưới SC-002 trong `specs/006-arcade-theme-sites/spec.md`: "Sửa đổi có kiểm soát bởi spec 007 (`specs/007-arcade-reading-about`, FR-001)." — không sửa gì khác (research R12)

---

## Phase 2: Foundational

**Purpose**: Mốc ngân sách của bộ kiểm + trang mẫu (sân kiểm cho US1, cổng duyệt của US3)

**⚠️ CRITICAL**: US1 cần T005; mọi story cần T004 để `npm run build` không báo sai ngân sách

- [X] T004 Trong `lib/verify-arcade.js` đổi `BASE` thành `{ blog: <T001>, work: <T001>, about: <T001> }` và comment "gzip -9 của assets/main.css sau spec 006 (main 23fa4d2, đo <ngày>) — spec 007 FR-026: trần = BASE + 4096"; giữ `CSS_DELTA_MAX = 4096`. Cập nhật test (6) trong `test/verify-arcade.test.js` nếu có so số cứng; `npm test` xanh
- [X] T005 [P] Tạo bài nháp trang mẫu `content/posts/arcade-reading-sample.md` (front matter: `title: "Arcade reading sample"`, `date: 2026-12-19`, `draft: true`, `tags: [sample]`, categories hợp lệ theo `lib/validate-front-matter.js`; `toc: true`). Nội dung đủ mọi thành phần (research R5): đoạn văn có link; h2, h3 (một h3 có `code` và một có chữ tiếng Việt có dấu); fence `js`, `bash`, `diff`, `typescriptreact` (tên dài), `js/1-2` (highlight dòng), fence không ngôn ngữ, fence `text`, khối thụt 4 dấu cách, khối code rất dài một dòng (cuộn ngang), khối một dòng ngắn; shortcode `{{< highlight go "linenos=table" >}}`; code trong list và trong blockquote; blockquote nhiều đoạn + blockquote lồng; `{{< twitter_simple … >}}` (embed); bảng rộng 8 cột; ảnh khối (ảnh có sẵn trong `content/images/`), ảnh bọc link, `{{< figure … >}}`, ảnh inline giữa câu; footnote. Kiểm `DRAFTS=true npm run dev:blog` hiện bài, `npm run build:blog` (không DRAFTS) không xuất bài

**Checkpoint**: `npm test` + `npm run build` xanh; trang mẫu xem được ở dev (trạng thái "trước")

---

## Phase 3: User Story 1 — Đọc bài kỹ thuật thấy cùng "thương hiệu" mà vẫn dễ đọc (P1) 🎯 MVP

**Goal**: Khung code + nhãn ngôn ngữ, tiền tố `##`, trích dẫn `>`, link / bảng / ảnh khối có viền trong mọi `.prose`; 0 chữ thêm vào nội dung / feed; typography, TOC, tiến độ đọc, giscus không đổi.

**Independent Test**: Trang mẫu + 3 bài thật, light / dark, 360 / 1280 px — đúng ui-contract §1; `textContent` của `.prose` và `index.xml` giống `main` (quickstart §4).

### Tests for User Story 1

- [X] T006 [P] [US1] Viết `test/reading-marks.test.js` (dùng `createMarkdown()` của `lib/markdown/index.js` + plugin Prism như `eleventy.config.js`, hoặc md tối thiểu + plugin): fence `js` ⇒ `<div class="code-frame" data-lang="js"><pre…` và output `pre` giữ nguyên; fence `JS/1-3` ⇒ `data-lang="js"`; fence trống, `text`, `plaintext`, `txt`, `plain`, `none` ⇒ có `code-frame` nhưng KHÔNG `data-lang`; lang không khớp `^[a-z0-9][a-z0-9+#._-]{0,23}$` (dài 25 ký tự, có `<`) ⇒ không `data-lang`; khối thụt 4 dấu cách ⇒ bọc, không `data-lang`; fence không ngôn ngữ và khối thụt lề ⇒ `<pre tabindex="0">` (fence có ngôn ngữ giữ nguyên `tabindex="0"` của plugin, không nhân đôi); đoạn chỉ có ảnh / link bọc ảnh ⇒ `<p class="md-img">`; ảnh giữa chữ ⇒ không class; bất biến: `textContent` (bỏ thẻ) của HTML trước / sau plugin trên fixture nhiều khối giống hệt. Test phải FAIL
- [X] T007 [P] [US1] Thêm vào `test/hugo-shortcodes.test.js`: `highlight` (`go`, có và không `linenos`) trả HTML bắt đầu bằng `<div class="code-frame" data-lang="go">` và chứa đúng 1 `<pre`; `highlight` không tham số (mặc định `text`) ⇒ `code-frame` không `data-lang`. Test phải FAIL
- [X] T008 [US1] Thêm kiểm (9) và (10) vào `test/verify-arcade.test.js` (build-contract §2): (9) trang có `<div class="prose"><pre>` ngoài `.code-frame` ⇒ lỗi; `.code-frame` có chữ ngoài `pre` hoặc 2 `pre` ⇒ lỗi; `data-lang="text"` hoặc `data-lang="Bad Lang"` ⇒ lỗi; khung hợp lệ ⇒ không lỗi. (10) CSS có `.prose a{transition:color .2s}` hoặc `.code-frame>pre{animation:x 1s}` ⇒ lỗi; `transition:none` ⇒ không lỗi. (9-feed) input mới `feed` (chuỗi `index.xml`): sau khi giải `<![CDATA[…]]>` / entity, `.code-frame` có chữ ngoài `pre` ⇒ lỗi; feed hợp lệ hoặc `feed` vắng ⇒ không lỗi. Test phải FAIL

### Implementation for User Story 1

- [X] T009 [US1] Tạo `lib/markdown/reading-marks.js` (research R1, R4; data-model §3–§4): export `PLAIN_LANGS = ["text","plaintext","txt","plain","none"]`, `langOf(info)` (từ đầu info string, cắt trước `/`, trim, `toLowerCase()`; trả `""` nếu không khớp `^[a-z0-9][a-z0-9+#._-]{0,23}$` hoặc ∈ `PLAIN_LANGS`), `codeFrame(html, lang)` ⇒ `<div class="code-frame"${lang ? ` data-lang="${lang}"` : ""}>${html}</div>`; default export plugin: bọc `md.renderer.rules.fence` và `code_block` (gọi rule gốc, giữ nguyên output; nếu `<pre` mở đầu chưa có `tabindex` thì thêm `tabindex="0"` — để khối không ngôn ngữ / thụt lề cuộn được bằng bàn phím, spec FR-004), core rule gắn `class="md-img"` lên `paragraph_open` khi `inline.children` (bỏ `softbreak` và text chỉ khoảng trắng) là đúng `[image]` hoặc `[link_open, image, link_close]`
- [X] T010 [US1] Trong `lib/markdown/index.js` import và `md.use(readingMarks)` ngay sau `md.use(rewrite)`; xác nhận plugin syntaxhighlight (thêm qua `amendLibrary` trong `eleventy.config.js`) vẫn sinh `pre` bên trong khung (build trang mẫu, xem HTML). T006 xanh
- [X] T011 [US1] Trong `lib/shortcodes/highlight.js` bọc cả hai nhánh trả về (có / không `linenos`) bằng `codeFrame(html, langOf(lang))` import từ `lib/markdown/reading-marks.js`. T007 xanh
- [X] T012 [US1] Viết khung code trong `src/assets/css/arcade-prose.css` (ui-contract §1, research R2): `.prose .code-frame { position: relative; margin-top/bottom = lề hiện tại của .prose pre (đọc từ typography, giữ nguyên khoảng cách) }`, `.prose .code-frame > pre { margin: 0; border: 2px solid var(--arc-ink); border-radius: 10px; box-shadow: 4px 4px 0 var(--c); }` (không đổi nền / màu / cỡ chữ / line-height / padding của khối Prism trong `main.css` — xoá `border` / `border-radius` cũ của `.prose pre` nếu xung đột, chỉ áp trong `.code-frame`); nhãn `.prose .code-frame[data-lang]::before { content: attr(data-lang); content: attr(data-lang) / ""; position: absolute; top: 0; right: .75rem; transform: translateY(-50%); max-width: 60%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: .1rem .45rem; font: 700 .7rem/1.3 var(--arc-mono); color: var(--arc-card); background: var(--arc-ink); border-radius: 4px; z-index: 1; }`. Kiểm trang mẫu: nhãn không che dòng đầu, không cuộn theo code, tên `typescriptreact` rút gọn
- [X] T013 [US1] Thêm vào `src/assets/css/arcade-prose.css` (ui-contract §1, research R3–R4): `.prose h2::before { content: "## "; content: "## " / ""; font: 700 .85em var(--arc-mono); color: var(--arc-muted); }`, h3 `"### "`; `.prose blockquote:not(.embed-social) { position: relative; border-left-color: var(--c); padding-left: 1.5em }` + `::before { content: ">"; content: ">" / ""; position: absolute; left: .45em; top: 0; font: 700 1em var(--arc-mono); color: var(--c); }` (bỏ dấu nháy mở / đóng của typography nếu chồng với `>`, giữ cỡ chữ / italic hiện tại); `.prose a { text-decoration-color: var(--c); text-decoration-thickness: 1px; }` + `:hover, :focus-visible` `2px` (không `transition`); `.prose table { border: 2px solid var(--arc-ink); }`, `.prose :is(th, td) { border: 1px solid var(--arc-ink); }` (giữ `display:block; overflow-x:auto` của `main.css`); `.prose :is(p.md-img, figure) img { border: 1px solid var(--arc-ink); border-radius: 6px; }`. Không đụng `.toc`, `#comments`, reading progress
- [X] T014 [US1] Thêm khối chế độ cho vùng nội dung vào `src/assets/css/arcade-prose.css` (ui-contract §5): `@media (forced-colors: active)` — `.prose .code-frame > pre { box-shadow: none; border-color: CanvasText }`, nhãn `color: Canvas; background: CanvasText` hoặc `forced-color-adjust: none` + viền; `@media print` — bỏ `box-shadow`, ẩn `h2::before`, `h3::before`, `blockquote::before`, `.code-frame[data-lang]::before` (`content: none`), viền code / bảng / trích dẫn còn 1 px
- [X] T015 [US1] Cài kiểm (9) và (10) trong `lib/verify-arcade.js` (build-contract §2): (9) với mỗi vùng `.prose` của trang: mọi `<pre` phải nằm trong `.code-frame`; mỗi `.code-frame` chứa đúng 1 `pre`, chữ ngoài `pre` chỉ là khoảng trắng; `data-lang` khớp mẫu và ∉ `PLAIN_LANGS` (import từ `lib/markdown/reading-marks.js`); (10) tách quy tắc CSS minify theo `}`: quy tắc có selector chứa `.prose`, `.code-frame`, `.arc-window`, `.arc-cmd`, `.arc-portrait` hoặc `--static` mà khai `animation` / `transition` khác `none` ⇒ lỗi. Áp (9) cả cho `feed` (tham số mới tuỳ chọn của `verifyArcade`; giải CDATA / entity rồi kiểm như vùng `.prose`) và trong `scripts/verify.mjs` truyền nội dung `index.xml` khi `site.feed` (cạnh mục 4b). Thêm `info.codeFrames`, `info.labeled`. T008 xanh
- [ ] T016 [US1] Chạy `npm test` + `npm run build`; kiểm trang mẫu (`DRAFTS=true npm run dev:blog`) và 3 bài thật có code + bảng ở light / dark × 360 / 1280 px theo quickstart §2; so typography đoạn thường, TOC, thanh tiến độ đọc, khung giscus với `main` (không khác); grep `content/posts` các bài có `customCSS` hoặc `<style>` hoisted và mở từng bài kiểm khối code / bảng — **Kiểm tự động 2026-12-20**: trang mẫu + 3 bài (markdown-syntax-guide, tracking-redirects-with-curl, console-delight) light / dark × 360 / 1280 chụp + axe + 0 tràn. **Còn**: so typography / TOC / giscus với `main`, đánh giá mắt.

**Checkpoint**: US1 chạy độc lập — vùng nội dung mới trên blog, mô tả project work, trang tĩnh, intro about

---

## Phase 4: User Story 2 — Trang about mang chất "hồ sơ terminal" (P1)

**Goal**: Chân dung viền + bóng, chip kỹ năng tĩnh, card kinh nghiệm tĩnh, nút liên hệ / social / dự án, `$ whoami` tĩnh; nội dung, URL, JSON-LD, CV không đổi.

**Independent Test**: `npm run dev:about` — quickstart §3 dòng US2; JSON-LD ProfilePage / Person giống `main`.

### Tests for User Story 2

- [X] T017 [US2] Thêm kiểm (13) vào `test/verify-arcade.test.js`: about có 2 `.arc-cmd` ⇒ lỗi; `.arc-cmd` thiếu `aria-hidden="true"` ⇒ lỗi; chữ `.arc-cmd` không ASCII ⇒ lỗi; about có `.arc-typed` hoặc `.arc-prompt` ⇒ lỗi; 1 `.arc-cmd aria-hidden` `$ whoami` ⇒ không lỗi. Test phải FAIL

### Implementation for User Story 2

- [X] T018 [US2] Thêm vào `src/assets/css/arcade-site.css` (ui-contract §3, research R7): `.arc-card--static` (giữ viền / bóng / nền của `.arc-card`; `:hover, :active, :has(:focus-visible)` không `transform`, bóng giữ `6px 6px 0 var(--c)`; `cursor: auto`; `transition: none`), `.arc-chip--static` (như `.arc-chip`, `:hover, :active` không transform / không bóng thêm, `cursor: default`, `transition: none`), `.arc-portrait` (`border: 3px solid var(--arc-ink); border-radius: 14px; box-shadow: 6px 6px 0 var(--c); object-fit: cover`), `.arc-cmd` (`font: 700 .85rem/1.3 var(--arc-mono); color: var(--arc-muted)`; `.arc-cmd span { color: var(--c) }`); mở rộng khối `forced-colors` (bỏ bóng `.arc-portrait`, viền `CanvasText`) và `print` (bỏ bóng, ẩn `.arc-cmd`)
- [X] T019 [US2] Sửa `src/_includes/layouts/profile.njk` theo data-model §6: thêm `<p class="arc-cmd" aria-hidden="true"><span>$</span> whoami</p>` ngay trước `h1#about-title` (trong cột chữ); ảnh chân dung thay `rounded-full` bằng `arc-portrait` (giữ `width/height=160`, `alt`, class kích thước `h-32 w-32 sm:h-40 sm:w-40`); `li` kỹ năng ⇒ `arc-chip arc-chip--static`; `ol` kinh nghiệm bỏ `border-l … pl-5`, mỗi `li` ⇒ `arc-card arc-card--static` (giữ thứ tự / chữ); link dự án ⇒ `arc-chip` (giữ `<span aria-hidden="true"> ↗</span><span class="sr-only"> (opens work.ngoclb.com)</span>`); khối học vấn ⇒ bọc trong 1 `div.arc-card.arc-card--static`; khối contact: email, từng social (giữ `rel="me noopener"`), "Read the blog", "See my work" ⇒ `arc-btn` trong `ul`/`p` `flex flex-wrap gap-3`; CV giữ nguyên; khối "Uses" không đổi
- [X] T020 [US2] Cài kiểm (13) trong `lib/verify-arcade.js` (site `about`): ≤ 1 `.arc-cmd`, có `aria-hidden="true"`, chữ khớp `^[\x20-\x7e]*$`; 0 `.arc-typed`, 0 `.arc-prompt`. Cập nhật `test/profile.test.js` nếu nó so class / HTML about (JSON-LD phải giữ nguyên). T017 xanh
- [ ] T021 [US2] Chạy `npm test` + `npm run build:about && npm run verify:about`; kiểm about ở light / dark × 320 / 360 / 1280 px, chỉ bàn phím (focus rõ mọi link), hover chip / card không nhúc nhích; so `<script type="application/ld+json">`, `<title>`, meta, link CV với `main` (giống hệt) — **Kiểm tự động 2026-12-20**: about 320 / 360 / 1280 light / dark: 0 tràn, axe 0 lỗi, Tab: skip → logo (→ ngoclb.com) → menu → theme, focus `outline: solid`. **Còn**: hover chip / card tĩnh (xem mắt), so JSON-LD / CV với `main`.

**Checkpoint**: US2 chạy độc lập

---

## Phase 5: User Story 3 — Duyệt trang mẫu trước khi chốt (P2)

**Goal**: Tác giả duyệt kiểu vùng nội dung trên trang mẫu trước khi tiếp tục / merge (FR-028, SC-010).

**Independent Test**: Trang mẫu (T005) có đủ thành phần; quyết định duyệt ghi trong spec.

- [X] T022 [US3] Dừng, báo tác giả mở trang mẫu (`DRAFTS=true npm run dev:blog`, URL bài "Arcade reading sample") ở light / dark × 360 / 1280 px kèm checklist quickstart §2; chờ phản hồi — KHÔNG tự đánh dấu duyệt
- [X] T023 [US3] Áp các chỉnh sửa tác giả yêu cầu (trong `src/assets/css/arcade-prose.css` / `lib/markdown/reading-marks.js`), lặp T022 tới khi duyệt; ghi mục "## Duyệt trang mẫu" cuối `specs/007-arcade-reading-about/spec.md`: ngày, người duyệt, các chỉnh sửa đã áp

**Checkpoint**: Kiểu vùng nội dung đã chốt

---

## Phase 6: User Story 6 — Chi tiết project là một "cửa sổ terminal" (P2)

**Goal**: Một khung cửa sổ cho trang riêng + dialog, thanh `~/work/<slug>`, Close trên ray sticky, carousel / meta / highlights theo arcade; 0 dòng JS đổi; hành vi dialog / carousel giữ nguyên.

**Independent Test**: quickstart §3 dòng US6 (project nhiều ảnh / 1 ảnh / không ảnh; dialog + trang riêng; Esc / Back / bấm nền / focus).

### Tests for User Story 6

- [X] T024 [US6] Thêm kiểm (12) vào `test/verify-arcade.test.js`: trang work `/foo/` có `[data-project-detail]` nhưng thiếu `.arc-window__path`, hoặc path không `aria-hidden`, hoặc chữ ≠ `~/work/foo`, hoặc thiếu link "← All work" `href="/"` ⇒ lỗi; đủ ⇒ không lỗi; trang không có `[data-project-detail]` ⇒ bỏ qua. Test phải FAIL

### Implementation for User Story 6

- [X] T025 [US6] Thêm vào `src/assets/css/arcade-site.css` (ui-contract §4, research R8–R9): biến `--arc-bar-h: calc(2.75rem + 2px)`; `.arc-window` (viền 3 px `--arc-ink`, bo 14 px, bóng `6px 6px 0 var(--c)`, nền `--arc-card`, `overflow: clip` để bo góc ảnh); `.arc-window__bar` (`display:flex; align-items:center; justify-content:space-between; gap:.5rem; min-height: var(--arc-bar-h); padding: 0 0 0 .75rem; border-bottom: 2px solid var(--arc-ink); background: var(--arc-card)`); `.arc-window__path` (mono `--arc-muted` .8rem, `min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap`); trong dialog (`dialog .arc-window`): bỏ viền / bóng / bo, thanh `position: sticky; top: 0; z-index: 10; padding-right: var(--arc-bar-h)` (chừa ô cho Close); `.arc-kv dt` (mono .75rem uppercase `--arc-muted`); `.arc-status::before` (ô vuông .5em nền `--c`, `display:inline-block; margin-right:.35em`); mở rộng `forced-colors` (bỏ bóng `.arc-window`, `dialog`), `print` (ẩn `.arc-window__bar`, bỏ bóng)
- [X] T026 [US6] Sửa `src/_includes/partials/project-detail.njk`: thêm `arc-window` vào class của `[data-project-detail]`; phần tử con đầu: `<div class="arc-window__bar"><p class="arc-window__path" aria-hidden="true">~/work/{{ page.fileSlug }}</p><a href="/" class="arc-btn min-h-11 in-dialog:hidden">← All work</a></div>`; trong dialog `lg` biến `[data-project-detail]` thành cột flex (`in-dialog:lg:flex in-dialog:lg:flex-col`) và `article` dùng `in-dialog:lg:min-h-0 in-dialog:lg:flex-1` thay `in-dialog:lg:h-full`; năm ⇒ `<p class="arc-mono mt-1 text-sm text-(--arc-muted)"><span aria-hidden="true">[ </span><time datetime="…">{{ yearText }}</time><span aria-hidden="true"> ]</span></p>`; `dl` thêm class `arc-kv`; `dd` trạng thái ⇒ `<span class="arc-status" data-status="{{ status }}">{{ statusLabel }}</span>`; highlights thay `icon("check", …)` bằng `<span aria-hidden="true" class="mt-0.5 shrink-0 text-(--c)">▶</span>`
- [X] T027 [US6] Sửa `src/_includes/layouts/project.njk`: bỏ `<p class="text-sm"><a href="/" class="underline">← All work</a></p>` và `mt-2` bọc ngoài (link đã nằm trong thanh cửa sổ)
- [X] T028 [US6] Sửa `<dialog>` trong `src/sites/work/index.njk`: class `rounded-xl` ⇒ `rounded-[14px] border-[3px] border-(--arc-ink) shadow-[6px_6px_0_var(--c)] bg-(--arc-card)`, `max-sm:` bỏ viền / bóng / bo (`max-sm:border-0 max-sm:shadow-none max-sm:rounded-none`); giữ `backdrop:bg-black/70`, không thêm animation; nút Close: thay `<button … class="absolute right-2 top-2 …rounded-full bg-black/50…">` bằng `<div class="sticky top-0 z-20 flex h-0 justify-end"><button type="button" x-on:click="close()" aria-label="Close" class="arc-btn arc-btn--icon m-px">{{ icon("close") }}</button></div>` đặt làm phần tử con đầu của `<dialog>` (trước `x-ref="body"`); KHÔNG sửa `src/assets/js/main.js`
- [X] T029 [US6] Sửa `src/_includes/partials/carousel.njk`: 2 nút ‹ › ⇒ `arc-btn arc-btn--icon absolute top-1/2 -translate-y-1/2 left-2|right-2 disabled:opacity-30` (giữ `x-on:click`, `x-bind:disabled`, `aria-label`); bộ đếm: `<p aria-live="polite" class="sr-only"><span x-text="index + 1">1</span>/{{ gallery.length }}</p>` + `<p aria-hidden="true" class="arc-mono py-2 text-center text-sm tabular-nums">[ <span x-text="String(index + 1).padStart(2, '0')">01</span> / {{ ("0" + gallery.length) if gallery.length < 10 else gallery.length }} ]</p>`; thumbnail ⇒ `rounded-md border-2 border-(--arc-ink) opacity-70 hover:opacity-100 aria-[current=true]:border-[3px] aria-[current=true]:border-(--c) aria-[current=true]:opacity-100`; "Open full image ↗" ⇒ `arc-btn min-h-11 absolute bottom-2 right-2 text-sm`
- [X] T030 [US6] Sửa `src/_includes/partials/live-link.njk`: biến thể `button` thêm `arc-btn--solid` (chỉ `project-detail.njk` dùng `variant = "button"` — xác nhận bằng grep)
- [X] T031 [US6] Cài kiểm (12) trong `lib/verify-arcade.js` (site `work`): trang có `data-project-detail` ⇒ slug = đoạn path cuối của URL; cần `.arc-window__path` `aria-hidden="true"` chữ đúng `~/work/<slug>` và 1 link `href="/"` chữ "← All work"; `info.projectWindows`. T024 xanh
- [ ] T032 [US6] Chạy `npm test` + `npm run build:work && npm run verify:work`; `npm run dev:work`: `/portfolio/` và trang chủ mở project nhiều ảnh (có ảnh dọc — cờ `tall`), 1 ảnh, không ảnh ở 360 / 768 / 1280 px, light / dark: Close nằm đúng ô phải của thanh (không đè ảnh) ở cả 3 khổ; mobile cuộn: thanh + Close luôn hiện; Esc, Back, bấm nền, focus vào Close khi mở và trả về card khi đóng, đổi URL như `main`; carousel ← → / nút / thumbnail; mở trực tiếp `/<slug>/`: khung + "← All work". Nếu ray sticky lệch ở `sm–lg` và không sửa được bằng CSS ⇒ DỪNG, hỏi tác giả về phương án dự phòng (plan §Rủi ro, cần đổi 1 dòng JS) — **Kiểm tự động 2026-12-20**: dialog 360 / 768 / 1280: mở đổi URL, focus vào Close, Close cách viền thanh 6 / 6 / 8 px, cuộn mobile Close vẫn trong khung, Esc / Back / bấm nền đóng, URL khôi phục, focus trả về card, 0 bình luận, axe 0 lỗi; trang riêng: nút cách viền 7 / 12 / 9 px, cột không sticky, path `~/work/bidcarros`. **Còn**: phím ← → carousel, project 1 ảnh / không ảnh.

**Checkpoint**: US6 chạy độc lập

---

## Phase 7: User Story 5 — Từ blog / work / about quay về hub (P3)

**Goal**: Mục `~` đầu menu ở blog / work; logo about về hub; dữ liệu từ registry.

**Independent Test**: quickstart §3 dòng US5.

### Tests for User Story 5

- [X] T033 [P] [US5] Thêm vào `test/site.test.js` (data-model §1–§2): với `SITE=blog` và `work`: `logoHref = <origin>/`, `logoLabel = "ngoclb — <Name> home"`, `hubInMenu = true`, `hub.url = "https://ngoclb.com/"`, `hub.label = "ngoclb.com"`; với `SITE=about`: `logoHref = "https://ngoclb.com/"`, `logoLabel = "ngoclb.com home"`, `hubInMenu = false`; `site.menu` không đổi (3 mục). Test phải FAIL
- [X] T034 [US5] Thêm kiểm (11) vào `test/verify-arcade.test.js`: blog thiếu link hub ở `#mobile-menu`, hoặc link hub không phải `li` đầu của `nav[aria-label="Main"]`, hoặc có 2 link hub, hoặc logo `href` ≠ origin ⇒ lỗi; about có link hub trong menu hoặc logo ≠ `https://ngoclb.com/` ⇒ lỗi; header đúng ⇒ không lỗi. Test phải FAIL

### Implementation for User Story 5

- [X] T035 [US5] Trong `src/_data/sites.js` thêm `logoHome: "hub"` cho `about` (comment: spec 007 FR-030 — site một trang, logo về hub); trong `src/_data/site.js` import `HUB` và xuất `hub: { url: \`${HUB.origin}/\`, label: "ngoclb.com" }`, `logoHref`, `logoLabel`, `hubInMenu` theo data-model §2 (`logoHome` mặc định `"site"`). T033 xanh
- [X] T036 [US5] Sửa `src/_includes/partials/header.njk`: logo `href="{{ site.logoHref }}"`, `aria-label="{{ site.logoLabel }}"`; khi `site.hubInMenu`: `<li>` đầu trong `nav[aria-label="Main"] ul`: `<a href="{{ site.hub.url }}" class="arc-nav rounded-md px-3 py-2 text-neutral-700 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-800" title="ngoclb.com — all sites"><span aria-hidden="true">~</span><span class="sr-only">{{ site.hub.label }}</span></a>`; `<li>` đầu trong `#mobile-menu ul`: `<a href="{{ site.hub.url }}" class="arc-nav flex min-h-11 items-center rounded-md px-3 py-3 hover:bg-neutral-100 dark:hover:bg-neutral-800"><span aria-hidden="true">~&nbsp;</span>{{ site.hub.label }}</a>`; không `aria-current`, không `▶`. Lưu ý: `.arc-nav` có `text-transform: uppercase` — thêm `normal-case` cho mục hub để hiện `ngoclb.com` chữ thường
- [X] T037 [US5] Cài kiểm (11) trong `lib/verify-arcade.js` (dùng `HUB.origin` từ `src/_data/sites.js`): blog / work — trong `nav[aria-label="Main"]` và `#mobile-menu` mỗi nơi đúng 1 `<a href="https://ngoclb.com/">`, nằm trong `li` đầu, chứa chữ "ngoclb.com"; logo (link đầu trong `<header>`) `href` = origin site + "/". about — logo `href="https://ngoclb.com/"`, 0 link hub trong 2 menu. T034 xanh
- [ ] T038 [US5] Chạy `npm test` + `npm run build`; kiểm header blog / work ở 320 / 640 / 1280 px (không tràn, menu mobile có `~ ngoclb.com`), về hub đúng; about: logo về hub, menu Blog / Work / About như cũ; VoiceOver / NVDA đọc mục hub là "ngoclb.com"; nếu có Voice Control (macOS) thử "Click ngoclb.com" trên mục `~` — **Kiểm tự động 2026-12-20**: header blog / work: Tab skip → logo (site) → mục hub `~` (href `https://ngoclb.com/`; `~` aria-hidden + sr-only "ngoclb.com") → Blog / Work / About; about: logo → `https://ngoclb.com/`, không `~`; 0 tràn ở 320 / 640 / 1280. **Còn**: VoiceOver / NVDA đọc mục hub, Voice Control.

**Checkpoint**: US5 chạy độc lập

---

## Phase 8: User Story 4 — Ai cũng đọc được: chế độ, màn hình nhỏ (P2)

**Goal**: Rà reduced-motion, forced colors, print, 320 px, CLS, a11y trên mọi phần của US1, US2, US5, US6.

**Independent Test**: quickstart §3 dòng US4.

- [X] T039 [US4] Rà `src/assets/css/arcade-site.css` và `src/assets/css/arcade-prose.css`: mọi selector mới có trong khối `prefers-reduced-motion` (không transform / transition), `forced-colors` (0 bóng, viền / chữ / focus màu hệ thống), `print` (0 bóng, ẩn dấu trang trí) theo ui-contract §5; bổ sung chỗ thiếu
- [X] T040 [US4] DevTools trên trang mẫu, 1 bài thật, about, 1 project (dialog mở + trang riêng), header blog / work: emulate `prefers-reduced-motion: reduce`, `forced-colors: active`, print preview, viewport 320 px — đúng SC-007, SC-008; sửa lỗi phát hiện — **Kiểm tự động 2026-12-20**: reduced-motion (0 animation chạy, hover không transform, 0 transition) · forced-colors (0 bóng ở code / window / portrait / card / btn / chip, vùng sau bài không nền) · print light + dark (0 bóng, `##` / `>` / nhãn code / `.arc-cmd` / thanh cửa sổ ẩn, vùng sau bài không nền) · 320 / 360 / 640 / 1280 px × light / dark × 16 trang: 0 cuộn ngang. Đạt.
- [X] T041 [US4] Lighthouse mobile (cache trống) trang mẫu + about + 1 project: CLS ≤ 0.1, perf / a11y không thấp hơn `main`; axe (hoặc Lighthouse a11y) trên trang mẫu, 1 bài có code, 1 project (dialog mở), about: 0 critical / serious; đo tương phản nhãn code, tiền tố, chữ chip / nút about, path cửa sổ ở 2 theme ≥ 4.5:1 (SC-003, SC-004); ghi số đo vào bảng "Mốc" cuối file này — **Kiểm tự động 2026-12-20**: Lighthouse mobile — trang mẫu perf 91 / a11y 97 / CLS 0; blog `/` 98 / 100 / 0.011; bài curl 100 / 100 / 0; about 100 / 100 / 0; project 100 / 100 / 0; work `/` 98 / 100 / 0. axe (16 trang × 2 theme × 2 khổ + dialog mở 3 khổ): 0 critical / serious do spec 007; còn 2 lỗi có từ trước (xem bảng "Mốc"). Không có số Lighthouse của main / 006 để so — ghi làm mốc từ nay.

**Checkpoint**: Mọi story đạt ràng buộc truy cập / hiệu năng

---

## Phase 9: Polish & Cross-Cutting

- [X] T042 So output `main` ↔ nhánh theo quickstart §4 (build `../blog` ở main + build nhánh): danh sách HTML, `sitemap.xml`, `_redirects`, `<title>`, meta description, canonical, JSON-LD mỗi trang giống hệt; `textContent` mọi `.prose` và `index.xml` giống hệt; chữ khác ngoài `.prose` chỉ thuộc danh sách FR-024 (mục hub, `$ whoami`, `~/work/<slug>`, ngoặc `[ ]`); hub `_site/hub` chỉ khác `?v=` (SC-006, FR-025). Viết script so tạm trong scratchpad, không commit
- [X] T043 `npm test` + `npm run build` xanh lần cuối; ghi `delta` CSS gzip của verify vào bảng "Mốc" (≤ 4096, SC-005); xác nhận `git diff main -- src/assets/js` rỗng (0 JS mới) và không có file font mới
- [X] T044 [P] Cập nhật trạng thái tài liệu: đánh dấu task xong trong file này; `specs/007-arcade-reading-about/checklists/requirements.md` ghi kết quả triển khai nếu có lệch spec

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (P1)**: không phụ thuộc
- **Foundational (P2)**: sau T001 (T004 cần số đo); T005 độc lập với T004
- **US1**: sau Phase 2 (cần T005 làm sân kiểm, T002 file CSS)
- **US2, US6, US5**: chỉ cần Phase 2 — độc lập với US1 và với nhau
- **US3**: sau US1 (duyệt kiểu vùng nội dung)
- **US4**: sau US1, US2, US5, US6 (rà toàn bộ)
- **Polish**: sau mọi story

### Within Each User Story

- Test (FAIL) → CSS / dữ liệu → template → kiểm trong `lib/verify-arcade.js` (test xanh) → kiểm thủ công

### File dùng chung (tuần tự, không [P])

- `lib/verify-arcade.js`: T004 → T015 → T020 → T031 → T037
- `test/verify-arcade.test.js`: T004 → T008 → T017 → T024 → T034
- `src/assets/css/arcade-site.css`: T018 → T025 → T039
- `src/assets/css/arcade-prose.css`: T002 → T012 → T013 → T014 → T023 → T039

### Parallel Opportunities

- T003 ∥ T001–T002; T005 ∥ T004
- US1: T006 ∥ T007 (khác file test); T008 sau T004
- US2, US6, US5 có thể giao cho 3 người sau Phase 2 nếu sửa `arcade-site.css`, `lib/verify-arcade.js`, `test/verify-arcade.test.js` theo thứ tự trên (hoặc gộp các phần đó cuối)
- US5: T033 ∥ T034; T035 ∥ T036 không được (T036 dùng trường của T035)

## Parallel Example: User Story 1

```text
Task: "T006 [US1] Viết test/reading-marks.test.js"
Task: "T007 [US1] Thêm test highlight vào test/hugo-shortcodes.test.js"
```

## Parallel Example: sau Phase 2

```text
Dev A: Phase 3 (US1) → Phase 5 (US3 duyệt)
Dev B: Phase 4 (US2)
Dev C: Phase 6 (US6) → Phase 7 (US5)
```

## Implementation Strategy

### MVP

1. Phase 1 + 2 → 2. Phase 3 (US1) → 3. Phase 5 (US3): tác giả duyệt trang mẫu — **dừng chờ duyệt** → MVP: vùng đọc arcade nhẹ

### Incremental

US2 (about, ~1–1.5 h) → US6 (cửa sổ project, ~1.5–2 h) → US5 (lối về hub, ~0.5 h) → US4 rà chế độ → Polish. Mỗi story build + verify xanh trước khi sang story kế.

## Mốc (điền khi chạy)

| Mục | Giá trị | Task |
|-----|---------|------|
| gzip `main.css` sau 006 (BASE) | 13 173 B (2026-12-19, main `23fa4d2`; tài liệu spec 007 loại khỏi `@source`) | T001 |
| gzip `main.css` sau 007 / delta | 14 253 B / +1 080 B (≤ 4 096; đo ở `verify`, 2026-12-19, trước US4/Polish) | T043 |
| gzip `main.css` sau US8 / delta | 14 404 B / +1 231 B (≤ 4 096; FR-057, 2026-12-19; `npm test` 304 pass, build 4 site xanh) | T069 |
| SC-014 ảnh chụp US8 (work 404, work home, trang project; Chrome headless, đối chiếu ui-contract §7) | đạt; chưa chụp đủ light/dark × 360/1280 px mọi trang | T069 |
| CLS mobile trang mẫu / about / project | 0 / 0 / 0 (blog `/` 0.011, work `/` 0) — Lighthouse mobile 2026-12-20, bản build local | T041 |
| Lighthouse perf / a11y (sau 007; chưa có mốc trước) | mẫu 91 / 97 · blog 98 / 100 · bài 100 / 100 · about 100 / 100 · project 100 / 100 · work 98 / 100 | T041 |
| axe lỗi có từ trước (ngoài spec 007) | (1) `.highlight-line` (`mark`) tương phản thấp ở dark — chỉ trang mẫu dùng, CSS giống `main`; (2) bài `console-delight` có `<a>` rỗng trong heading (từ nội dung nguồn) — đề xuất spec sau | T041 |
| SC-014 đủ bộ ảnh US8 | 64 ảnh light / dark × 360 / 1280 + 320 / 640 không tràn — đạt (2026-12-20) | T070 |

## Phase 10: Convergence

- [X] T045 [US7] Đưa TOC rail vào khung widget: trong `src/_includes/partials/sidebar/post-rail.njk` thêm `arc-widget` cho `section[data-widget="toc"]`, dời `h2#w-toc` ra ngoài `nav.toc` (vẫn trong `section`, giữ `aria-labelledby="w-toc"`), đổi class thành `arc-label mb-2`, nội dung `<span aria-hidden="true">&gt; </span>On this page`; `nav.toc` chỉ còn `{{ tocHtml }}` (research R13) per FR-039 (missing)
- [X] T046 [US7] Bỏ đánh số TOC và thêm vạch mục đang đọc: sửa tại chỗ khối `.toc` trong `src/assets/css/main.css` — `.toc ol { list-style: none; padding-left: 0 }`, `.toc ol ol { padding-left: .75rem }`, `.toc a { display: block; padding: .2rem 0 .2rem .5rem; border-left: 3px solid transparent; font-size: .85rem; color: var(--arc-muted); text-decoration: none }`, `.toc a[aria-current] { border-left-color: var(--c); font-weight: 600; color: inherit }`, bỏ 2 quy tắc `.dark .toc a…`; trong `lib/filters/toc.js` thêm `role="list"` cho mọi `<ol>` sinh ra; cập nhật `test/toc.test.js` (`<ol role="list">` ở mọi cấp, chữ / neo mục không đổi); không sửa `tocSpy` per FR-040 (missing)
- [X] T047 [US7] Đổi TOC mobile trong `src/_includes/partials/toc.njk`: `details` thay `rounded-lg border border-neutral-200 p-4 … dark:border-neutral-800` bằng `arc-widget mb-8 lg:hidden`; `summary` class `arc-label flex min-h-11 cursor-pointer items-center` + `<span aria-hidden="true">&gt; </span>Table of contents`; hành vi mở / đóng giữ nguyên per FR-041 (missing)
- [X] T048 [US7] Thêm vùng "sau bài": trong `src/_includes/layouts/post.njk` bọc `{% include "partials/related.njk" %}` + `{% include "partials/comments.njk" %}` trong `<div class="arc-after">`; thêm vào `src/assets/css/arcade-site.css` `.arc-after { margin-top: 3rem; padding: 1rem; border-radius: 14px; background: var(--color-neutral-50) }`, `.dark .arc-after { background: var(--color-neutral-900) }`, `@media (min-width: 640px) { .arc-after { padding: 1.5rem } }`, `.arc-after > :first-child { margin-top: 0 }`, `.arc-after:not(:has(section)) { display: none }`; trong `src/_includes/partials/comments.njk` nút "Show comments" ⇒ `arc-btn` (giữ `x-on:click`, `x-show`, chữ); iframe giscus và heading không đổi per FR-044 (missing)
- [X] T049 [US7] Thêm viền dưới cho header bài: `src/_includes/layouts/post.njk` `<header class="mb-6">` ⇒ `<header class="mb-6 border-b-2 border-(--arc-ink) pb-6">`, không nền màu; cỡ / font h1 và meta không đổi per FR-042 (missing)
- [X] T050 [US7] Cập nhật bộ kiểm cho US7 trong `lib/verify-arcade.js` + `test/verify-arcade.test.js` (viết test trước, phải FAIL): (7) trong `#comments` cho phép class `arc-btn` / `arc-btn--*`, vẫn cấm mọi `arc-*` khác (ví dụ `arc-label`) và mọi `arc-*` trong `.toc`; (10) thêm `.toc`, `.arc-after` vào danh sách selector cấm `animation` / `transition`; (14) blog — `[data-widget="toc"]` thiếu `arc-widget`, heading `arc-label` nằm trong `nav.toc`, `details` chứa `.toc` thiếu `arc-widget`, `<ol>` trong `.toc` thiếu `role="list"`, trang bài có `#comments` hoặc `aria-labelledby="related-title"` nằm ngoài `.arc-after` ⇒ lỗi per FR-027 (missing)
- [X] T051 [US7] Thêm chế độ cho phần US7 vào khối tương ứng của `src/assets/css/arcade-site.css` (và `main.css` nếu quy tắc `.toc` ở đó): forced-colors `.arc-after { background: none; border: 1px solid CanvasText }`, `.toc a[aria-current] { border-left-color: Highlight }`; print `.arc-after { background: none; padding: 0 }`; kiểm `npm run build` (gzip delta ≤ 4096) per FR-045 (missing)
- [ ] T052 [US7] Kiểm tay US7 theo quickstart §3 dòng US7 (`DRAFTS=true npm run dev:blog`, 1 bài dài có TOC + series + related + bình luận, 1 bài ngắn không TOC; light / dark × 360 / 1280 px; chỉ bàn phím; VoiceOver đọc TOC là danh sách; forced colors; print; 320 px); ghi kết quả vào bảng "Mốc" per SC-013 (missing) — **Kiểm tự động 2026-12-20**: TOC: cuộn ⇒ `aria-current` + vạch màu `--c`, `role="list"` mọi `<ol>`, không số, tiêu đề `> On this page`; header viền 2 px; vùng sau bài có nền và chứa related + bình luận; forced / print / 320 đạt (T040). **Còn**: VoiceOver đọc TOC là danh sách.
- [X] T053 [US6] Thêm `font: 700 .75rem/1.4 var(--arc-mono); text-transform: uppercase` cho `.arc-status` trong `src/assets/css/arcade-site.css` (chữ nguồn "Live" / "Offline" / "Archived" không đổi) per FR-035 (partial)
- [X] T054 [US6] Đưa khung `<dialog>` (viền 3 px, bo 14 px, bóng `6px 6px 0 var(--c)`, `max-sm` bỏ viền / bóng / bo) từ utility trong `src/sites/work/index.njk` sang class `.arc-dialog` trong `src/assets/css/arcade-site.css`, để khối `print` / `forced-colors` bỏ được bóng; thêm `.arc-dialog` vào danh sách selector của kiểm (10) per FR-037 (partial)
- [X] T055 Sửa mục "## Duyệt trang mẫu" cuối `specs/007-arcade-reading-about/spec.md`: dòng "Ghi nhận ngoài phạm vi … tách thành spec riêng" ⇒ "đã đưa vào spec 007 dưới dạng US7 (Clarifications 2026-12-19, FR-039..FR-045)" per spec Clarifications 2026-12-19 (contradicts)

## Phase 11: Convergence

- [X] T056 [US7] Dời quy tắc forced-colors của TOC ra khỏi `src/assets/css/arcade-site.css` (đang trong `layer(components)`, thua quy tắc `.toc` không layer) sang `src/assets/css/main.css` ngay sau khối `.toc`: `@media (forced-colors: active) { .toc a[aria-current] { border-left-color: Highlight; } }` per FR-045 (partial)
- [X] T057 [US7] Trong `src/assets/css/arcade-site.css` thêm `.dark .arc-after` vào quy tắc `@media print` (`background: none; padding: 0`) và khối `forced-colors` (`background: none`) để theme dark không giữ nền neutral-900 khi in per FR-045 / FR-021 (partial)

## Phase 12: User Story 8 — Rà soát đồng bộ + nhận xét trang project (P2, sửa đổi 2026-12-19)

**Goal**: Hết chỗ lệch arcade ngoài vùng nội dung; trang project gọn (nút thanh cửa sổ không dính viền, cột thông tin không sticky, không bình luận). Research R14, ui-contract §7, build-contract (15).

**Independent Test**: quickstart §3 dòng US8; SC-014.

- [X] T058 [US8] Viết test trước (phải FAIL): `test/sites.test.js` dòng 23 đổi thành `SITES.blog.comments === true` và `SITES.work.comments === false`; `test/verify-arcade.test.js` thêm kiểm (15): site `work`, trang có `id="comments"` hoặc chữ `giscus` ⇒ lỗi; trang `/404.html` (mọi site) có 2 `.arc-cmd`, hoặc `.arc-cmd` thiếu `aria-hidden="true"`, hoặc chữ không ASCII ⇒ lỗi; 404 có 1 `.arc-cmd aria-hidden` ASCII ⇒ không lỗi (build-contract §2)
- [X] T059 [US8] Bỏ bình luận work: `src/_data/sites.js` `work.comments: false` (comment: spec 007 FR-048 — thread cũ giữ trên GitHub Discussions); xoá dòng `{% include "partials/comments.njk" %}` trong `src/_includes/layouts/project.njk`; xác nhận kiểm thread giscus trong `scripts/verify.mjs` (khối `if (site.comments)`) tự bỏ qua và trang project không còn `id="comments"`. Cài kiểm (15) trong `lib/verify-arcade.js`. T058 xanh
- [X] T060 [US8] Thanh cửa sổ không dính viền: trong `src/assets/css/arcade-site.css` `.arc-window__bar` đệm `padding: .375rem .375rem .375rem .75rem`, cập nhật `--arc-bar-h: calc(2.75rem + .75rem + 2px)` và mọi chỗ dùng biến; trong `src/sites/work/index.njk` nút Close trên ray đổi `m-px` ⇒ `m-1.5`; kiểm 360 / 768 / 1280 px nút "← All work" và Close cách viền trên / dưới / phải ≥ 6 px và Close thẳng ô nút của thanh per FR-046
- [X] T061 [US8] Bỏ sticky cột thông tin ở trang riêng: trong `src/_includes/partials/project-detail.njk` xoá `lg:sticky lg:top-20 lg:self-start` (giữ nguyên các class `in-dialog:`); kiểm trang riêng project nhiều ảnh ở 1280 px cuộn bình thường, dialog vẫn cột phải tự cuộn per FR-047
- [X] T062 [US8] Thêm `.arc-link` vào `src/assets/css/arcade-site.css`: `font: 700 .8rem/1.4 var(--arc-mono); color: inherit; text-decoration: underline; text-decoration-color: var(--c); text-decoration-thickness: 1px; text-underline-offset: 3px`, `:hover, :focus-visible { text-decoration-thickness: 2px }`, không transition (thêm `.arc-link` vào regex `STATIC_SEL` của kiểm (10) trong `lib/verify-arcade.js`); áp `arc-link` (thay `underline` / kiểu primary) cho: breadcrumb `src/sites/blog/taxonomy-term.njk` (dòng `<a href="/{{ term.taxonomy }}/" class="underline">`), `src/sites/work/technology.njk` ("Technologies"), `src/sites/work/technologies.njk` ("← All work"), `src/_includes/partials/sidebar/top-tags.njk` ("All tags →", bỏ `text-primary-700 underline dark:text-primary-400`, giữ `min-h-8 inline-flex items-center`), `src/_includes/partials/sidebar/recent-work.njk` ("All work ↗"); chữ và đích không đổi per FR-049, FR-050
- [X] T063 [US8] Bảng tin work `src/sites/work/index.njk`: `<p aria-hidden="true" class="… uppercase …">Technology</p>` ⇒ `arc-label` + `<span>&gt; </span>` (giữ `aria-hidden`, `hidden lg:block`, bỏ `uppercase text-neutral-600`); `h2` năm thêm `arc-mono`; `ol` timeline `border-l border-neutral-200 … dark:border-neutral-800` ⇒ `border-l-2 border-(--arc-ink)`; mốc `before:rounded-full` ⇒ `before:rounded-none`; ghi chú cuối bỏ `border-l border-dashed border-neutral-300 pl-6 dark:border-neutral-700`, chữ `arc-muted`, 2 link LinkedIn / GitHub ⇒ `arc-link` (giữ `rel="me noopener"`) per FR-051, FR-050
- [X] T064 [US8] `src/_includes/partials/live-link.njk` biến thể `meta`: bỏ `rounded px-1.5 py-0.5 … hover:bg-neutral-100 … dark:hover:bg-neutral-800`; class mới `inline-flex items-center gap-1 arc-mono text-xs uppercase arc-muted hover:text-(--c) hover:underline focus-visible:text-(--c) focus-visible:underline max-lg:-my-2 max-lg:py-2` (giữ `aria-label`, icon) per FR-052
- [X] T065 [US8] Trang 404 `src/shared/404.njk`: thêm `<p class="arc-cmd" aria-hidden="true"><span>$</span> cd: no such file or directory</p>` ngay trên `h1`; link "Go to the home page" ⇒ `arc-link` (câu chữ giữ nguyên); blog: "Latest posts" và "Popular tags" mỗi khối thành `<section class="arc-widget mt-8">` + `<h2 class="arc-label mb-2"><span aria-hidden="true">&gt; </span>Latest posts</h2>` (tương tự Popular tags), danh sách bỏ `list-disc pl-5`, link bài `hover:underline decoration-(--c)`; work: "Latest work" tương tự, "Browse by technology" ⇒ `arc-link`; about: 2 link ⇒ `arc-btn` trong `ul.flex.flex-wrap.gap-3` (bỏ `list-disc`); không lưới / chữ gõ per FR-053
- [X] T066 [P] [US8] Ảnh đại diện bài trong `src/_includes/layouts/post.njk`: `class="mb-8 h-auto w-full rounded-lg"` ⇒ `mb-8 h-auto w-full rounded-[6px] border border-(--arc-ink)` (giữ `loading="eager" fetchpriority="high"`) per FR-054
- [X] T067 [P] [US8] Sửa lỗi dòng trống xen kẽ của code có số dòng: `src/assets/css/main.css` `pre[data-linenos] .ln { display: block; }` ⇒ `display: inline;` (giữ `\n` giữa các span, bộ đếm `::before` không đổi); kiểm trang mẫu khối `highlight go "linenos=table"` mỗi dòng một hàng per FR-055
- [X] T068 [P] [US8] About `src/_includes/layouts/profile.njk`: `dt` nhóm kỹ năng và `p` mốc thời gian kinh nghiệm thêm `arc-mono` (giữ màu / cỡ hiện tại, chữ không đổi) per FR-056
- [X] T069 [US8] Chạy `npm test` + `npm run build` (gzip delta ≤ 4096, FR-057); chụp bộ ảnh US8 (Chrome headless hoặc trình duyệt, light / dark × 360 / 1280 px, danh sách trang ở quickstart §3 dòng US8) đối chiếu ui-contract §7; ghi kết quả SC-014 vào bảng "Mốc"

## Phase 13: Convergence

- [X] T070 [US8] Chụp đủ bộ ảnh US8 (light / dark × 360 / 1280 px) cho mọi trang ở quickstart §3 dòng US8 — blog `/`, `/tags/<x>/`, `/categories/<x>/`, `/tags/`, 1 bài có ảnh đại diện + `linenos`, `/404.html`; work `/`, `/technologies/`, `/technologies/<x>/`, 1 project (trang riêng + dialog), `/404.html`; about `/`, `/404.html` — đối chiếu ui-contract §7, sửa chỗ lệch nếu có, ghi kết quả đầy đủ vào dòng SC-014 của bảng "Mốc" per SC-014 (partial) — **Kiểm tự động 2026-12-20**: đủ 64 ảnh (16 trang × light / dark × 360 / 1280, gồm 404 của 3 site, dialog 360 / 768 / 1280) + kiểm tràn 320 / 640; xem mắt mẫu dialog, tag, 404 work, work `/`, about — khớp ui-contract §7. Đạt.
