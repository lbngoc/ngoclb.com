# UI contract — Spec 007

Token dùng lại từ 006: `--c` (nhấn theo site, đặt trên `body.arc-<site>`), `--arc-ink`, `--arc-card`, `--arc-muted`, `--on-c`,
`--arc-mono`. Không token / font mới.

## §1 Vùng nội dung `.prose` (blog post, mô tả project, trang tĩnh, intro about)

| Thành phần | Trình bày | Không được |
|------------|-----------|-----------|
| `.code-frame > pre` | viền 2 px `--arc-ink`, bo 10 px, bóng `4px 4px 0 var(--c)`; nền / token / cỡ chữ / line-height / padding như `main.css` | đổi màu token, đổi cỡ chữ |
| `.code-frame[data-lang]::before` | `content: attr(data-lang) / ""`; mono 700 ~0.7 rem; nền `--arc-ink`, chữ `--arc-card`; góc trên phải, vắt trên viền; `max-width: 60%`, ellipsis | cuộn theo code, che dòng đầu |
| `h2::before` / `h3::before` | `"## "` / `"### "` alt rỗng; mono; `--arc-muted` | đổi font / cỡ / khoảng cách của chữ tiêu đề |
| `blockquote:not(.embed-social)` | viền trái `--c`; `::before` `">" / ""` mono `--c` trong vùng padding | dấu `>` thứ hai trong cùng blockquote |
| `a` | gạch chân `--c` 1 px; hover / focus-visible 2 px; màu chữ như cũ | `transition` |
| `table` / `th, td` | viền 2 px / 1 px `--arc-ink` | bỏ cuộn ngang |
| `:is(p.md-img, figure) img` | viền 1 px `--arc-ink`, bo 6 px | viền ảnh inline |

Toàn bộ `.prose`: 0 `animation`, 0 `transition`, 0 nền trang trí. TOC (`.toc`), `#comments`, thanh tiến độ đọc: không đổi.

## §2 Header — lối về hub

| Site | Logo | Menu desktop (`nav[aria-label=Main]`) | Menu mobile (`#mobile-menu`) |
|------|------|------|------|
| blog, work | `href=<origin>/`, `aria-label="ngoclb — <Name> home"` | mục đầu: `~` (mono, `arc-nav`), tên "ngoclb.com", `title="ngoclb.com — all sites"` | mục đầu: `~ ngoclb.com`, `min-h-11` |
| about | `href=https://ngoclb.com/`, `aria-label="ngoclb.com home"` | Blog / Work / About như cũ | như cũ |

Mục hub không bao giờ có `aria-current` hay `▶`.

## §3 About

| Thành phần | Trình bày | Trạng thái |
|------------|-----------|-----------|
| `.arc-cmd` | mono `--arc-muted`, `$` màu `--c`; trên `h1`; `aria-hidden` | tĩnh |
| `.arc-portrait` | viền 3 px `--arc-ink`, bóng `6px 6px 0 var(--c)`, bo 14 px; 128 / 160 px | tĩnh |
| `.arc-chip--static` | như `.arc-chip`, không bóng hover, không transform, `cursor: default` | tĩnh |
| `.arc-card--static` | như `.arc-card`, không transform hover / active | tĩnh |
| link dự án | `arc-chip` | nổi / lún |
| email, social, blog, work | `arc-btn` | nổi / lún |

## §4 Cửa sổ project (work)

| Thành phần | Trang riêng | Dialog `sm+` | Dialog `max-sm` |
|------------|-------------|--------------|-----------------|
| khung | `.arc-window`: viền 3 px, bóng 6 px `--c`, bo 14 px | khung trong bỏ viền / bóng; `<dialog>` viền 3 px + bóng 6 px `--c` + bo 14 px | toàn màn hình, không viền / bóng |
| `.arc-window__bar` | viền dưới 2 px `--arc-ink`; trái path, phải "← All work" | path; ô phải để trống cho nút Close (ray sticky) | dính trên cùng khi cuộn |
| `.arc-window__path` | mono `--arc-muted`, ellipsis | như trang | như trang |
| backdrop | — | đen 70 %, không blur | như `sm+` |
| mở / đóng | — | không animation | không animation |

Carousel: nút ‹ › `arc-btn arc-btn--icon`; bộ đếm hiển thị `[ 0n / 0N ]` mono (`aria-hidden`) + bản `sr-only aria-live` "n/N";
thumbnail viền 2 px `--arc-ink` mờ 70 %, đang xem viền 3 px `--c` đậm 100 %; "Open full image" `arc-btn` nhỏ.
Meta: năm `[ YYYY ]` mono (ngoặc `aria-hidden`); `dl.arc-kv` `dt` mono uppercase `--arc-muted`; `.arc-status` ô vuông `--c`;
highlights `▶` `--c`; "Live site" `arc-btn arc-btn--solid`.

## §6 TOC và phần quanh thân bài (blog, US7)

| Thành phần | Trình bày | Không được |
|------------|-----------|-----------|
| `section[data-widget=toc].arc-widget` | viền mảnh 1 px `--arc-ink`, không bóng; `h2.arc-label` `> on this page` ngoài `nav.toc` | bóng, nổi / lún |
| `details.arc-widget` (TOC < lg) | như trên; `summary.arc-label` `> table of contents`, `min-h-11` | đổi hành vi mở / đóng |
| `.toc a` | block, sans .85 rem, `--arc-muted`, vạch trái 3 px trong suốt; h3 thụt .75 rem; không số | tiền tố `##` |
| `.toc a[aria-current]` | vạch trái 3 px `--c`, đậm, màu chữ thường | chỉ đổi màu |
| header bài | viền dưới 2 px `--arc-ink`; category `arc-chip` | nền màu |
| tag / series / Older–Newer | `arc-chip` / `arc-widget` + `arc-label` + `arc-list-current` / `arc-card arc-card--flat` | — |
| `.arc-after` (related + comments) | nền neutral-50 / dark neutral-900, bo 14 px, padding 1–1.5 rem; ẩn khi không có section | bóng, lưới; đổi nền thân bài |
| nút "Show comments" | `arc-btn` | đổi iframe giscus |

## §7 Rà soát đồng bộ (US8)

| Thành phần | Trình bày |
|------------|-----------|
| `.arc-window__bar` | đệm .375 rem (trái .75 rem); nút cách viền ≥ 6 px; Close dialog `m-1.5` thẳng ô nút |
| cột thông tin project (trang riêng) | không sticky |
| bình luận work | không có |
| `.arc-link` | mono 700 .8 rem, gạch chân 1 px `--c` (hover / focus 2 px), offset 3 px, không transition |
| bảng tin work | nhãn `> technology` (`arc-label`), năm `arc-mono`, timeline 2 px `--arc-ink`, mốc vuông `--c` |
| "Live site" meta | mono xs uppercase `--arc-muted`, hover / focus `--c` + gạch chân, không pill |
| 404 | `.arc-cmd` `$ cd: no such file or directory`; gợi ý trong `arc-widget` + `arc-label`; link `arc-link`; about: `arc-btn` |
| ảnh đại diện bài | viền 1 px `--arc-ink`, bo 6 px |
| `pre[data-linenos] .ln` | `display: inline` (mỗi dòng code một hàng) |
| about `dt` nhóm / mốc thời gian | `arc-mono` |

## §5 Chế độ

| Chế độ | Quy tắc |
|--------|---------|
| `prefers-reduced-motion` | không transform / transition cho `arc-*` mới (static vốn không có); nút / chip about không dịch chuyển |
| `forced-colors` | `.arc-after` bỏ nền + viền `CanvasText`; `.toc a[aria-current]` vạch `Highlight`; bỏ mọi bóng (`pre`, `.arc-portrait`, `.arc-window`, `dialog`); viền `CanvasText`; nhãn code `CanvasText` trên `Canvas` + viền; focus `Highlight` |
| `print` | `.arc-after` không nền / padding; bỏ bóng; ẩn `h2/h3::before`, `blockquote::before`, nhãn code, `.arc-cmd`, `.arc-window__bar`; giữ viền 1 px code / bảng / trích dẫn |
| 320 px | không cuộn ngang; path ellipsis; bóng ≤ 6 px nằm trong lề `px-4` |
| dark | mọi màu qua token đổi theo `.dark` |
