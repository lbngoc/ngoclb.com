# Data model — Spec 007

Không có lưu trữ. "Dữ liệu" ở đây là dữ liệu build (registry site, front matter) và các dấu đánh trên HTML output mà CSS
và bộ kiểm dựa vào.

## 1. Registry site (`src/_data/sites.js`)

| Trường | Kiểu | Giá trị | Ghi chú |
|--------|------|---------|---------|
| `SITES.<key>.logoHome` | `"site" \| "hub"` | mặc định `"site"`; `about` = `"hub"` | đích của logo header (FR-029, FR-030) |
| `HUB.origin` | string | `https://ngoclb.com` | có sẵn (spec 004) — nguồn duy nhất của URL hub |

## 2. Dữ liệu site hiện hành (`src/_data/site.js`) — trường mới

| Trường | Suy ra từ | blog / work | about |
|--------|-----------|-------------|-------|
| `hub.url` | `HUB.origin + "/"` | `https://ngoclb.com/` | `https://ngoclb.com/` |
| `hub.label` | hằng | `ngoclb.com` | `ngoclb.com` |
| `logoHref` | `logoHome` | `<origin site>/` | `https://ngoclb.com/` |
| `logoLabel` | `logoHome` | `ngoclb — <Name> home` (như hiện tại) | `ngoclb.com home` |
| `hubInMenu` | `logoHome !== "hub"` | `true` | `false` |

Bất biến: đúng một trong hai (logo về hub, mục `~` trong menu) đúng với mỗi site; `site.menu` không đổi.

## 3. Khung code (output markdown, `lib/markdown/reading-marks.js`)

```
<div class="code-frame"[ data-lang="<lang>"]> <pre …>…</pre> </div>
```

| Thuộc tính | Quy tắc |
|------------|---------|
| `<lang>` | từ đầu info string fence / tham số 1 của shortcode `highlight`, cắt trước `/`, `toLowerCase()`, trim |
| có `data-lang` khi | `<lang>` khớp `^[a-z0-9][a-z0-9+#._-]{0,23}$` **và** ∉ `{text, plaintext, txt, plain, none}` |
| nội dung bọc | đúng 1 `<pre>`; không có text node khác khoảng trắng |
| áp cho | rule `fence`, rule `code_block` (thụt 4 dấu cách), shortcode `highlight` |
| `pre[tabindex]` | luôn có `tabindex="0"` (thêm nếu rule gốc chưa đặt) |

Lang hợp lệ nhưng dài hơn 24 ký tự hoặc ký tự lạ ⇒ không nhãn (khung vẫn có).

## 4. Đoạn ảnh khối (output markdown)

`<p class="md-img">` khi `inline.children` của đoạn (bỏ `softbreak` / text rỗng) là đúng `[image]` hoặc
`[link_open, image, link_close]`. Không gắn với `html_inline` (`<img>` thô bị escape theo luật hiện có).

## 5. Cửa sổ project (`partials/project-detail.njk`)

| Phần tử | Thuộc tính | Nguồn |
|---------|-----------|-------|
| `[data-project-detail].arc-window` | — | có sẵn + class mới |
| `.arc-window__bar` | chiều cao cố định (= 2.75 rem + viền) | — |
| `.arc-window__path` | `aria-hidden="true"`, chữ `~/work/<slug>` | `page.fileSlug` |
| link "← All work" | `href="/"`, class `arc-btn … in-dialog:hidden` | dời từ `layouts/project.njk` |
| nút Close (dialog) | `arc-btn arc-btn--icon`, trong ray `sticky top-0 h-0` đầu `<dialog>` | dời từ `absolute` |

## 6. About (`layouts/profile.njk`)

| Khối | Trước | Sau |
|------|-------|-----|
| dòng lệnh | — | `p.arc-cmd[aria-hidden=true]` = `$ whoami` (tĩnh) |
| chân dung | `rounded-full` | `.arc-portrait` (cùng `width/height`, `alt`) |
| kỹ năng `li` | `rounded bg-neutral-100` | `arc-chip arc-chip--static` |
| kinh nghiệm `li` | dòng thời gian `border-l` | `arc-card arc-card--static` |
| link dự án | `underline` | `arc-chip` (giữ `↗` aria-hidden + sr-only) |
| học vấn | `ul` trơn | 1 `arc-card arc-card--static` |
| email / social / blog / work | `underline` | `arc-btn` (giữ `rel`) |
| CV | `arc-btn arc-btn--solid` | không đổi |

## 7. Trang mẫu (`content/posts/arcade-reading-sample.md`)

Front matter: `title`, `date` (2026-12-19), `draft: true`, `tags: [sample]`, `categories` hợp lệ theo
`validate-front-matter.js`. Chỉ xuất khi `DRAFTS=true` (dev / preview). Không vào feed / sitemap / collections ở
production (`posts.11tydata.js`).

## 8. Hằng của bộ kiểm (`lib/verify-arcade.js`)

| Hằng | Trước (006) | Sau (007) |
|------|-------------|-----------|
| `BASE.{blog,work,about}` | 11 848 (trước 006) | gzip `main.css` sau 006, đo ở T001 (≈ 13 307) |
| `CSS_DELTA_MAX` | 4 096 | 4 096 |
| `PLAIN_LANGS` | — | `text plaintext txt plain none` |
| `HUB_URL` | — | `https://ngoclb.com/` (đọc từ `HUB.origin`) |
