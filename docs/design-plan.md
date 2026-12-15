# NexTask — Design plan (bản làm lại giao diện)

Tài liệu này là kế hoạch thiết kế đã đối chiếu với brief, dùng làm căn cứ cho phần code trong `apps/web`.
Không có thay đổi nào ở API, Socket.IO event hay `packages/contracts`.

## 1. Hiện trạng các màn hình (trước khi làm lại)

| Màn hình | Route | Thành phần chính |
| --- | --- | --- |
| Đăng nhập / Đăng ký | `/login`, `/register` | `AuthForm` một cột, card trắng giữa nền xám; chưa có nội dung giới thiệu sản phẩm. |
| Danh sách board | `/` | Header + `AuthHeader`, danh sách card bo tròn, form tạo board ở cột phải; chưa có trạng thái rỗng mời gọi hành động rõ ràng. |
| Board | `/boards/[boardId]` | Header mỏng, whiteboard tldraw cao 62vh, bên dưới là panel 440px với 3 tab Kanban / Hoạt động / Báo cáo; Kanban là các cột bo tròn, thẻ card trắng; chữ Anh–Việt lẫn lộn (Promote, Demote, Undo, Fit, Due date, Labels…). |
| Nhận lời mời | `/invitations/[token]` | Card trắng đơn giản, 3 trạng thái: đang kiểm tra, chưa đăng nhập, đã đăng nhập. |
| Trạng thái hệ thống | `/health` | Trang phụ, được link từ `AuthHeader`; giữ nguyên chức năng, chỉ đồng bộ token màu. |

Chức năng đang có và **giữ nguyên**: đăng ký/đăng nhập/đăng xuất, tạo & mở board, whiteboard tldraw (note, frame, kéo, zoom, lưu), chọn & chuyển ghi chú thành task (đơn và hàng loạt), đưa task về bảng trắng, hoàn tác, Kanban kéo thả (cột tùy chỉnh, nhãn, ưu tiên, hạn, người phụ trách), tìm kiếm/lọc, phân trang task, dot voting, hoạt động, báo cáo, mời thành viên, presence realtime, đồng bộ realtime giữa các tab.

## 2. Design plan

### 2.1. Ý tưởng

**“Bàn retro”**: giao diện được lấy chất liệu từ buổi retro thật — bảng trắng vôi nhạt, giấy note vàng, thẻ Kanban như thẻ chỉ mục, bút dạ quang xanh cho điểm nhấn. Không có nền gradient, không có lưới card bo góc đồng loạt. Độ bo góc thay đổi theo vật liệu: thẻ task và giấy note gần như vuông (4–7px), panel 10–14px, nhãn dạng viên thuốc chỉ dùng cho trạng thái có thật (ưu tiên, đếm số).

Bảng màu Start / Stop / Continue **chỉ xuất hiện khi mang thông tin**: nút/chip hành động, cột hoàn thành, ưu tiên Khẩn cấp (Stop đỏ), ưu tiên Trung bình (Continue xanh), trạng thái đã chuyển thành task (Start xanh lá). Không dùng ba màu này làm nền trang trí.

### 2.2. Bảng màu

| Tên | Light | Dark | Vai trò |
| --- | --- | --- | --- |
| Bảng vôi (`board`) | `#EDF0EB` | `#0D151B` | Nền trang, khoảng đệm quanh các pane. |
| Giấy (`surface`) | `#FFFFFF` | `#16212A` | Mặt panel, thẻ Kanban, dialog, ô nhập. |
| Giấy phụ (`surface-2`) | `#F6F8F4` | `#1C2A34` | Cột Kanban, hàng phụ, trạng thái hover. |
| Mực (`ink`) | `#16242D` | `#EAF0F2` | Chữ chính và nền nút chính (đảo màu ở dark mode). |
| Mực loãng (`ink-2` / `ink-3`) | `#46565F` / `#5F6E77` | `#B3C1C9` / `#8C9DA7` | Chữ phụ, chữ mờ; đều đạt tương phản ≥ 4.5:1 trên nền giấy. |
| Đường kẻ (`line` / `line-strong`) | `#D6DED8` / `#A9B7AF` | `#2A3A45` / `#4E6470` | Viền mảnh, đường chia, viền hover. |
| Start (`start`) | `#17694A` | `#5FCB97` | Đã chuyển thành task, cột hoàn thành, ghi chú đã promote. |
| Stop (`stop`) | `#B93131` | `#F2867F` | Ưu tiên Khẩn cấp, quá hạn, hành động đưa về bảng trắng / hoàn tác, lỗi. |
| Continue (`continue`) | `#1F5FBF` | `#7FB0F5` | Ưu tiên Trung bình, liên kết & hành động Sửa/Hoàn tác nhẹ. |
| Note (`note` / `note-paper` / `note-ink`) | `#F5CE4B` / `#F7DA72` / `#35290A` | giữ nguyên | Giấy note, khoảnh khắc Promote, thẻ tạo board, chấm phiếu. |
| Hổ phách (`high`) | `#935700` | `#F0B24A` | Ưu tiên Cao, cảnh báo bộ lọc. |
| Focus (`focus`) | `#155FD1` | `#7DB2FF` | Viền focus bàn phím, vùng thả kéo. |

Tương phản được kiểm tra cho các cặp chữ/nền chính (chữ trên `surface`, `board`, `surface-2`, chữ trắng trên nút `start`/`stop`/`continue`, chữ mực trên giấy note).

### 2.3. Font và vai trò

| Font | Vai trò | Tiếng Việt |
| --- | --- | --- |
| **Bricolage Grotesque** (600–700) | Tiêu đề màn hình, tên board, tên cột Kanban, tiêu đề dialog. Nét hơi “vẽ tay”, tạo cá tính mà vẫn đọc nhanh ở cỡ nhỏ. | Có đủ subset `vietnamese` (đã kiểm tra trên Google Fonts). |
| **Be Vietnam Pro** (400–600) | Toàn bộ chữ giao diện: nút, nhãn, thẻ task, mô tả, thông báo. Thiết kế riêng cho tiếng Việt, dấu đẹp ở cỡ 11–14px. | Có đủ subset `vietnamese`. |
| **Patrick Hand** (400) | Chỉ chữ nằm *trên giấy note*: note trong bản demo Promote, note bay khi Promote, trích note trong dialog và báo cáo, ô đặt tên board. | Có đủ subset `vietnamese`. |

Tất cả tải bằng `next/font/google` với `subsets: ['vietnamese']`, `display: 'swap'`.
Cỡ chữ: tiêu đề trang 30–40px; tên board trên header 18px; tên cột 13.5px; thẻ task 13.5px; metadata 11–12px. Không dùng chữ in hoa tách chữ (tracking) cho nhãn.

### 2.4. Bố cục

Nguyên tắc: **căn trái**, nhịp dọc thoáng ở trang danh sách, dày ở Kanban; đường kẻ mảnh thay cho bóng đổ; bóng chỉ xuất hiện khi thẻ được nhấc lên (kéo thả, note bay).

#### Màn hình danh sách board (`/`)

```
+----------------------------------------------------------------------+
| [logo] NexTask                          [Sáng/Tối] [Tên] [Đăng xuất] |
|                                                                      |
| Board của bạn                                                        |
| Mỗi board là một buổi retro: viết ý tưởng, bỏ phiếu, chuyển thành   |
| task trên Kanban.                                                    |
|                                                                      |
| Các board gần đây · 2 board        +------------------------------+  |
| +--------------------------------+ | GIẤY NOTE VÀNG               |  |
| | [▮▮▮▮▮]  NexTask Demo Retro  → | | Tạo board mới                |  |
| |         5 cột · Cập nhật ...   | | Board có sẵn bảng trắng,     |  |
| |         [Chủ board]            | | 5 cột Kanban và bỏ phiếu.    |  |
| +--------------------------------+ |                              |  |
| +--------------------------------+ | Retro Sprint 12___________   |  |
| | [▮▮▮▮▮]  Sprint 12           → | | [        Tạo board        ]  |  |
| +--------------------------------+ +------------------------------+  |
+----------------------------------------------------------------------+
```

- Mỗi board là một **hàng** có “sơ đồ cột thu nhỏ” (mini-map) thể hiện đúng số cột và cột hoàn thành màu Start — thông tin thật, không phải trang trí.
- Form tạo board là một tờ giấy note vàng dán bên cạnh; ô nhập viết bằng font tay.
- Trạng thái rỗng: lời mời hành động + nút nhảy tới ô đặt tên.

#### Màn hình board (`/boards/[boardId]`) — desktop ≥ 1024px

```
+------------------------------------------------------------------------------------+
| ← DS board | NexTask Demo Retro              (A)(B)(C) 3 người • [Mời] [Đổi tên]    |
|              12 ghi chú · 3 frame · 8 task              [Quản lý cột] [Cài đặt] [Out]|
+---------------------------------------------+--------------------------------------+
| [Chọn][Kéo bàn][Ghi chú][Khung] ● ● ● ● - + | [Kanban] [Hoạt động] [Báo cáo]       |
| [Vừa khung] [Lưu] Đã lưu                    +--------------------------------------+
|                                             | Tìm task...                          |
|        KHUNG START   KHUNG STOP   CONTINUE  | [Mọi người ▾] [Mọi ưu tiên ▾] [Xóa]  |
|        +---------+  +---------+  +--------+ +--------------------------------------+
|        | note ✓  |  | note    |  | note   | | Cần làm 2 + | Đang làm 1 +          |
|        | note    |  | note    |  | note   | | +---------+ | +---------+           |
|        +---------+  +---------+  +--------+ | |▌Khẩn cấp| | |▌Cao  Hạn|           |
|                                             | | Tiêu đề | | | Tiêu đề |           |
| (con trỏ người khác: ● Tên)                 | | nhãn    | | | nhãn    |           |
|                                             | | (A) Tên | | | (B) Tên |           |
| +-----------------------------+             | | Sửa  Về | | | Sửa  Về |           |
| | Ghi chú đang chọn           |             | +---------+ | +---------+           |
| | "Chốt scope trong ngày"     |             |   Thả thẻ   |   (cuộn ngang →)      |
| | [ Chuyển thành task ]       |             +--------------------------------------+
| | ● 3 phiếu · Bạn 2/5  [Bỏ phiếu]                                             |
| +-----------------------------+                                                    |
+------------------------------------------------------------------------------------+
```

- Whiteboard và panel công việc nằm **cạnh nhau**, mỗi bên tự cuộn; Kanban rộng ~40vw (380–500px) nên thấy gần 2 cột và cuộn ngang để xem tiếp. Cột rộng cố định 212–228px để thẻ đủ chỗ thở.
- Thẻ Kanban: gạch màu ưu tiên bên trái + nhãn ưu tiên góc trên trái, hạn ở góc trên phải (“Quá hạn 2 ngày”, “Hạn hôm nay”, “Hạn 20/12”), tiêu đề, nhãn, chân thẻ gồm người phụ trách + “Sửa” + “Về bảng trắng”. Mọi thông tin quét theo hình chữ Z, không cần mở thẻ.
- Presence: chấm xanh kết nối + cụm avatar chữ cái đầu viền theo màu người dùng, bấm vào mở danh sách “Đang ở trên board”. Con trỏ người khác trên bảng là chấm màu + tên.

#### Tablet / điện thoại (< 1024px)

```
+--------------------------------------+
| ← DS | Tên board                     |
| 12 ghi chú · 3 frame · 8 task        |
| (A)(B)(C)  [Mời][Đổi tên][Cột][Cài đặt]|
+--------------------------------------+
| [Bảng trắng] [Kanban] [Hoạt động] [Báo cáo] |
+--------------------------------------+
|                                      |
|   pane đang chọn chiếm hết chiều cao  |
|   (bảng trắng hoặc panel Kanban)     |
|                                      |
+--------------------------------------+
```

- Một thanh chuyển khu vực 4 mục; chỉ pane đang chọn hiển thị. Bảng trắng **không bị unmount** khi chuyển sang Kanban (ẩn bằng CSS) để giữ nguyên phiên tldraw.
- Sau khi Promote ở màn hẹp: note bay về tab “Kanban”, panel tự mở và thẻ mới được tô sáng.

### 2.5. Nguyên tắc riêng của NexTask

1. **Một chuyển động duy nhất — Promote.** Note giấy vàng bay theo đường vòng từ bảng trắng sang thẻ Kanban (WAAPI, ~720ms), chạm đất thì thẻ sáng viền vàng và tự tắt. Mọi thứ khác chỉ đổi màu/viền tức thời; không fade-slide khi cuộn, không nảy lên khi hover. Tôn trọng `prefers-reduced-motion`: bỏ bay, chuyển trạng thái ngay và chỉ tô sáng tĩnh.
2. **Bảng trắng luôn là “bảng trắng”.** Ở dark mode, canvas tldraw vẫn sáng (override biến `--tl-color-*` trong phạm vi `.nex-whiteboard`) để giấy note và nét vẽ giữ đúng màu; phần vỏ thì tối.
3. **Từ vựng nhất quán.** “Ghi chú” (note), “Bảng trắng” (whiteboard), “Khung” (frame), “Cột”, “Thẻ / task”, “Chuyển thành task” (Promote), “Về bảng trắng” (Demote), “Bỏ phiếu / Rút phiếu”, “Hoàn tác”. Nút nói rõ kết quả; trạng thái rỗng là lời mời; lỗi nói cách sửa.
4. **Thông tin có thật mới có màu.** Start/Stop/Continue là tín hiệu chức năng; không dùng làm dải màu trang trí hay nền gradient.
5. **Tương phản & bàn phím trước.** Viền focus 2px màu `focus` cho mọi phần tử tương tác; `field` có ring rõ; dialog trap Tab, Esc đóng, trả focus về nơi mở; kéo thả Kanban vẫn dùng chuột/cảm ứng như cũ, các nút Sửa / Về bảng trắng luôn hiện để bàn phím và màn hình cảm ứng dùng được.

## 3. Đối chiếu plan với brief — những gì đã thay so với mặc định SaaS

| Mẫu SaaS mặc định dễ mắc | Thay bằng | Lý do |
| --- | --- | --- |
| Mọi khối là card bo tròn `rounded-2xl` + cùng một bóng xám | Hàng board, thẻ task và giấy note gần vuông (4–7px) với viền 1px; panel 10–14px; bóng chỉ khi thẻ được nhấc lên (kéo, bay) | Phân cấp bằng vật liệu: giấy mỏng, thẻ chỉ mục, panel là mặt bàn. |
| Danh sách board = lưới card giống nhau | Danh sách hàng ngang có mini-map cột thật + tờ giấy note tạo board | Mỗi hàng mang thông tin riêng của board; điểm nhấn là tờ giấy note, không phải card thứ N. |
| Hero số lớn + gradient tím-xanh | Màn đăng nhập mở bằng bản demo Promote tương tác ngay trên board mẫu thu nhỏ | Mở đầu bằng chính thao tác đặc trưng của sản phẩm. |
| Nhãn VIẾT HOA tách chữ (tracking) trên tiêu đề | Bỏ toàn bộ eyebrow/kicker viết hoa; tiêu đề dùng Bricolage Grotesque, câu chữ thường | Chữ trang trí không giúp ích gì; giữ dấu tiếng Việt dễ đọc. |
| Đánh số 01/02/03 | Không đánh số ở báo cáo/hoạt động; số thứ tự chỉ còn ở danh sách cột (nơi thứ tự thật sự có nghĩa) | Tránh trang trí giả trình tự. |
| Màu Start/Stop/Continue làm dải màu/nền trang trí | Chỉ dùng cho tín hiệu chức năng: đã thành task, cột hoàn thành, ưu tiên, hành động nguy hiểm/nhẹ | Màu là thông tin. |
| Nhiều hiệu ứng rải rác (fade-in từng khối, hover nảy thẻ) | Một khoảnh khắc Promote; còn lại chuyển màu tức thời | Giữ sức nặng cho khoảnh khắc đặc trưng. |
| Kanban là phụ lục dưới whiteboard, thẻ nhiều chip viên thuốc | Board desktop hai pane cạnh nhau; thẻ có gạch ưu tiên + hạn ở hàng đầu, chân thẻ gọn | Kanban dày nhưng quét nhanh; thao tác Promote nhìn thấy đích đến ngay. |
| Nút “Gửi”, chữ Anh–Việt lẫn lộn | Toàn bộ tiếng Việt, nút nói rõ hành động; lỗi kèm cách sửa; trạng thái rỗng mời hành động | Đúng ngôn ngữ người dùng và giúp tự phục hồi khi lỗi. |

## 4. Ghi chú kỹ thuật

- Chỉ sửa trong `apps/web` (và tài liệu này). Không đổi API, Socket.IO event, schema `packages/contracts`.
- Tailwind CSS 4: token khai báo trong `app/globals.css` bằng CSS variables + `@theme inline`, dark mode bằng class `.dark` trên `<html>` (mặc định theo `prefers-color-scheme`, lưu lựa chọn vào `localStorage`).
- tldraw: giữ nguyên `<Tldraw hideUi onMount … />` và toàn bộ luồng đồng bộ; chỉ thêm class phạm vi `.nex-whiteboard` + override biến CSS, và thay giao diện thanh công cụ / thẻ chọn ghi chú bao quanh.
- Kéo thả Kanban: giữ nguyên HTML5 drag & drop và các `data-column-id` / `data-task-id` / `aria-label` cột để không vỡ hành vi và kiểm thử hiện có.
- Tương thích kiểm thử hiện có (`e2e/mvp-smoke.spec.ts`): vẫn có nhãn `Email`, `Mật khẩu`, nút `Đăng nhập`, tiêu đề `Board của bạn`, liên kết chứa tên board, heading tên board, dòng thống kê chứa `3 frame`, region theo tên cột, nút `Cài đặt`, heading `Quy tắc board`, nút `Đóng`, nút `Báo cáo`, heading `Báo cáo`.
- Dark mode: có nút chuyển ở màn đăng nhập, danh sách board, trang lời mời; màu bảng trắng giữ sáng.
- Tên token thực tế trong `globals.css`: `go` (Start/đã thành task/thành công), `halt` (Stop/nguy hiểm/mất kết nối), `keep` (Continue/nút sửa), `on-go`/`on-halt`, `note`/`note-paper`. Biến gốc vẫn đặt `--c-start`, `--c-stop`, `--c-continue`.
- Chuyển động: `PromoteFlight` dùng WAAPI ~720ms khi Promote; màn đăng nhập có `PromoteDemo` cùng kiểu; `prefers-reduced-motion` bỏ qua bay và đổi trạng thái ngay.
- Màn < 1024px: thanh chuyển 4 mục (Bảng trắng / Kanban / Hoạt động / Báo cáo); panel ẩn/hiện bằng CSS (`hidden`/`block lg:*`) để canvas tldraw không bị unmount và giữ đúng kích thước khi quay lại.
- Split desktop ≥ 1024px: thanh chia dọc giữa bảng trắng và panel công việc (`role="separator"`, `aria-orientation="vertical"`), kéo chuột/cảm ứng để đổi độ rộng ngang; phím ←/→ (Shift: 80px), Home/End chạm giới hạn, Enter hoặc nhấp đúp về mặc định; độ rộng panel được lưu trong `localStorage` (`nextask-aside-width`) và clamp để panel ≥ 320px, bảng trắng ≥ 380px.
- Bật/tắt bảng trắng: nút “Ẩn bảng trắng / Hiện bảng trắng” trên header cho mọi thành viên; khi tắt, bảng trắng chỉ bị ẩn bằng CSS (canvas không unmount), thanh chia và mục “Bảng trắng” ở mobile switcher biến mất, panel công việc chiếm toàn bộ chiều ngang; khi bật lại, độ rộng split đã lưu được khôi phục. Trạng thái lưu trong `localStorage` (`nextask-whiteboard-visible`).
- Kiểm chứng cục bộ (dev server + Chrome có sẵn qua Playwright): `e2e/mvp-smoke.spec.ts` pass; đã kiểm tra thủ công 390px, 768px, 1024px, 1440px, dark mode, focus trap + Esc trả focus, popover presence, demo Promote ở login, hiệu ứng bay + viền thẻ đích `.promote-landed`, và ẩn/hiện lại canvas trên mobile.
- Trang “Nhiệm vụ của tôi” (`/my-tasks`): lối vào từ header trang chủ và header board; lấy danh sách board người dùng tham gia, tải toàn bộ task của từng board rồi chỉ hiển thị thẻ có `assigneeId` là người đang đăng nhập. Lọc tìm kiếm (bỏ dấu tiếng Việt, theo tiêu đề/mô tả/nhãn), ưu tiên và board chạy ngay trên dữ liệu đã tải, không gọi lại API. Kéo thả đổi cột/thứ tự dùng `beforeTaskId` tính từ danh sách đầy đủ của board nên thẻ của người khác hoặc thẻ đang bị bộ lọc ẩn vẫn giữ nguyên thứ tự tương đối; nếu board chưa tải hết task thì khóa kéo thả. Thẻ mở lại được dialog sửa task; xung đột phiên bản/thứ tự tự tải lại board đó và báo cho người dùng. Cột rộng 240px để vừa đủ 5 cột ở desktop 1440px, cuộn ngang khi nhiều cột hơn.
