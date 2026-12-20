# Quickstart — kiểm Spec 007

Chạy trong worktree `../blog-wt-feat-007-arcade-reading-about/`, Node ≥ 24, đã `npm ci`.

## §1 Tự động

```sh
npm test                 # reading-marks, hugo-shortcodes, site, verify-arcade, profile…
npm run build            # 4 site + verify (gồm nhóm arcade (6)–(13)) + legacy:check
```

Kỳ vọng: xanh; dòng `arcade` của `verify:<site>` in `delta` ≤ 4096, `codeFrames` > 0 ở blog, `projectWindows` = số project ở work.

## §2 Trang mẫu (US3)

```sh
DRAFTS=true npm run dev:blog      # mở URL bài "arcade-reading-sample" (in ở log 11ty)
```

Xem 4 tổ hợp light / dark × 360 / 1280 px. Đối chiếu [ui-contract §1](contracts/ui-contract.md). Checklist:
code có nhãn (`js`, `bash`, `diff`, `typescriptreact` bị rút gọn), không nhãn (fence trống, `text`, khối thụt lề), shortcode
`highlight` + `linenos`, cuộn ngang khối dài (nhãn đứng yên, Tab vào `pre` rồi ← → cuộn được), bảng rộng, trích dẫn lồng
+ embed tweet (không `>`), ảnh khối có viền / ảnh inline không viền, h2 / h3 có `##` (TOC không có), link gạch chân màu
nhấn. Ghi kết quả duyệt vào spec (SC-010).

## §3 Thủ công theo story

| Story | Trang | Kiểm |
|-------|-------|------|
| US1 | 3 bài thật có code + bảng, 1 project có mô tả dài | như §2; TOC / tiến độ đọc / giscus không đổi so với `main` |
| US2 | `npm run dev:about` | chân dung, chip tĩnh (hover không nhúc nhích), card kinh nghiệm, nút liên hệ; Tab qua mọi link; `$ whoami` tĩnh |
| US5 | trang chủ + 1 bài blog, 1 project work, about | mục `~` đầu menu (desktop) / `~ ngoclb.com` (mobile) ở blog / work; logo about → `https://ngoclb.com/`; header 640 px không tràn |
| US6 | `npm run dev:work` → `/portfolio/`, mở project nhiều ảnh / 1 ảnh / không ảnh; mở trực tiếp `/<slug>/` | khung + thanh `~/work/<slug>`; Close không đè ảnh; mobile cuộn: thanh + Close luôn hiện; Esc / Back / bấm nền / focus trả về card như `main`; carousel ← → , bộ đếm `[ 0n / 0N ]`, thumbnail đang xem |
| US7 | 1 bài dài có TOC + series + related + bình luận; 1 bài ngắn không TOC | rail: TOC khung mảnh, `> on this page`, không số, cuộn ⇒ vạch `--c` theo mục; < lg: `details` cùng khung; header viền dưới; chip category / tag; series widget; Older / Newer card phẳng; vùng sau bài nền nhạt (vắng khi không có related + bình luận); VoiceOver vẫn đọc TOC là danh sách |
| US8 | blog `/`, `/tags/<x>/`, `/categories/<x>/`, `/tags/`, 1 bài có ảnh đại diện + `linenos`, `/404.html`; work `/`, `/technologies/`, `/technologies/<x>/`, 1 project (trang + dialog), `/404.html`; about `/`, `/404.html` | đối chiếu ui-contract §7: nút thanh cửa sổ không dính viền; cột thông tin không dính khi cuộn; không bình luận work; breadcrumb / "xem thêm" là link mono; bảng tin work; "Live site" meta; 404 terminal; số dòng code không dòng trống |
| US4 | các trang trên | DevTools: `prefers-reduced-motion: reduce`, `forced-colors: active`, print preview, 320 px; Lighthouse mobile (CLS ≤ 0.1, a11y không giảm); axe 0 critical / serious (dialog mở) |

## §4 So output `main` ↔ nhánh (SC-006)

```sh
(cd ../blog && git pull && npm run build)    # mốc: checkout chính ở main
npm run build                                       # nhánh 007
# so _site/<site>/ của hai bên:
#  - danh sách file HTML, sitemap.xml, _redirects  → giống hệt
#  - <title>, meta description, canonical, application/ld+json mỗi trang → giống hệt
#  - textContent của mọi .prose và của index.xml → giống hệt
```

Chữ khác ngoài `.prose` chỉ được thuộc danh sách FR-024 (mục hub, `$ whoami`, `~/work/<slug>`, ngoặc `[ ]`).
