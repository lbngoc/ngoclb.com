# Implementation Plan: Arcade nhẹ cho thân bài viết + trang about (+ cửa sổ project, lối về hub)

**Branch**: `feat/007-arcade-reading-about` | **Date**: 2026-12-19 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/007-arcade-reading-about/spec.md`

## Summary

Đưa ngôn ngữ terminal + arcade của spec 006 vào ba chỗ còn "lạc kiểu": (1) vùng nội dung `.prose` ở mức nhẹ — khung code
viền mực + bóng 4 px + nhãn ngôn ngữ, tiền tố `##`, trích dẫn `>`, link / bảng / ảnh khối có viền — chỉ bằng CSS cộng một
plugin markdown bọc `<div class="code-frame" data-lang>` và đánh dấu `p.md-img` (0 chữ thêm vào nội dung / feed);
(2) about — chân dung, chip / card **tĩnh**, nút liên hệ, dòng `$ whoami` tĩnh; (3) chi tiết project work — một "cửa sổ"
dùng chung cho trang riêng và dialog, thanh tiêu đề `~/work/<slug>`, nút Close trên ray sticky cao 0 (0 dòng JS đổi),
carousel / meta theo arcade; cộng (4) lối về hub: mục `~` đầu menu ở blog / work, logo about về hub — dữ liệu từ registry.
Sửa đổi 2026-12-19 (US7): TOC rail / mobile vào `arc-widget` + tiêu đề `> on this page`, mục không số, vạch `--c` cho
mục đang đọc; header bài viền dưới; chip / series / Older–Newer arcade; vùng "sau bài" nền nhạt — chủ yếu đổi class, dùng
lại component 006 (research R13). Bộ kiểm `verify-arcade` thêm kiểm (9)–(14) và mốc ngân sách mới (+4 KB gzip sau 006). Trang mẫu là bài nháp `draft: true`.

## Technical Context

**Language/Version**: JavaScript ESM, Node ≥ 24; Nunjucks; CSS (Tailwind v4 CLI)

**Primary Dependencies**: Eleventy 3, markdown-it (+ anchor, footnote), `@11ty/eleventy-plugin-syntaxhighlight` 5.0.2
(Prism), `@11ty/eleventy-img`, Alpine.js (work dialog / carousel — không sửa JS)

**Storage**: N/A (site tĩnh)

**Testing**: `node --test` (`npm test`), `scripts/verify.mjs` (nhóm arcade), kiểm thủ công theo quickstart (light / dark,
360 / 1280 px, reduced-motion, forced-colors, print, Lighthouse, axe)

**Target Platform**: Cloudflare Pages — blog / work / about.ngoclb.com (hub chỉ đổi `?v=` nếu có)

**Project Type**: Web tĩnh nhiều site trong một repo (`SITE=blog|work|about|hub`)

**Performance Goals**: CLS ≤ 0.1 mobile cache trống; Lighthouse perf + a11y mobile không giảm so với sau 006

**Constraints**: CSS +≤ 4 096 B gzip so với mốc sau 006 (đo ≈ 13 307 B); 0 JS mới; 0 font mới; WCAG 2.1 AA; dark mode;
không đổi URL / chữ vùng nội dung / feed / SEO

**Scale/Scope**: 37 bài (+ trang tĩnh), 26 project, 1 trang about; ~10 template / partial, 2 file CSS, 1 plugin markdown,
1 shortcode, bộ kiểm + 4 file test

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Nguyên tắc | Đánh giá | Kết quả |
|-----------|----------|---------|
| I. Không mất nội dung, không gãy link | Không đổi URL / permalink / redirect; "← All work" giữ `href="/"`; trang mẫu là bài nháp không xuất ở production | PASS |
| II. Mobile-first & hiệu năng | 0 JS mới (dialog / carousel giữ nguyên Alpine); font có sẵn `display: optional`; khung có kích thước cố định ⇒ không CLS; CSS +≤ 4 KB | PASS |
| III. Một nguồn (DRY) | Một plugin markdown cho mọi site + shortcode dùng chung `codeFrame()`; một partial cửa sổ cho trang + dialog; URL hub / đích logo ở `_data/sites.js`; biến thể `--static` thêm vào chính bộ arcade | PASS |
| IV. SEO-first | Title / description / canonical / JSON-LD / sitemap / feed không đổi; chữ trang trí qua CSS hoặc `aria-hidden` | PASS |
| V. Đơn giản & dễ viết bài | Không cú pháp Markdown mới; tác giả viết fence như cũ, nhãn tự có | PASS |
| Ràng buộc: dark mode mọi component, WCAG 2.1 AA | Mọi màu qua token đổi theo `.dark`; nhãn / tiền tố đạt AA; khối forced-colors / reduced-motion / print mở rộng | PASS |

**Sau Phase 1**: thiết kế giữ nguyên các kết luận trên — PASS, không có vi phạm cần ghi Complexity Tracking.

## Project Structure

### Documentation (this feature)

```text
specs/007-arcade-reading-about/
├── spec.md
├── plan.md              # file này
├── research.md          # R1–R12
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── ui-contract.md   # trình bày + chế độ
│   └── build-contract.md# markdown, verify (6)–(13), test, không hồi quy
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
lib/
├── markdown/
│   ├── index.js              # dùng reading-marks sau rewrite
│   └── reading-marks.js      # MỚI: bọc code-frame + data-lang, p.md-img, export codeFrame()
├── shortcodes/highlight.js   # bọc qua codeFrame()
├── filters/toc.js            # US7: <ol role="list">
└── verify-arcade.js          # BASE mới, kiểm (9)–(13)

src/
├── _data/
│   ├── sites.js              # about.logoHome = "hub"
│   └── site.js               # hub, logoHref, logoLabel, hubInMenu
├── _includes/
│   ├── layouts/
│   │   ├── post.njk          # US7: header viền dưới, chip, series, Older/Newer, .arc-after
│   │   ├── profile.njk       # about arcade
│   │   └── project.njk       # bỏ "← All work" cũ (dời vào cửa sổ)
│   └── partials/
│       ├── header.njk        # logo theo site.logoHref; mục ~ đầu menu
│       ├── toc.njk           # US7: TOC mobile arc-widget
│       ├── comments.njk      # US7: nút Show comments arc-btn
│       ├── sidebar/post-rail.njk # US7: TOC arc-widget, heading ra ngoài nav.toc
│       ├── project-detail.njk# .arc-window + thanh tiêu đề, meta, highlights
│       ├── carousel.njk      # nút, bộ đếm, thumbnail, Open full image
│       └── live-link.njk     # biến thể button ⇒ arc-btn--solid
├── sites/work/index.njk      # <dialog> khung + ray Close
└── assets/css/
    ├── main.css              # @import "./arcade-prose.css"; khối .toc sửa tại chỗ (US7)
    ├── arcade-prose.css      # MỚI: luật .prose (R2–R4) + chế độ
    └── arcade-site.css       # --static, .arc-portrait, .arc-cmd, .arc-window*, .arc-kv, .arc-status + chế độ

content/posts/arcade-reading-sample.md   # MỚI: bài nháp trang mẫu (draft: true)

test/
├── reading-marks.test.js     # MỚI
├── hugo-shortcodes.test.js   # highlight bọc code-frame
├── site.test.js              # logoHref / hubInMenu
├── verify-arcade.test.js     # (6) mốc mới, (9)–(13)
└── profile.test.js           # nếu kiểm class about

specs/006-arcade-theme-sites/spec.md     # ghi chú FR-004 / SC-002 sửa đổi bởi 007 (R12)
```

**Structure Decision**: Giữ cấu trúc một repo nhiều site hiện có; thêm đúng 3 file mới (`reading-marks.js`,
`arcade-prose.css`, bài nháp mẫu) và 1 file test mới, còn lại sửa tại chỗ.

## Thứ tự triển khai đề xuất (đầu vào cho /speckit-tasks)

1. **Nền**: đo mốc CSS sau 006 từ build thật → `BASE`; tạo `arcade-prose.css` rỗng + import; ghi chú spec 006.
2. **Trang mẫu trước (US3)**: bài nháp đủ thành phần — dựng trước để thấy "trước" và làm sân kiểm cho US1.
3. **US1 vùng nội dung**: `reading-marks.js` + test → shortcode `highlight` → CSS khung code / nhãn → tiền tố, trích dẫn,
   link, bảng, ảnh → chế độ. **Dừng duyệt trang mẫu** với tác giả trước khi qua bước 7.
4. **US2 about** (độc lập): CSS `--static`, portrait, cmd → `profile.njk`.
5. **US5 lối về hub** (độc lập): registry + `site.js` + test → `header.njk`.
6. **US6 cửa sổ project** (độc lập): CSS cửa sổ → `project-detail.njk` + `project.njk` → `<dialog>` + ray Close →
   carousel → meta / highlights / live-link.
6b. **US7 TOC + quanh bài** (độc lập): `toc.js` + test → CSS `.toc` / `.arc-after` → `post-rail.njk`, `toc.njk` →
   `post.njk` → `comments.njk` → kiểm (7) mới + (14).
6c. **US8 rà soát đồng bộ** (độc lập): test (15) → bỏ bình luận work → thanh cửa sổ + bỏ sticky → `.arc-link` + áp
   các trang → bảng tin work → "Live site" meta → 404 → ảnh đại diện, số dòng code, about → chụp đối chiếu (research R14).
7. **Bộ kiểm + không hồi quy**: verify (9)–(15) + test; `npm run build`; so output `main` ↔ nhánh (quickstart §4);
   kiểm thủ công US4 (reduced-motion, forced-colors, print, 320 px, Lighthouse, axe); ghi duyệt trang mẫu vào spec.

US2, US5, US6, US7 không phụ thuộc nhau và không phụ thuộc US1 (chỉ chung `arcade-site.css` — sửa tuần tự để tránh xung đột).

## Rủi ro

| Rủi ro | Giảm thiểu |
|--------|-----------|
| Ray Close sticky `h-0` lệch với thanh tiêu đề ở khổ `sm–lg` | Thanh cao cố định bằng biến CSS dùng chung cho nút và thanh; kiểm 3 khổ trong quickstart §3; phương án dự phòng (cần duyệt vì đổi JS 1 dòng): body dialog thành vùng cuộn + reset `scrollTop` của body |
| Bố cục `lg` của dialog (cột carousel cao 100 %) vỡ khi thêm thanh | `[data-project-detail]` thành flex cột trong dialog, `article` `flex-1 min-h-0`; kiểm project nhiều ảnh dọc (cờ `tall`) |
| Alt text của `content` không hỗ trợ ở trình duyệt cũ ⇒ đọc "##" / tên ngôn ngữ | Chấp nhận (chỉ đọc thêm ký hiệu); khai báo fallback trước |
| CSS riêng của bài cũ (`customCSS`, CSS hoisted) đụng `.code-frame` / `pre` | Trang mẫu + grep bài có `customCSS` / `<style>` hoisted, kiểm từng bài |
| Bảng / code rộng trong list lồng sâu ở 320 px | Có trong trang mẫu; bóng không tạo vùng cuộn |

## Complexity Tracking

Không có vi phạm constitution.
