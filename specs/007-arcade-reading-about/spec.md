# Feature Specification: Arcade nhẹ cho thân bài viết + trang about

**Feature Branch**: `feat/007-arcade-reading-about`

**Created**: 2026-12-19

**Status**: Implemented (đóng 2026-12-20, xem "Đóng spec" ở cuối)

**Input**: User description: "Spec 007 — mở rộng phong cách terminal + arcade (spec 006, specs/006-arcade-theme-sites:
arcade.css + arcade-site.css, biến --c/--arc-ink/--arc-card/--arc-mono/--arc-muted/--on-c, font JetBrains Mono 700 tự
host subset ASCII + · ▶ ◐) sang (1) thân bài viết blog ở mức NHẸ và (2) trang about.ngoclb.com. Spec 006 đã chốt vùng
đọc giữ nguyên (FR-004, SC-002); spec 007 đổi quyết định đó có kiểm soát. (1) Thân bài (.prose trong layouts/post.njk,
cũng áp cho nội dung project work nếu hợp lý): code block viền --arc-ink + bóng cứng nhỏ + nhãn tên ngôn ngữ chữ mono
(cần sửa render markdown/Prism để có nhãn), blockquote viền trái --c + dấu > trang trí, link gạch chân màu --c, bảng viền
mực, h2/h3 có tiền tố ## mono aria-hidden, ảnh/figure viền mảnh; KHÔNG lưới nền, scanline, glitch, chữ gõ, animation
trong vùng đọc; giữ cỡ chữ, line-height, độ rộng dòng, tương phản token code AA ở cả light/dark; TOC, bình luận giscus,
tiến độ đọc không đổi. Làm 1 trang mẫu trước để duyệt. (2) About (layouts/profile.njk): ảnh chân dung viền dày + bóng
cứng, khối kinh nghiệm/dự án/kỹ năng thành arc-card hoặc arc-chip, link liên hệ/social thành arc-btn, có thể thêm dòng
lệnh trang trí aria-hidden kiểu whoami; giữ nội dung, URL, JSON-LD ProfilePage/Person, CV. Mobile-first, dark/light,
WCAG 2.1 AA, reduced-motion, forced colors, print sạch, không CLS, không JS mới, CSS +≤ 3 KB gzip, không đổi
URL/nội dung/SEO; verify nhóm arcade (lib/verify-arcade.js) cập nhật cho quy tắc vùng đọc mới. Ước tính: about 1–1,5 h,
thân bài 3–4 h."

## Bối cảnh

Spec 006 (đã merge, PR #21) đưa vỏ terminal + arcade sang blog / work / about nhưng **cố ý giữ nguyên vùng đọc**
(FR-004, SC-002 của 006) và cài kiểm tự động "không class `arc-*` trong `.prose` / `.toc` / `#comments`". Kết quả: vỏ
trang đã mang chất terminal, còn thân bài và trang about trông như một site khác — khoảng chênh rõ nhất ở code block
(viền xám bo mềm cạnh card viền dày bóng cứng) và ở about (trang "giới thiệu thương hiệu" lại là trang ít arcade nhất).

Spec 007 **đổi quyết định đó có kiểm soát**: chỉ thêm *khung* và *dấu hiệu tĩnh* (viền, bóng cứng nhỏ, nhãn mono, ký hiệu
trang trí) vào vùng đọc; **không** thêm chuyển động hay nền trang trí, **không** đổi kiểu chữ / nhịp đọc. Vùng phụ trợ đọc:
thanh tiến độ đọc và iframe bình luận vẫn ngoài phạm vi; TOC và khung chứa bình luận chỉ đổi trình bày (US7, sửa đổi
2026-12-19).

| Thành phần | Trang | Spec 006 | Spec 007 |
|------------|-------|----------|----------|
| Code block (có / không tên ngôn ngữ) | bài viết, chi tiết project, trang tĩnh | giữ nguyên | viền mực + bóng cứng nhỏ + nhãn ngôn ngữ mono |
| Trích dẫn (blockquote) | như trên | giữ nguyên | viền trái màu nhấn + dấu `>` trang trí |
| Link trong nội dung | như trên | giữ nguyên | gạch chân màu nhấn site |
| Bảng | như trên | giữ nguyên | viền màu mực |
| Tiêu đề mục h2 / h3 | như trên | giữ nguyên | tiền tố `##` / `###` mono trang trí |
| Ảnh / figure khối | như trên | giữ nguyên | viền mảnh |
| Typography (cỡ chữ, line-height, độ rộng dòng, font thân bài), màu token code | như trên | giữ nguyên | **giữ nguyên** |
| TOC (rail + mobile) | bài viết | giữ nguyên | khung `arc-widget`, tiêu đề `> on this page`, vạch `--c` mục đang đọc, bỏ số (US7) |
| Header bài, chip category / tag, "In this series", Older / Newer, vùng "sau bài" (bài liên quan + bình luận) | bài viết | còn kiểu cũ (sót ở 006) | viền dưới header, chip / widget / card arcade, nền nhạt cho vùng sau bài (US7) |
| Thanh tiến độ đọc, iframe giscus | bài viết | giữ nguyên | **giữ nguyên** |
| Khu bình luận trang project | work | có | **bỏ** (US8, FR-048) |
| Phần còn lệch arcade: breadcrumb / link "xem thêm", bảng tin work (nhãn lọc, năm, timeline), link "Live site" của card, 404, ảnh đại diện bài, nhãn about | blog, work, about | kiểu cũ | đồng bộ arcade (US8) |
| Ảnh chân dung, kỹ năng, kinh nghiệm, dự án, liên hệ / social | about | giữ nguyên | arcade (card / chip / nút) |
| Lưới nền, scanline, glitch, chữ gõ dần, animation | mọi trang đọc + about | cấm | **vẫn cấm** |
| Chi tiết project: khung dialog, trang riêng, carousel, meta, highlights | work | chỉ chip + nút Live site | "cửa sổ terminal" (US6, FR-031..FR-038) |
| Lối về hub `ngoclb.com` | blog, work, about | không có | blog / work: mục `~` đầu menu; about: logo (FR-029, FR-030) |

## Clarifications

### Session 2026-12-19

- Q: Bấm logo ở blog / work / about nên về hub thay vì trang chủ site? → A: **Không** đổi logo (giữ quy ước "logo = trang
  chủ site đang xem": người vào bài từ tìm kiếm, và trên mobile logo là lối về trang chủ duy nhất thấy ngay). Thay vào đó
  thêm một mục menu về hub ở đầu menu header (desktop + mobile) — FR-029.
- Q: Nhãn mục hub là `~/ngoclb`? → A: Không — logo đã là `>ngoclb_`, hai chữ "ngoclb" cạnh nhau dẫn hai nơi khác nhau gây
  nhầm. Nhãn hiển thị là `~` (thư mục gốc; menu đọc như đường dẫn `~  Blog  Work  About`); tên truy cập "ngoclb.com";
  menu mobile hiện đầy đủ `~ ngoclb.com`.
- Q: About cũng thêm mục `~`? → A: Không — about chỉ có một trang nên logo (về trang chủ site) và mục "About" đang mở đều
  trỏ về chính trang đang xem. Ở about, **logo dẫn về hub** và menu không thêm mục `~` (FR-030). Blog / work giữ logo về
  trang chủ site + mục `~` (FR-029).
- Q: Chi tiết project (dialog + trang riêng) có đồng bộ arcade? → A: Có — thêm US6: khung "cửa sổ terminal" dùng chung cho
  dialog và trang riêng, thanh tiêu đề có đường dẫn trang trí `~/work/<slug>` + nút đóng / "← All work", carousel / meta /
  highlights theo arcade; hành vi dialog và carousel giữ nguyên.
- Q: Ngân sách CSS? → A: Nới từ +3 KB lên **+4 KB gzip** (cùng mức spec 006) để chứa thêm US6.
- Q: TOC và phần quanh thân bài có đồng bộ arcade (sửa đổi FR-013 của chính spec này)? → A: Có — thêm US7: TOC rail +
  TOC mobile vào khung `arc-widget` với tiêu đề `> on this page`, mục đang đọc có vạch trái 3 px `--c`, bỏ đánh số (h3 thụt
  vào, **không** thêm tiền tố `##` cho từng mục — rail hẹp, tiêu đề tiếng Việt dài); header bài chỉ thêm viền dưới 2 px
  màu mực (**không** nền); chip category / tag, khung series, Older / Newer theo arcade (phần sót của 006); bài liên quan +
  bình luận nằm trong một vùng "sau bài" nền nhạt. Thân bài, trích dẫn, bảng, code giữ nền hiện tại; không lưới nền. Thanh
  tiến độ đọc và iframe giscus không đổi.
- Q: Nhận xét trang chi tiết project + rà soát toàn bộ trang còn lệch arcade (2026-12-19)? → A: Thêm US8: (1) nút trong thanh
  cửa sổ ("← All work" / Close) cách viền khung, không dính; (2) cột thông tin project **không** dính (sticky) khi cuộn ở
  trang riêng; (3) **bỏ khu bình luận** ở trang / dialog project trên work (thread cũ vẫn ở GitHub Discussions); (4) breadcrumb
  dưới dòng lệnh của trang tag / category / technology dùng kiểu link mono chung, không bỏ (là lối lên cấp); (5) đồng bộ các
  chỗ rà ra: link "xem thêm" trong widget, bảng tin work (nhãn lọc, tiêu đề năm, timeline, ghi chú cuối), link "Live site"
  của card, trang 404 của 3 site, ảnh đại diện bài, nhãn nhóm / mốc thời gian ở about; sửa lỗi dòng trống xen kẽ của khối
  code có số dòng (lỗi có từ trước).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Đọc bài kỹ thuật thấy cùng "thương hiệu" mà vẫn dễ đọc (Priority: P1)

Người đọc mở một bài kỹ thuật có code block, bảng, trích dẫn, ảnh. Code block có khung viền đậm màu mực, bóng cứng nhỏ
lệch màu nhấn của site và nhãn tên ngôn ngữ (ví dụ `bash`, `js`) chữ mono ở góc khung; trích dẫn có vạch trái màu nhấn
và dấu `>`; tiêu đề mục có tiền tố `##` mờ; link gạch chân màu nhấn; bảng và ảnh có viền. Chữ thân bài, khoảng dòng,
độ rộng cột và màu cú pháp code y như trước — chỉ "khung" đổi.

**Why this priority**: Code block là thành phần nổi bật nhất của blog kỹ thuật và là chỗ chênh lệch lớn nhất với vỏ
arcade. Chỉ riêng code block + nhãn ngôn ngữ đã tạo giá trị và phát hành độc lập được.

**Independent Test**: Mở trang mẫu (bài có code nhiều ngôn ngữ + code không ngôn ngữ + bảng + trích dẫn + ảnh + h2/h3)
ở light / dark, 360 px / 1280 px: mỗi thành phần có đúng khung mô tả; so ảnh chụp đoạn văn thường trước / sau thì cỡ chữ,
line-height, độ rộng dòng không đổi; đo tương phản token code vẫn AA.

**Acceptance Scenarios**:

1. **Given** code block có khai báo ngôn ngữ, **When** trang hiển thị, **Then** khung có viền màu mực, bóng cứng nhỏ màu
   nhấn site, và nhãn tên ngôn ngữ chữ mono nằm ở mép khung, không che dòng code nào.
2. **Given** code block không khai báo ngôn ngữ (gồm khối thụt 4 dấu cách của nội dung cũ), **When** trang hiển thị,
   **Then** có cùng khung viền + bóng nhưng không có nhãn (không hiện nhãn rỗng hay đoán ngôn ngữ).
3. **Given** code block dài hơn chiều ngang, **When** cuộn ngang trong khối, **Then** nhãn và khung đứng yên, chỉ code cuộn;
   khối vẫn focus được bằng bàn phím để cuộn như hiện tại.
4. **Given** trích dẫn, **When** hiển thị, **Then** có vạch trái màu nhấn và dấu `>` trang trí; trình đọc màn hình không
   đọc dấu `>`.
5. **Given** h2 / h3 trong thân bài, **When** hiển thị, **Then** có tiền tố `##` / `###` chữ mono màu mờ; trình đọc màn hình,
   TOC, link neo `#slug` và kết quả sao chép tiêu đề không chứa tiền tố.
6. **Given** link trong thân bài, **When** hiển thị / hover / focus, **Then** gạch chân màu nhấn site, chữ link vẫn đạt AA,
   focus thấy rõ.
7. **Given** bảng và ảnh / figure khối, **When** hiển thị, **Then** bảng có viền màu mực, ảnh có viền mảnh; bảng rộng vẫn
   cuộn ngang trong khung, không tràn trang.
8. **Given** trang bài viết, **When** cuộn hết bài, **Then** không có lưới nền, scanline, glitch, chữ gõ, hay animation
   nào trong thân bài; thanh tiến độ đọc và iframe bình luận giống hệt trước spec (TOC và khung bình luận theo US7).

---

### User Story 2 - Trang about mang đúng chất "hồ sơ terminal" (Priority: P1)

Người tuyển dụng / đối tác mở about.ngoclb.com: ảnh chân dung có viền dày + bóng cứng; kỹ năng là các chip mono; mỗi
mục kinh nghiệm là một card; dự án liên kết, liên hệ và social là các nút arcade; có thể có một dòng lệnh trang trí kiểu
`$ whoami` đứng yên phía trên tên. Nội dung, thứ tự, link CV và dữ liệu cấu trúc giữ nguyên.

**Why this priority**: About là trang "danh thiếp" của tác giả, hiện là trang ít arcade nhất trong hệ thống; công sức
nhỏ (ước tính 1–1,5 h), giá trị nhận diện cao, độc lập hoàn toàn với US1.

**Independent Test**: Mở about ở light / dark, 320 / 360 / 1280 px, chỉ dùng bàn phím đi qua mọi link: chân dung, chip, card,
nút đúng phong cách; so output trước / sau: chữ hiển thị, URL link, JSON-LD ProfilePage/Person, link CV không đổi.

**Acceptance Scenarios**:

1. **Given** trang about, **When** tải xong, **Then** ảnh chân dung có viền dày màu mực + bóng cứng màu nhấn about, giữ
   kích thước hiện tại (không dịch bố cục).
2. **Given** khối kỹ năng, **When** hiển thị, **Then** mỗi kỹ năng là chip mono **tĩnh** (không nổi / lún, không trông như
   bấm được vì không phải link).
3. **Given** khối kinh nghiệm, **When** hiển thị, **Then** mỗi mục là card viền + bóng tĩnh (card không phải vùng bấm);
   link dự án bên trong là nút / chip arcade có trạng thái nổi–lún, vẫn báo "mở sang work.ngoclb.com" như hiện tại.
4. **Given** khối liên hệ, **When** dùng bàn phím, **Then** email, từng social và các lối sang blog / work là nút arcade,
   focus thấy rõ, tên truy cập không đổi, `rel="me"` giữ nguyên.
5. **Given** dòng lệnh trang trí (nếu có), **When** trang tải, **Then** dòng hiển thị tĩnh (không gõ dần, không con trỏ
   nháy), trình đọc màn hình bỏ qua, không thêm vào nội dung / structured data.

---

### User Story 3 - Duyệt trên một trang mẫu trước khi phủ toàn bộ (Priority: P2)

Tác giả xem một trang mẫu đã áp kiểu thân bài mới (đủ code nhiều ngôn ngữ, code không ngôn ngữ, bảng, trích dẫn, ảnh,
h2/h3, link, footnote) ở light / dark, mobile / desktop, rồi duyệt hoặc yêu cầu chỉnh **trước** khi kiểu được chốt cho
mọi bài.

**Why this priority**: Thay đổi vùng đọc chạm hàng trăm bài cũ; một vòng duyệt trên mẫu đại diện rẻ hơn nhiều so với sửa
sau khi phát hành.

**Independent Test**: Có một URL / trang mẫu cố định, tác giả xem được cả 4 tổ hợp theme × khổ màn hình; quyết định duyệt
được ghi lại trước khi nhánh được merge.

**Acceptance Scenarios**:

1. **Given** kiểu thân bài đã dựng, **When** tác giả mở trang mẫu, **Then** trang chứa đủ mọi loại thành phần trong bảng
   phạm vi, mỗi loại ít nhất một lần.
2. **Given** tác giả yêu cầu chỉnh trên mẫu, **When** chỉnh xong, **Then** mẫu được duyệt lại trước khi spec được coi là xong.

---

### User Story 4 - Ai cũng đọc được: giảm chuyển động, tương phản cao, in, màn hình nhỏ (Priority: P2)

Người bật giảm chuyển động, chế độ màu cưỡng bức, người in bài ra giấy / PDF, người dùng màn hình 320 px đều đọc thân bài
và about không bị trang trí cản trở.

**Why this priority**: Ràng buộc bắt buộc của constitution (WCAG 2.1 AA, CLS < 0.1, mobile-first) áp lên US1–US2.

**Independent Test**: Bật lần lượt reduced-motion, forced colors, xem bản in, viewport 320 px trên trang mẫu + about; chạy
kiểm tra khả năng truy cập tự động và đo CLS.

**Acceptance Scenarios**:

1. **Given** forced colors, **When** xem thân bài + about, **Then** không còn bóng cứng; viền, chữ, nhãn ngôn ngữ, focus
   dùng màu hệ thống và vẫn thấy được.
2. **Given** in trang, **When** xem bản in, **Then** không bóng cứng, không tiền tố `##`, không dấu `>` trang trí, không nền
   màu; code / bảng / trích dẫn vẫn có viền mảnh dễ đọc trên giấy.
3. **Given** viewport 320 px, **When** xem trang mẫu và about, **Then** không cuộn ngang trang (code / bảng cuộn trong khung
   của chúng); bóng cứng không bị cắt mất ở mép phải.
4. **Given** lần tải đầu, font mono chưa có, **When** trang hiển thị, **Then** không dịch bố cục do font (nhãn, tiền tố dùng
   font hệ thống cho lần đó).

---

### User Story 5 - Từ blog / work / about quay về hub (Priority: P3)

Người đọc đang ở một bài blog (hoặc project) muốn xem tổng quan các site của tác giả: thấy mục `~` ở đầu menu header,
bấm là về `ngoclb.com`; logo vẫn đưa về trang chủ của site đang xem như cũ. Ở about (site một trang), bấm logo là về hub.

**Why this priority**: Hiện 3 site không có link nào về hub — hub chỉ là lối vào, không có lối ra ngược. Thay đổi nhỏ,
độc lập với US1–US4.

**Independent Test**: Trên một trang của blog và work, desktop và mobile (mở menu), chỉ dùng bàn phím: mục `~` đứng đầu
menu, tên truy cập là "ngoclb.com", Enter dẫn tới `https://ngoclb.com/`; logo vẫn dẫn về trang chủ site. Trên about: logo
có tên truy cập chỉ hub và dẫn tới `https://ngoclb.com/`; menu không có mục `~`.

**Acceptance Scenarios**:

1. **Given** header desktop của blog / work, **When** xem menu, **Then** mục đầu tiên là `~` chữ mono, cùng kiểu mục menu
   khác, có chú thích khi rê chuột; không bao giờ ở trạng thái "đang mở" (`▶`).
2. **Given** menu mobile đang mở, **When** xem danh sách, **Then** mục đầu là `~ ngoclb.com`, vùng chạm ≥ 44 px.
3. **Given** trình đọc màn hình, **When** tới mục này, **Then** đọc "ngoclb.com" (không đọc "dấu ngã").
4. **Given** bấm logo, **When** ở bất kỳ trang nào của blog / work, **Then** vẫn về trang chủ của chính site đó.
5. **Given** trang about (cả trang 404 của about), **When** bấm logo, **Then** về `https://ngoclb.com/`; trình đọc màn hình
   đọc logo là lối về ngoclb.com (không còn "About home"); menu about chỉ có Blog / Work / About như hiện tại.

---

### User Story 6 - Chi tiết project là một "cửa sổ terminal" (Priority: P2)

Người xem `/portfolio/` (hoặc trang chủ work) bấm một project: dialog mở ra như một cửa sổ terminal — viền dày màu mực,
bóng cứng màu nhấn work, thanh tiêu đề trên cùng ghi `~/work/<slug>` chữ mono và nút đóng vuông kiểu arcade. Bên trong,
carousel có nút ‹ › vuông, bộ đếm `[ 01 / 05 ]`, thumbnail viền mực; năm / trạng thái là nhãn mono; bảng thông tin project
dạng khóa – giá trị mono; highlights đánh dấu `▶`; "Live site" là nút chính. Mở trang riêng của project (từ link trực tiếp,
tìm kiếm) thấy **cùng** cửa sổ đó, thanh tiêu đề có nút "← All work" thay cho nút đóng.

**Why this priority**: Đây là nơi người tuyển dụng / khách hàng xem kỹ nhất trên work, nhưng hiện vẫn mang kiểu modal chung
chung (bo tròn, nút đen trong mờ) — lệch rõ với card arcade ngay phía sau. Độc lập với US1–US5 (phần mô tả project đã do
US1 lo).

**Independent Test**: Trên `/portfolio/`, mở 1 project có nhiều ảnh, 1 project không ảnh, ở light / dark, 360 / 1280 px, chỉ
dùng bàn phím: khung, thanh tiêu đề, carousel, meta đúng phong cách; Esc / Back / bấm nền / nút đóng vẫn đóng, URL đổi như
cũ; mở trực tiếp URL project thấy cùng giao diện với nút "← All work".

**Acceptance Scenarios**:

1. **Given** dialog project mở trên desktop, **When** xem, **Then** khung có viền màu mực + bóng cứng màu nhấn work, góc bo
   theo arcade; nền phía sau tối đồng màu, không blur, không lưới; dialog xuất hiện không có animation.
2. **Given** dialog mở, **When** xem thanh tiêu đề, **Then** bên trái là `~/work/<slug>` chữ mono (trình đọc màn hình bỏ qua),
   bên phải là nút đóng vuông kiểu arcade, tên truy cập "Close", nằm trong thanh — không đè lên ảnh.
3. **Given** dialog trên mobile (toàn màn hình), **When** cuộn nội dung, **Then** không viền / bóng ngoài, thanh tiêu đề luôn
   hiển thị ở trên cùng với nút đóng trong tầm với.
4. **Given** trang riêng của project, **When** tải, **Then** chi tiết nằm trong cùng khung cửa sổ; thanh tiêu đề có
   `~/work/<slug>` và nút "← All work" (kiểu arcade) dẫn về trang chủ work như link hiện có.
5. **Given** carousel nhiều ảnh, **When** dùng nút / phím ← → / thumbnail, **Then** nút ‹ › vuông nền đặc đạt tương phản trên
   mọi ảnh; bộ đếm hiển thị `[ 0n / 0N ]` mono và vẫn được thông báo như hiện tại; thumbnail đang xem phân biệt bằng viền dày
   + độ đậm (không chỉ màu); "Open full image" là nút arcade nhỏ.
6. **Given** phần thông tin, **When** xem, **Then** năm và trạng thái là nhãn mono; bảng Year / Type / Role / Client /
   Industry / Stack / Status có nhãn mono màu mờ, chữ hiển thị không đổi; highlights đánh dấu `▶` màu nhấn; "Live site" là
   nút chính dạng đặc.
7. **Given** mọi thao tác hiện có (mở qua URL, Back đóng dialog, Esc, bấm nền, focus giữ trong dialog và trả về card khi
   đóng, phím ← → của carousel), **When** dùng, **Then** hành vi giống hệt trước spec.

---

### User Story 7 - TOC và phần quanh thân bài cùng phong cách, không lấn thân bài (Priority: P2)

Người đọc bài dài nhìn rail bên phải: mục lục nằm trong khung viền mảnh giống các widget khác, tiêu đề `> on this page`
chữ mono, mục đang đọc có vạch trái màu nhấn; các mục không đánh số, mục con thụt vào, chữ nhỏ màu mờ — TOC lùi về sau,
thân bài vẫn là tâm điểm. Đầu bài có viền dưới đậm tách khỏi thân bài; chip category / tag, khung series, nút Older /
Newer cùng kiểu arcade; cuối bài, bài liên quan và bình luận nằm trên một vùng nền nhạt "sau bài".

**Why this priority**: TOC là widget duy nhất trên rail chưa theo arcade, và vài phần vỏ quanh bài bị sót ở spec 006 —
lệch rõ khi đặt cạnh khung code mới của US1. Độc lập với US1–US6.

**Independent Test**: Trên 1 bài dài có TOC + series + bài liên quan + bình luận, light / dark, 360 / 1280 px, chỉ bàn phím:
đúng mô tả; cuộn bài thì vạch "đang đọc" đi theo như hành vi `aria-current` hiện tại; thân bài không đổi so với US1.

**Acceptance Scenarios**:

1. **Given** rail desktop của bài có TOC, **When** xem, **Then** TOC nằm trong khung viền mảnh không bóng (như widget
   series), tiêu đề hiển thị `> on this page` mono (tên truy cập của heading vẫn là "On this page", `>` ẩn với công nghệ hỗ
   trợ), mục không đánh số, mục h3 thụt vào, chữ ≈ 0.85 rem màu mờ, font sans.
2. **Given** đang cuộn bài, **When** một mục được đánh dấu đang đọc, **Then** mục đó có vạch trái 3 px màu nhấn + chữ đậm
   (tín hiệu không chỉ màu); trạng thái này vẫn được báo cho công nghệ hỗ trợ như hiện tại.
3. **Given** màn hình < lg, **When** xem TOC dạng mở / đóng đầu bài, **Then** cùng khung + tiêu đề mono, mở / đóng như cũ.
4. **Given** đầu bài, **When** xem, **Then** khối tiêu đề / ngày / category có viền dưới 2 px màu mực, không nền màu; cỡ
   chữ tiêu đề không đổi; category là chip arcade.
5. **Given** cuối bài, **When** xem, **Then** tag là chip arcade; khung "In this series" là widget viền mảnh; Older / Newer
   là card phẳng arcade (nổi / lún nhẹ); bài liên quan + khu bình luận nằm chung một vùng nền nhạt (light: neutral-50,
   dark: neutral-900), nút "Show comments" là nút arcade; iframe giscus không đổi.
6. **Given** reduced-motion / forced colors / in, **When** xem, **Then** không chuyển động; forced colors bỏ nền nhạt và
   bóng, giữ viền; bản in không có nền vùng sau bài.

---

### User Story 8 - Rà soát: mọi trang không còn chỗ lệch arcade (Priority: P2)

Người xem đi qua mọi loại trang của 3 site (trang chủ, danh sách, tag / category / technology, bài, project trang riêng +
dialog, about, 404) không gặp thành phần nào còn kiểu cũ đứng cạnh thành phần arcade: link "lên cấp" / "xem thêm" cùng một
kiểu chữ mono, bảng tin work có nhãn và timeline cùng ngôn ngữ, trang 404 cũng là "terminal". Trang chi tiết project gọn hơn:
nút trong thanh cửa sổ không dính viền, cột thông tin không dính theo khi cuộn, không còn khu bình luận.

**Why this priority**: Sau US1–US7 các chỗ sót nổi rõ hơn vì nằm cạnh thành phần mới; tác giả đã chỉ ra 4 chỗ ở trang
project / danh sách và yêu cầu rà toàn bộ. Độc lập với các story khác.

**Independent Test**: Chụp light / dark × 360 / 1280 px các trang: blog `/`, `/tags/<x>/`, `/categories/<x>/`, `/tags/`, 1 bài
có ảnh đại diện + khối code `linenos`, `/404.html`; work `/`, `/technologies/`, `/technologies/<x>/`, 1 project (trang riêng
+ dialog), `/404.html`; about `/`, `/404.html` — đối chiếu ui-contract §7.

**Acceptance Scenarios**:

1. **Given** trang riêng hoặc dialog project, **When** xem thanh cửa sổ, **Then** nút "← All work" / Close cách viền trên,
   dưới, phải của thanh ≥ 6 px, không chạm viền khung; chiều cao thanh cố định, không CLS.
2. **Given** trang riêng project có ảnh trên màn hình lg, **When** cuộn trang, **Then** cột thông tin cuộn cùng trang (không
   dính); dialog vẫn như US6 (cột phải tự cuộn trong dialog).
3. **Given** trang hoặc dialog project, **When** cuộn tới cuối, **Then** không có khu bình luận, không nạp script giscus.
4. **Given** trang tag / category / technology / danh sách technology, **When** xem phần dưới dòng lệnh, **Then** link lên cấp
   ("Tags", "Technologies", "← All work") là link mono nhỏ cùng kiểu link "xem thêm" của widget (gạch chân màu nhấn), chữ và
   đích không đổi; mô tả term giữ font sans.
5. **Given** bảng tin work, **When** xem, **Then** nhãn bộ lọc là nhãn mono `> technology`, tiêu đề năm chữ mono, đường
   timeline màu mực, mốc là ô vuông màu nhấn, ghi chú cuối dùng link mono; link "Live site" trong card là chữ mono nhỏ (không
   pill nền xám).
6. **Given** trang 404 của mỗi site, **When** xem, **Then** có dòng lệnh tĩnh trang trí (ẩn với công nghệ hỗ trợ), danh sách
   gợi ý trong khung widget với tiêu đề nhãn mono, link về trang chủ là link mono; không lưới, không chữ gõ.
7. **Given** bài có ảnh đại diện và khối code có số dòng, **When** xem, **Then** ảnh đại diện viền mảnh như ảnh khối trong
   bài; khối code có số dòng hiện mỗi dòng code một hàng, không dòng trống xen kẽ.

---

### Edge Cases

- **Nhãn ngôn ngữ**: tên dài (ví dụ `typescriptreact`) bị rút gọn trong khung, không đẩy khung rộng ra; bí danh giữ nguyên
  như tác giả viết (chữ thường); ngôn ngữ đặc biệt kiểu `diff-js`, `text`, `plaintext`, `none` ⇒ quy tắc hiển thị nhất
  quán (text / none / plaintext không có nhãn).
- **Code từ shortcode** (`highlight` của Hugo cũ, gist / codepen nhúng): khối code do shortcode `highlight` sinh ra được
  đóng khung như code block Markdown; nội dung nhúng của bên thứ ba (iframe) không bị đóng khung code.
- **Code block lồng trong list / footnote / trích dẫn**: khung và bóng không bị tràn hoặc che bởi thụt lề; khối trong trích
  dẫn không nhân đôi dấu `>`.
- **Code block một dòng rất ngắn**: nhãn không che chữ, chiều cao khối không nhảy.
- **Trích dẫn lồng nhau, trích dẫn nhiều đoạn**: dấu `>` chỉ một lần mỗi trích dẫn; trích dẫn nhúng của bên thứ ba
  (tweet / instagram dạng blockquote của shortcode) giữ kiểu hiện tại.
- **Ảnh inline nhỏ** (biểu tượng, badge trong dòng chữ): không có viền; chỉ ảnh / figure dạng khối có viền. Ảnh trong
  carousel / hộp thoại project giữ kiểu hiện tại.
- **Tiêu đề có link / code / chữ có dấu tiếng Việt**: tiền tố không xuống dòng tách khỏi chữ, không đổi font của chữ tiêu đề.
- **CSS riêng của bài** (`customCSS`, CSS hoisted trong bài): bài cũ tự định kiểu khối của nó vẫn hiển thị như trước hoặc
  được liệt kê và kiểm trên trang mẫu.
- **Bài toán học (KaTeX)**: công thức khối không bị đóng khung như code.
- **Trang about thiếu dữ liệu** (không avatar, không kinh nghiệm, không social): khối vắng mặt không để lại khung rỗng.
- **Tắt JavaScript**: toàn bộ kiểu mới hiển thị đủ (chỉ là trình bày).
- **Đổi theme khi đang đọc**: khung, bóng, nhãn, tiền tố đổi màu ngay theo theme mới.
- **Header 320 px với thêm mục `~`** (blog / work): menu desktop ẩn ở mobile nên không chật; ở khổ vừa (≈ 640 px, menu
  desktop vừa hiện) 4 mục + nút theme vẫn không tràn.
- **Slug project dài** (ví dụ `cheddrsuite-wordpress-theme`): đường dẫn `~/work/<slug>` rút gọn bằng dấu `…` trong thanh
  tiêu đề, không đẩy nút đóng ra ngoài, không cuộn ngang ở 320 px.
- **Project không ảnh**: dialog / trang riêng vẫn có khung + thanh tiêu đề; không có khoảng trống của carousel.
- **Project 1 ảnh**: không nút ‹ ›, không bộ đếm, không thumbnail (như hiện tại), khung ảnh vẫn theo kiểu mới.
- **Ảnh sáng / tối bất kỳ dưới nút ‹ ›**: nút có nền đặc nên đủ tương phản trong mọi trường hợp.
- **Bài không có TOC** (ngắn ≤ 400 từ, `toc: false`), không series, không bài liên quan, bình luận tắt: khối vắng mặt không để
  lại khung / vùng nền rỗng.
- **TOC dài, tiêu đề tiếng Việt dài**: mục xuống dòng thẳng hàng với vạch trái; rail vẫn cuộn trong khung như hiện tại.
- **Feed RSS / Atom**: người đọc qua feed không thấy nhãn ngôn ngữ, tiền tố hay dấu trang trí nào trong nội dung.

## Requirements *(mandatory)*

### Functional Requirements

**Phạm vi & quan hệ với spec 006**

- **FR-001**: Spec này MUST thay thế có kiểm soát FR-004 / SC-002 của spec 006 chỉ cho các thành phần liệt kê ở
  FR-004..FR-010, FR-014..FR-019, FR-031..FR-038, FR-039..FR-045 và FR-046..FR-057; mọi phần còn lại của vùng đọc (typography,
  thanh tiến độ đọc, iframe bình luận, nội dung / hành vi TOC) giữ nguyên đúng như sau spec 006. Spec 006 được ghi chú tham chiếu tới quyết định đổi này.
- **FR-002**: Kiểu thân bài MUST áp đồng nhất cho mọi vùng nội dung Markdown của 3 site từ **một** nguồn định kiểu: thân
  bài viết (blog), mô tả chi tiết project (work, cả trang riêng lẫn hộp thoại), trang tĩnh và phần giới thiệu ngắn trong
  about. Không tạo biến thể song song theo site ngoài màu nhấn (constitution III).
- **FR-003**: Kiểu mới MUST dùng lại bộ component / token arcade hiện có (màu nhấn theo site, màu mực, màu mờ, font mono tự
  host) — không thêm font, file font hay bảng màu mới.

**Thân bài (nhẹ)**

- **FR-004**: Code block MUST có viền màu mực, bóng cứng nhỏ màu nhấn site (≤ 4 px, nhỏ hơn bóng của card), giữ nguyên nền khối,
  màu token cú pháp, cỡ chữ, line-height, padding nội dung và khả năng cuộn ngang. Mọi code block (kể cả khối không khai
  báo ngôn ngữ và khối thụt lề) MUST focus được bằng bàn phím để cuộn ngang (WCAG 2.1.1; hiện khối không ngôn ngữ chưa có).
- **FR-005**: Code block có khai báo ngôn ngữ MUST hiển thị nhãn tên ngôn ngữ chữ mono ở mép khung, lấy từ khai báo của
  tác giả (không đoán), không che dòng code, đứng yên khi cuộn ngang, đạt tương phản AA. Nhãn là trang trí: MUST NOT thêm
  chữ vào nội dung văn bản của trang / feed (chỉ được thêm thuộc tính đánh dấu), MUST NOT được trình đọc màn hình đọc như
  một phần code (trên trình duyệt hỗ trợ alt text của CSS `content` — xem Assumptions). Khối không khai báo hoặc khai báo kiểu văn bản thuần MUST NOT có nhãn.
- **FR-006**: Trích dẫn MUST có vạch trái màu nhấn site và dấu `>` mono trang trí (ẩn với công nghệ hỗ trợ, không có trong
  nội dung văn bản); giữ cỡ chữ và khoảng cách đọc hiện tại.
- **FR-007**: Link trong nội dung MUST có gạch chân màu nhấn site; màu chữ link giữ mức tương phản AA hiện tại; trạng thái
  hover / focus phân biệt được bằng tín hiệu không chỉ là màu (ví dụ độ dày / kiểu gạch chân), focus bàn phím thấy rõ.
- **FR-008**: Bảng MUST có viền màu mực (khung + phân cách ô) và giữ hành vi cuộn ngang trong khung hiện có.
- **FR-009**: h2 / h3 trong nội dung MUST có tiền tố trang trí `##` / `###` chữ mono màu mờ, không nằm trong nội dung văn
  bản, không đọc bởi trình đọc màn hình (trên trình duyệt hỗ trợ alt text của CSS `content`), không có trong TOC, tiêu đề tab, neo `#slug`, feed hay khi sao chép. Font, cỡ chữ,
  khoảng cách của chữ tiêu đề giữ nguyên.
- **FR-010**: Ảnh và figure dạng khối trong nội dung MUST có viền mảnh màu viền theme; ảnh inline nhỏ, ảnh nhúng bên thứ
  ba, ảnh carousel / hộp thoại project giữ như hiện tại. Kích thước ảnh và tỷ lệ khung không đổi (không CLS).
- **FR-011**: Vùng nội dung MUST NOT có lưới nền, scanline, glitch, chữ gõ dần, con trỏ nháy, hiệu ứng nổi / lún hay bất kỳ
  animation / transition trang trí nào (trạng thái hover / focus của link là thay đổi tức thời).
- **FR-012**: Cỡ chữ, line-height, độ rộng cột đọc, font thân bài và font tiêu đề, khoảng cách giữa các khối của vùng nội
  dung MUST giữ nguyên so với sau spec 006 (ngoại trừ khoảng tối thiểu cần cho bóng cứng và nhãn ngôn ngữ, không quá
  một dòng chữ).
- **FR-013**: Thanh tiến độ đọc và iframe bình luận giscus MUST không đổi (giao diện và hành vi). TOC và khung chứa bình luận
  MUST giữ nội dung và hành vi hiện có (mục lấy từ h2 / h3, neo, đánh dấu mục đang đọc, mở / đóng ở mobile, nạp lười giscus);
  chỉ trình bày đổi theo FR-039..FR-045 (sửa đổi có kiểm soát, Clarifications 2026-12-19).

**About**

- **FR-014**: Ảnh chân dung MUST có viền dày màu mực + bóng cứng màu nhấn about, giữ kích thước, `alt`, độ ưu tiên tải hiện
  tại.
- **FR-015**: Kỹ năng MUST hiển thị dạng chip mono **tĩnh**; mục kinh nghiệm (và học vấn nếu cùng khối) MUST hiển thị dạng
  card viền + bóng **tĩnh**. Phần tử không bấm được MUST NOT có hiệu ứng nổi / lún hay con trỏ tay.
- **FR-016**: Link dự án trong kinh nghiệm, email, social, link CV và lối sang blog / work MUST là nút / chip arcade bấm
  được (nổi khi hover / focus, lún khi bấm), giữ nguyên URL, `rel`, tên truy cập và chú thích "mở sang work.ngoclb.com".
- **FR-017**: About MAY có một dòng lệnh trang trí kiểu terminal (ví dụ `$ whoami`) chữ ASCII, **tĩnh**, ẩn với công nghệ hỗ
  trợ, không phải tiêu đề, không vào structured data. About vẫn MUST NOT có lưới nền hay chữ gõ dần.
- **FR-018**: Nội dung chữ, thứ tự các mục, tiêu đề, URL, JSON-LD ProfilePage / Person, file CV và meta của about MUST không đổi.

**Khả năng truy cập & chế độ hiển thị**

- **FR-019**: Mọi chữ mới (nhãn ngôn ngữ, tiền tố, chữ chip / nút about) MUST đạt AA (≥ 4.5:1; viền / ký hiệu cần để hiểu
  ≥ 3:1) ở light và dark cho cả 3 màu nhấn site; màu token code giữ AA trên nền khối ở cả 2 theme.
- **FR-020**: Forced colors ⇒ bỏ bóng cứng; viền, chữ, nhãn, focus dùng màu hệ thống. Giảm chuyển động ⇒ mọi chuyển động
  thuộc spec này tắt (about: nút / chip không dịch chuyển).
- **FR-021**: In ⇒ không in bóng cứng, tiền tố `##`, dấu `>`, nhãn ngôn ngữ trang trí hay nền màu; code / bảng / trích dẫn giữ
  viền mảnh.
- **FR-022**: 320 px ⇒ không cuộn ngang trang; bóng cứng nằm trong lề nội dung (không bị cắt, không gây tràn).
- **FR-023**: Không gây dịch chuyển bố cục (font đến muộn, nhãn, tiền tố, viền ảnh).

**Không hồi quy & ngân sách**

- **FR-024**: URL, nội dung văn bản, tiêu đề, meta, canonical, structured data, sitemap, redirect của 3 site MUST không đổi;
  nội dung feed RSS / Atom MUST không thêm chữ nào (chỉ khác thuộc tính đánh dấu nếu có). Chữ mới ngoài vùng nội dung chỉ
  gồm các phần tử điều hướng / trang trí của spec này (mục hub, dòng lệnh about, đường dẫn cửa sổ project, ngoặc nhãn mono).
- **FR-025**: Hub và phần vỏ của 3 site (header, footer, card, chip, phân trang, widget sidebar…) MUST hiển thị như sau spec
  006, trừ mục menu hub của FR-029, phần vỏ quanh bài viết của FR-042..FR-045 và các chỗ đồng bộ
  của FR-046..FR-056 (gồm bỏ bình luận work — FR-048, thay quy định giữ thread giscus trên trang project của spec 003).
- **FR-026**: CSS tăng thêm ≤ 4 KB gzip so với sau spec 006; 0 KB JavaScript mới; 0 font mới.
- **FR-027**: Bộ kiểm tự động nhóm arcade MUST được cập nhật theo quy tắc vùng đọc mới: cho phép các dấu hiệu tĩnh của
  spec 007 trong vùng nội dung; vẫn báo lỗi khi vùng nội dung / about có lưới nền, dòng lệnh gõ dần, animation, hoặc khi
  TOC / khu bình luận bị gắn kiểu arcade ngoài phần cho phép của US7 (khung + tiêu đề TOC nằm ngoài vùng danh sách TOC;
  trong khu bình luận chỉ nút arcade); kiểm ngân sách CSS theo mốc mới; kiểm nhãn ngôn ngữ / tiền tố không lọt vào chữ
  của trang và feed.
- **FR-028**: Trước khi chốt, kiểu thân bài MUST được dựng và duyệt trên một trang mẫu chứa đủ mọi thành phần trong phạm vi
  (US3); trang mẫu không được xuất bản công khai thành bài mới trên blog (không vào feed, sitemap, danh sách).

**Lối về hub**

- **FR-029**: Menu header của blog và work (desktop và mobile) MUST có mục đầu tiên dẫn tới trang hub
  `https://ngoclb.com/`: nhãn hiển thị `~` chữ mono (mobile: `~ ngoclb.com`), tên truy cập "ngoclb.com", chú thích khi rê
  chuột, cùng kiểu và vùng chạm như các mục menu khác, không bao giờ mang trạng thái "đang mở". Địa chỉ hub lấy từ nguồn dữ
  liệu site chung (không hardcode). Logo của blog / work MUST giữ đích là trang chủ của site đang xem. Hub (spec 004)
  không đổi.
- **FR-030**: Ở about, logo header MUST dẫn tới trang hub `https://ngoclb.com/` với tên truy cập chỉ đúng đích đó (ví dụ
  "ngoclb.com home"); menu about MUST NOT có mục `~` và giữ nguyên các mục hiện có. Hình logo, vị trí, kích thước không đổi.

**Chi tiết project (work)**

- **FR-031**: Chi tiết project MUST hiển thị trong **một** khung "cửa sổ" dùng chung cho dialog và trang riêng (một nguồn
  trình bày): viền màu mực, bóng cứng màu nhấn work, góc bo theo bộ component arcade. Dialog toàn màn hình trên mobile
  MUST bỏ viền / bóng ngoài.
- **FR-032**: Cửa sổ MUST có thanh tiêu đề chiều cao cố định: trái là đường dẫn trang trí `~/work/<slug>` (slug ASCII của
  project, chữ mono màu mờ, ẩn với công nghệ hỗ trợ, rút gọn `…` khi dài, không vào nội dung văn bản / structured data);
  phải là nút đóng kiểu arcade (trong dialog) hoặc nút "← All work" kiểu arcade (trang riêng, thay link hiện tại, cùng
  đích). Nút đóng MUST NOT đè lên vùng ảnh. Trên mobile, thanh tiêu đề luôn hiển thị khi cuộn trong dialog.
- **FR-033**: Nền phía sau dialog MUST là lớp tối đồng màu (một màu phủ, không blur, không lưới, không hoa văn); dialog mở / đóng không có
  animation.
- **FR-034**: Carousel MUST theo arcade: nút ‹ › vuông nền đặc viền mực (≥ 44 px, tương phản ≥ 3:1 trên mọi ảnh), bộ đếm
  dạng `[ 0n / 0N ]` chữ mono, thumbnail viền mực với trạng thái đang xem phân biệt không chỉ bằng màu, nút "Open full
  image" kiểu arcade nhỏ. Hành vi (cuộn bắt điểm, phím ← →, thông báo vị trí, tải ảnh lười) giữ nguyên.
- **FR-035**: Phần thông tin MUST theo arcade: năm và trạng thái là nhãn mono; bảng thông tin project có nhãn mono màu mờ
  (chữ nhãn và giá trị hiển thị không đổi); highlights dùng dấu `▶` trang trí màu nhấn thay icon hiện tại; nút "Live site"
  là nút chính dạng đặc. Tiêu đề project giữ font sans.
- **FR-036**: Hành vi dialog MUST giữ nguyên: mở bằng card, đổi URL + Back đóng, Esc, bấm nền đóng, giữ focus trong dialog,
  trả focus về card khi đóng, tải trước khi rê / focus card, tiêu đề tab. Không thêm JavaScript mới (chỉ được dời vị trí
  phần tử trong HTML).
- **FR-037**: Chi tiết project (dialog + trang riêng) MUST tuân các quy tắc chung của spec: không lưới nền / chữ gõ / animation
  trang trí; forced colors bỏ bóng; in không bóng, không thanh tiêu đề trang trí; 320 px không cuộn ngang; không CLS.
- **FR-038**: Trang chủ work và `/portfolio/` (danh sách phía sau dialog) MUST không đổi ngoài phần tử dialog.

**TOC và phần quanh thân bài (blog)**

- **FR-039**: TOC trên rail MUST nằm trong khung widget viền mảnh dùng chung (như các widget sidebar khác, không bóng, không
  nổi / lún); tiêu đề là nhãn mono kiểu dấu nhắc `> on this page` (dấu `>` trang trí, ẩn với công nghệ hỗ trợ; chữ heading
  giữ "On this page").
- **FR-040**: Mục TOC MUST không đánh số (danh sách vẫn là danh sách có thứ tự cho công nghệ hỗ trợ), mục h3 thụt vào, chữ
  ≈ 0.85 rem màu mờ của bộ arcade, font sans; MUST NOT thêm tiền tố `##` / `###` cho từng mục. Mục đang đọc MUST có vạch trái
  3 px màu nhấn site + chữ đậm (thay cho tín hiệu chỉ bằng màu); mục khác giữ chỗ cho vạch để không xô chữ khi đổi mục.
- **FR-041**: TOC dạng mở / đóng (màn hình < lg) MUST cùng khung widget + tiêu đề mono như FR-039, hành vi mở / đóng không đổi.
- **FR-042**: Header bài viết (tiêu đề, meta, category) MUST có viền dưới 2 px màu mực, **không** nền màu; cỡ / font tiêu đề
  và meta không đổi. Category MUST là chip arcade (như chip ở danh sách).
- **FR-043**: Tag cuối bài MUST là chip arcade; khung "In this series" MUST là widget viền mảnh với tiêu đề nhãn mono; nav
  Older / Newer MUST là card phẳng arcade (biến thể bóng nhỏ, nổi / lún như card danh sách).
- **FR-044**: Bài liên quan và khu bình luận MUST nằm trong một vùng "sau bài" nền nhạt (light neutral-50, dark neutral-900),
  bo góc theo bộ arcade, không bóng, không lưới; nút "Show comments" MUST là nút arcade; heading và iframe giscus giữ nguyên.
  Thân bài, trích dẫn, bảng, code MUST NOT đổi nền.
- **FR-045**: Mọi phần của FR-039..FR-044 MUST tuân các quy tắc chung: AA ở 2 theme (chữ mục TOC màu mờ ≥ 4.5:1), focus
  thấy rõ, không animation, reduced-motion tắt nổi / lún, forced colors bỏ nền nhạt / bóng giữ viền, in không nền / bóng,
  320 px không cuộn ngang, không CLS.

**Rà soát đồng bộ (US8)**

- **FR-046**: Thanh cửa sổ project MUST có đệm sao cho nút "← All work" / Close cách viền trên, dưới, phải ≥ 6 px; nút Close
  trên ray dialog MUST thẳng hàng với ô nút của thanh ở mọi khổ; chiều cao thanh cố định.
- **FR-047**: Ở trang riêng project, cột thông tin MUST NOT dính (sticky) khi cuộn; dialog giữ hành vi cuộn của US6.
- **FR-048**: Work MUST NOT có khu bình luận ở trang riêng và dialog project (không render khu, không nạp giscus); thread cũ
  vẫn ở GitHub Discussions, không xoá. Kiểm "giữ thread giscus" của work trong bộ kiểm build bỏ theo. Blog giữ bình luận.
- **FR-049**: Link lên cấp dưới dòng lệnh của trang term (tag / category / author / series), trang technology và danh sách
  technology MUST dùng kiểu link mono dùng chung (chữ ~0.8 rem, gạch chân màu nhấn, hover / focus dày hơn); chữ và đích
  giữ nguyên.
- **FR-050**: Link "xem thêm" ngoài vùng nội dung ("All tags →", "All work ↗", "Browse by technology", link trong ghi chú
  cuối bảng tin work) MUST dùng cùng kiểu link mono của FR-049.
- **FR-051**: Bảng tin work MUST có: nhãn bộ lọc dạng nhãn mono `> technology`; tiêu đề năm chữ mono (chữ giữ nguyên);
  đường timeline màu mực; mốc timeline là ô vuông màu nhấn; ghi chú cuối với link theo FR-050.
- **FR-052**: Link "Live site" dạng meta trong card project MUST là chữ mono nhỏ màu mờ, hover / focus màu nhấn + gạch chân,
  không nền pill; vùng chạm giữ như hiện tại.
- **FR-053**: Trang 404 của blog / work / about MUST có dòng lệnh tĩnh trang trí ASCII (ẩn với công nghệ hỗ trợ, không gõ dần),
  danh sách gợi ý trong khung widget với tiêu đề nhãn mono, link về trang chủ theo kiểu link mono của FR-049 (câu chữ giữ
  nguyên); 404 của about dùng nút arcade như khối liên hệ about; chip tag giữ; không lưới nền.
- **FR-054**: Ảnh đại diện đầu bài MUST có viền mảnh như ảnh khối trong nội dung (FR-010); kích thước, độ ưu tiên tải giữ.
- **FR-055**: Khối code có số dòng (shortcode `highlight` với `linenos`) MUST hiện mỗi dòng code đúng một hàng (sửa lỗi có từ
  trước spec); nhãn ngôn ngữ và khung giữ như US1.
- **FR-056**: About MUST hiển thị nhãn nhóm kỹ năng và mốc thời gian kinh nghiệm bằng chữ mono màu mờ (chữ không đổi).
- **FR-057**: Mọi phần của FR-046..FR-056 MUST tuân quy tắc chung (AA, focus, reduced-motion, forced colors, in, 320 px, không
  CLS, không JS mới) và ngân sách CSS FR-026.

### Key Entities

- **Vùng nội dung**: phần nội dung Markdown đã render (thân bài, mô tả project, trang tĩnh, giới thiệu about) — nơi áp kiểu
  nhẹ của spec 007.
- **Vùng phụ trợ đọc**: TOC, thanh tiến độ đọc, khung bình luận — nội dung / hành vi không đổi; chỉ TOC và khung chứa bình
  luận đổi trình bày (FR-039..FR-044); thanh tiến độ đọc và iframe giscus không đổi.
- **Vùng sau bài**: bài liên quan + khu bình luận trong một nền nhạt, tách khỏi thân bài.
- **Nhãn ngôn ngữ code**: tên ngôn ngữ tác giả khai báo cho một code block; thuộc tính trình bày, không phải nội dung.
- **Cửa sổ project**: khung + thanh tiêu đề (`~/work/<slug>`, nút đóng / "← All work") bao chi tiết project; dùng chung cho
  dialog và trang riêng.
- **Dấu trang trí tĩnh**: tiền tố `##`, dấu `>` trích dẫn, dòng lệnh `$ whoami`, đường dẫn `~/work/<slug>` — chỉ để nhìn, ẩn với công nghệ hỗ trợ, không in.
- **Trang mẫu**: trang duyệt nội bộ chứa đủ thành phần thân bài; không là bài viết công khai.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% code block có khai báo ngôn ngữ trong các bài đã build hiển thị nhãn đúng tên khai báo; 0 khối không
  khai báo hiển thị nhãn.
- **SC-002**: Đo trên trang mẫu + 3 bài thật: cỡ chữ, line-height, độ rộng cột đọc của đoạn văn thường khác 0 so với sau
  spec 006; thanh tiến độ đọc, iframe bình luận không có khác biệt thị giác (so ảnh chụp, light + dark, 360 + 1280 px).
- **SC-003**: Kiểm tra khả năng truy cập tự động trên trang mẫu, 1 bài có code, 1 trang chi tiết project, about: 0 lỗi
  critical / serious; 100% cặp màu mới đạt AA ở cả 2 theme; trình đọc màn hình đọc tiêu đề, trích dẫn, code không kèm
  `##`, `>` hay tên nhãn.
- **SC-004**: CLS ≤ 0.1 mobile cache trống cho trang mẫu và about; điểm Lighthouse hiệu năng + khả năng truy cập mobile
  không thấp hơn sau spec 006.
- **SC-005**: CSS tăng ≤ 4 KB gzip; 0 KB JS mới; 0 font mới.
- **SC-006**: So output build trước / sau: 0 thay đổi ở URL, sitemap, redirect, title / description / canonical / JSON-LD;
  nội dung chữ của vùng nội dung và của feed giống hệt (chỉ khác thuộc tính / class); chữ thêm ngoài vùng nội dung đúng
  danh sách của FR-024.
- **SC-007**: Với giảm chuyển động: 0 animation / transition trong vùng nội dung và about; forced colors: 0 bóng cứng; bản in:
  0 bóng, 0 dấu trang trí.
- **SC-008**: 0 trang cuộn ngang ở 320 px (trang mẫu, about, 3 bài có code / bảng dài).
- **SC-009**: Bộ kiểm nhóm arcade chạy trong build: bắt được ít nhất các vi phạm mẫu (lưới / dòng lệnh gõ dần / animation
  trong vùng nội dung hoặc about, kiểu arcade trong danh sách TOC / khu bình luận ngoài phần US7 cho phép, vượt ngân sách CSS, nhãn lọt vào chữ) và chạy sạch
  trên toàn bộ output của 3 site.
- **SC-010**: Trang mẫu được tác giả duyệt (ghi nhận trong tài liệu spec) trước khi merge.
- **SC-011**: 100% trang của blog / work có đúng 1 link về hub trong menu desktop và 1 trong menu mobile, đứng đầu menu, và
  logo dẫn về trang chủ site đó; 100% trang của about có logo dẫn về hub và 0 mục `~` trong menu; header ở 320 px không cuộn
  ngang.
- **SC-012**: 100% project (có ảnh, 1 ảnh, không ảnh) hiển thị cùng khung cửa sổ + thanh tiêu đề ở cả dialog và trang riêng,
  light + dark, 360 + 1280 px; 100% thao tác dialog / carousel hiện có (mở, Esc, Back, bấm nền, focus, ← →) cho kết quả như
  trước spec; kiểm tra khả năng truy cập dialog mở: 0 lỗi critical / serious. (Khu bình luận work bỏ theo FR-048.)
- **SC-013**: 100% bài có TOC hiển thị TOC trong khung widget + tiêu đề mono, 0 mục đánh số, mục đang đọc có vạch trái khi
  cuộn (rail) và cùng khung ở dạng mobile; 100% bài có header viền dưới, chip category / tag arcade; vùng sau bài nền nhạt
  có mặt khi có bài liên quan hoặc bình luận, vắng khi cả hai vắng; thân bài không có khác biệt nền so với US1.
- **SC-014**: Bộ ảnh chụp của US8 (light / dark × 360 / 1280 px): 0 thành phần ngoài vùng nội dung còn kiểu cũ (viền xám bo
  tròn, pill nền trong mờ, link gạch chân trần, nhãn sans in hoa); nút trong thanh cửa sổ cách viền ≥ 6 px; 0 trang work có
  khu bình luận; 0 khối code `linenos` có dòng trống xen kẽ.

## Assumptions

- Spec 006 đã merge vào `main` (PR #21); bộ token / component / font arcade và bộ kiểm nhóm arcade hiện có là nền.
- Phạm vi "nếu hợp lý" cho work: **có** — mô tả project dùng cùng vùng nội dung với bài viết nên áp chung một nguồn kiểu
  (constitution III). Khung dialog, carousel, meta của chi tiết project do US6 lo.
- Dòng lệnh about là **tĩnh** (không gõ dần): about là trang đọc theo FR-010 của spec 006, quy tắc cấm chữ gõ dần ở đó giữ.
- Nhãn ngôn ngữ hiển thị đúng chuỗi tác giả khai báo (chữ thường, ASCII — nằm trong subset font); không có bảng đổi
  tên đẹp (`js` → `JavaScript`). Các khai báo kiểu văn bản thuần (`text`, `plaintext`, `txt`, `none`) coi như không khai báo.
- Chip kỹ năng và card kinh nghiệm about không bấm được nên dùng biến thể tĩnh; nếu bộ component chưa có biến thể tĩnh thì
  thêm vào chính bộ đó (không sao chép).
- Ngân sách +4 KB gzip (nới từ +3 KB khi thêm US6) đo trên file CSS chung sau spec 006 (một file CSS cho 3 site); mốc mới thay mốc của 006 trong bộ kiểm.
- Trang mẫu là trang nội bộ (ví dụ chỉ có ở bản build dev / preview, hoặc được loại khỏi feed, sitemap, danh sách và gắn
  noindex) — chi tiết quyết ở plan.
- Lối về hub: mục menu ở blog / work, logo ở about; footer không thêm link hub (tránh lặp); hub không đổi.
- Chữ trang trí bằng CSS (`##`, `>`, nhãn ngôn ngữ) dùng alt text rỗng của `content` (Chrome 77+, Safari 17.4+,
  Firefox 128+); trình duyệt cũ hơn có thể đọc thêm ký hiệu — chấp nhận (không mất / sai nội dung).
- Không thay đổi constitution: các ràng buộc (WCAG 2.1 AA, dark mode, CLS, DRY, SEO) đều được giữ.

## Dependencies

- Spec 006 `specs/006-arcade-theme-sites` — bộ component arcade dùng chung, token màu nhấn theo site, font mono tự host,
  bộ kiểm nhóm arcade; FR-004 / SC-002 của 006 được spec này sửa đổi có kiểm soát.
- Spec 004 — nguồn gốc ngôn ngữ thiết kế terminal + arcade (hub không đổi).
- Constitution 1.2.0 — II (mobile-first, CWV), III (DRY), IV (SEO không đổi), WCAG 2.1 AA + dark mode.

## Duyệt trang mẫu

- **Ngày**: 2026-12-19
- **Người duyệt**: tác giả blog (phản hồi "duyệt trang mẫu" trong session implement)
- **Trang duyệt**: bài nháp `arcade-reading-sample` (`DRAFTS=true`), light / dark.
- **Chỉnh sửa đã áp**: không — kiểu vùng đọc (khung code + nhãn, `##` / `###`, `>`, link, bảng, ảnh khối) được duyệt nguyên trạng.
- **Ghi nhận ngoài phạm vi**: tác giả đề xuất làm nổi sidebar / TOC và đổi nền header bài — đã đưa vào spec 007 dưới dạng US7 (Clarifications 2026-12-19, FR-039..FR-045).

## Đóng spec (2026-12-20)

### Đã giao (merge vào main)

- **PR #24** `feat/007-arcade-reading-about` — sửa có kiểm soát FR-004 / SC-002 của spec 006 (vùng đọc):
  - **US1 thân bài (nhẹ)**: khung code viền mực + bóng 4 px + nhãn ngôn ngữ mono (bọc `div.code-frame[data-lang]` ở
    tầng markdown `lib/markdown/reading-marks.js`, nhãn vẽ bằng CSS — 0 chữ thêm vào nội dung / feed); tiền tố `##` /
    `###`, trích dẫn `>`, link gạch chân màu nhấn, bảng / ảnh khối có viền; `tabindex` cho mọi `pre`.
  - **US2 about**: chân dung viền + bóng, chip kỹ năng / card kinh nghiệm tĩnh, nút liên hệ, `$ whoami` tĩnh.
  - **US3**: trang mẫu nháp `arcade-reading-sample` (chỉ `DRAFTS=true`), đã duyệt nguyên trạng.
  - **US5 lối về hub**: mục `~` đầu menu blog / work; logo about về `ngoclb.com`.
  - **US6 cửa sổ project**: một khung cho trang + dialog, thanh `~/work/<slug>`, Close trên ray sticky (0 dòng JS đổi).
  - **US7 TOC + quanh bài**: TOC trong `arc-widget` (không số, vạch mục đang đọc, `role="list"`), header bài viền dưới,
    vùng "sau bài" nền nhạt.
  - **US8 rà soát**: bỏ sticky cột thông tin và bình luận trang project work, `.arc-link` cho breadcrumb / "xem thêm",
    bảng tin work, "Live site" meta, 404 cả 3 site, ảnh đại diện bài; sửa dòng trống của code `linenos` (lỗi có từ trước).
  - `verify-arcade`: mốc CSS sau 006, kiểm (9)–(15) + kiểm feed.
- **Kiểm**: `npm test` 304/304; `npm run build` xanh 4 site. CSS 14 404 B gzip (+1 231 B so với mốc 13 173, trần
  + 4 096); 0 JS mới, 0 font mới. Chrome headless 16 trang × light / dark × 320 / 360 / 640 / 1280: 0 cuộn ngang, axe 0
  critical / serious do spec này; reduced-motion / forced-colors / print đạt; Lighthouse mobile CLS 0–0.011, a11y 97–100,
  perf 91–100.

### Chưa làm, theo dõi sau release (không chặn đóng spec)

Phần kiểm tự động của các task dưới đã đạt (ghi trong `tasks.md`); chỉ còn phần kiểm tay. Cột "Khi" là gợi ý.

| Task | Việc | Khi |
|------|------|-----|
| T016 | So typography đoạn thường / TOC / khung giscus với `main` trước 007; đánh giá bằng mắt trang mẫu + 3 bài thật | sớm |
| T021 | About: hover chip / card không nhúc nhích (xem mắt); so JSON-LD, `<title>`, meta, link CV với `main` trước 007 | sớm |
| T032 | Work: phím ← → carousel; project 1 ảnh / không ảnh ở 360 / 768 / 1280 | sớm |
| T038 | VoiceOver / NVDA đọc mục hub `~` là "ngoclb.com"; Voice Control "Click ngoclb.com" | khi kiểm a11y tay (gộp T049 của 006) |
| T052 | VoiceOver đọc TOC là danh sách; ghi kết quả vào bảng "Mốc" (SC-013) | khi kiểm a11y tay (gộp T049 của 006) |
| — | Lỗi axe có từ trước (ngoài spec): tương phản `.highlight-line` ở dark; `<a>` rỗng trong heading bài `console-delight` | sau |
