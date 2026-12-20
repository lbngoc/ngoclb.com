# Specification Quality Checklist: Arcade nhẹ cho thân bài viết + trang about

**Purpose**: Validate specification completeness and quality before proceeding to planning
**Created**: 2026-12-19
**Feature**: [spec.md](../spec.md)

## Content Quality

- [x] No implementation details (languages, frameworks, APIs)
- [x] Focused on user value and business needs
- [x] Written for non-technical stakeholders
- [x] All mandatory sections completed

## Requirement Completeness

- [x] No [NEEDS CLARIFICATION] markers remain
- [x] Requirements are testable and unambiguous
- [x] Success criteria are measurable
- [x] Success criteria are technology-agnostic (no implementation details)
- [x] All acceptance scenarios are defined
- [x] Edge cases are identified
- [x] Scope is clearly bounded
- [x] Dependencies and assumptions identified

## Feature Readiness

- [x] All functional requirements have clear acceptance criteria
- [x] User scenarios cover primary flows
- [x] Feature meets measurable outcomes defined in Success Criteria
- [x] No implementation details leak into specification

## Notes

- Như spec 006, spec giữ vài thuật ngữ miền đã thống nhất của dự án (feed RSS / Atom, JSON-LD ProfilePage / Person, gzip,
  font tự host) vì đó là ràng buộc constitution / ngân sách đo được, không phải lựa chọn cài đặt. Tên file, class CSS,
  Prism / markdown-it chỉ xuất hiện trong phần Input (lời người dùng) và để dành cho plan.
- Quyết định mặc định (không đánh dấu NEEDS CLARIFICATION, ghi ở Assumptions): áp cho mô tả project work; dòng `$ whoami`
  tĩnh; nhãn ngôn ngữ = chuỗi tác giả khai báo, bỏ qua `text`/`plaintext`/`txt`/`none`; trang mẫu là trang nội bộ.
- Validation lượt 1: đạt toàn bộ.
- Lượt 2 (2026-12-19, thêm US5 / FR-029 / SC-011 lối về hub, ghi ở Clarifications): đạt toàn bộ.
- Lượt 3 (2026-12-19, about: logo về hub, không mục `~` — FR-030; FR-029 / SC-011 thu về blog + work): đạt toàn bộ.
- Lượt 4 (2026-12-19, thêm US6 chi tiết project — FR-031..FR-038, SC-012; ngân sách CSS +4 KB): đạt toàn bộ.
- Sau `/speckit-analyze` (2026-12-19): sửa C1 (tabindex mọi `pre`, FR-004), I1 (FR-001 thêm FR-031..038), I2 (alt text CSS — FR-005/009 + Assumptions), C2 (kiểm feed trong verify), A1 (FR-033 "tối đồng màu"), A2 (R6 lý do WCAG 2.5.3). Đạt toàn bộ.
- Sửa đổi 2026-12-19 (US7 — TOC + phần quanh thân bài; FR-039..FR-045, SC-013; FR-001 / FR-013 / FR-025 / FR-027 / SC-002 / SC-009 nới tương ứng): đạt toàn bộ. Task sẽ thêm qua `/speckit-converge` sau khi tab impl-007 xong.
- Sửa đổi 2026-12-19 (US8 — rà soát đồng bộ + nhận xét trang project; FR-046..FR-057, SC-014; FR-001 / FR-025 nới; bỏ bình luận work): đạt toàn bộ. Task Phase 12 (T058–T069).

## Kết quả triển khai (2026-12-19)

- `npm test` 299 ca xanh; `npm run build` (4 site + verify + legacy:check) exit 0. CSS gzip 14 253 B = mốc 13 173 + 1 080 (≤ 4 096).
- So `main` ↔ nhánh (quickstart §4): blog 115 / work 55 / about 2 trang — danh sách file, sitemap, `_redirects`, title, description, canonical, JSON-LD, `textContent` `.prose` và `index.xml` giống hệt (0 khác biệt). Hub: `legacy:check` khớp.
- `git diff main -- src/assets/js src/assets/fonts` rỗng (0 JS mới, 0 font mới); 320 px không cuộn ngang (blog, bài, work, project).
- Lệch spec: `lib/verify-brand.js` nới kiểm tên truy cập logo để nhận `ngoclb.com home` (logo about về hub — FR-030). Path cửa sổ project dùng `page.url` thay `page.fileSlug` (3 project có slug khác tên file).
- Chưa kiểm thủ công: T016, T021, T032, T038 (thiết bị / dialog / trình đọc màn hình), T040 (emulate reduced-motion / forced-colors / print trong DevTools), T041 (Lighthouse, axe, đo tương phản).
