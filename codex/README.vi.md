# zcar-statusline cho Codex CLI (thử nghiệm)

[한국어](README.md) | [English](README.en.md) | [日本語](README.ja.md) | [简体中文](README.zh.md) | [Español](README.es.md) | [Português](README.pt.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | **Tiếng Việt**

Một máy chủ MCP hiển thị ánh đèn chuyển động, tốc độ token và thông tin phiên trong dòng trạng thái tùy chỉnh của Codex CLI.
Thay cho đèn quét, bạn cũng có thể chọn ô tô gắn đèn quét ở mũi xe, lửa trại hoặc nến.
Dòng trạng thái tùy chỉnh vẫn là tính năng thử nghiệm của Codex nên giao diện có thể thay đổi.

| Ô tô `$zcar car` hoặc `$zcar kitt` |
| :---: |
| ![Dòng trạng thái ba hàng trong Codex CLI với ô tô gắn đèn quét](../images/codex-car.png) |

## Cài đặt

Cần Codex CLI 0.173 trở lên và Node.js 22.18 trở lên.

```
codex features enable tui_extensions_statusline
codex plugin marketplace add stepanowon/zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

Khởi động lại Codex, rồi chọn `/statusline` → **Choose a status line provider** → **zcar statusline**.

### Cập nhật

Chạy lệnh sau từ terminal, rồi thoát Codex và mở lại. Cài đặt của bạn được giữ nguyên.

```
codex plugin marketplace upgrade zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

## Cấu hình

Gõ `$zcar` trong Codex, chọn skill zcar trong danh sách rồi viết tiếp nội dung muốn đổi. Nếu không viết gì thêm, màn hình cài đặt mở trong cửa sổ mới: di chuyển bằng ↑/↓, thay đổi bằng phím cách và ←/→, mỗi thay đổi được lưu ngay. Cửa sổ chỉ mở trên Windows; trên macOS và Linux, bạn sẽ nhận được lệnh để chạy trong terminal.

| Nhập | Tác dụng |
| --- | --- |
| `$zcar` | Mở màn hình cài đặt trong cửa sổ mới |
| `$zcar owl`, `$zcar kitt` … | Chọn hình |
| `$zcar sign một / hai` | Hiện chữ của riêng bạn trên bảng chữ, một hoặc hai dòng |
| `$zcar model effort branch / context 5h week` | Chọn các mục |
| `$zcar color amber blue`, `$zcar color off` | Chọn hai màu nền, hoặc tắt |
| `$zcar off` | Tắt mọi mục |
| `$zcar default` | Đưa các mục về cấu hình đề xuất |

Dấu `/` bắt đầu một dòng mới, và thay đổi sẽ hiện ra sau khoảng một giây.

Đây là một skill vì plugin Codex không thể thêm lệnh gạch chéo như `/zcar`. Mô hình chạy lệnh cài đặt thay bạn nên tốn một ít token, và Codex có thể xin phép ghi tệp cài đặt nằm ngoài thư mục làm việc.

| Mục | Hiển thị |
| --- | --- |
| `model` | Mô hình |
| `effort` | Mức suy luận |
| `context` | Lượng ngữ cảnh đã dùng và tỷ lệ của nó |
| `branch` | Nhánh Git |
| `diff` | Số dòng thêm và xóa chưa commit |
| `5h` | Mức dùng hạn mức 5 giờ |
| `5h-reset` | Thời gian còn lại đến khi hạn mức 5 giờ được đặt lại |
| `5h-pace` | Mức sử dụng 5 giờ sẽ đi đến đâu: thời gian đến khi dùng hết nếu trước lúc đặt lại, nếu không thì mức sử dụng lúc đặt lại |
| `week` | Mức dùng hạn mức tuần |
| `week-reset` | Thời gian còn lại đến khi hạn mức tuần được đặt lại |
| `week-pace` | Mức sử dụng tuần sẽ đi đến đâu, theo cùng cách |
| `cwd` | Thư mục làm việc |
| `tokens` | Token đầu vào, đầu ra và bộ nhớ đệm |
| `cache-hit` | Tỷ lệ trúng bộ nhớ đệm |
| `duration` | Thời gian kể từ khi tạo cuộc trò chuyện |
| `version` | Phiên bản Codex |

- Các mục: dấu `/` bắt đầu một dòng mới, tối đa bốn dòng. Codex chỉ hiện tối đa ba hàng của dòng trạng thái, vì vậy các mục ở dòng thứ ba và thứ tư nằm tiếp sau chi phí. `off` chỉ hiện ánh đèn, token và chi phí.
- Màu: hai màu khác nhau, hoặc `off`. `cyan teal amber blue purple pink`
- Ánh sáng: `scanner` (mặc định), `fire` (lửa trại) hoặc `candle` (nến). Lửa trại và nến chiếm ba hàng bên trái, các mục ở hàng 1–2 bên phải, còn token và chi phí ở hàng 3. `wave` (sóng biển), `rocket` (tên lửa), `penguin` (chim cánh cụt), `cat` (mèo), `puppy` (cún con), `owl` (cú mèo), `coffee` (cà phê), `fish` (bể cá), `train` (tàu hỏa), `sebae` / `bow` (lạy mừng năm mới), `hourglass` (đồng hồ cát), `volcano` (núi lửa), `ecg` (điện tâm đồ), `battery` (pin), `weather` (thời tiết), `sheep` (cừu đỏ): chúng cũng chiếm ba hàng bên trái. `kitt` / `car` (ô tô gắn đèn quét ở mũi xe) cũng chiếm ba hàng bên trái.
- `$zcar sign một / hai`: hiện chữ của riêng bạn trên bảng, một hoặc hai dòng, mỗi dòng tối đa 30 cột.
- Các mục mà Codex không gửi giá trị sẽ hiện `0` hoặc `--`.
- Nếu Git cũ hơn 2.26 thì `diff` không hiển thị: trước khi đọc diff, zcar đọc cấu hình Git, việc này cần Git 2.26 trở lên.
- Git không chạy lệnh nào do thư mục đặt ra. `branch` và `diff` chạy `git` trong thư mục làm việc vài giây một lần. Một thư mục đi kèm `.git` riêng, chẳng hạn được giải nén từ tệp nén, có thể ghi trong cấu hình những lệnh mà `git diff` sẽ chạy: `core.fsmonitor`, hoặc `clean` hay `process` của một bộ lọc. zcar tắt chúng đi. Các bộ lọc trong cấu hình Git của chính bạn, như của Git LFS, vẫn hoạt động; thay đổi ở các tệp chịu bộ lọc do thư mục đặt ra được đếm khi không qua bộ lọc, và thay đổi bên trong submodule không được đếm. Đã sửa ở 0.2.4. Từ 0.3.1, `git diff` cũng không còn tải các đối tượng bị thiếu từ remote do thư mục chỉ định, việc có thể chạy `core.sshCommand` của nó, và trên Windows, tệp `git.exe` nằm trong thư mục không còn được chạy thay cho Git. Nếu bạn đang dùng phiên bản cũ hơn, hãy lấy phiên bản mới như hướng dẫn ở trên.

### Không dùng màu

Trong terminal có đặt `NO_COLOR`, các mục được ngăn cách bằng `|` thay cho màu nền, và độ sáng của đèn quét được vẽ bằng ký tự đậm nhạt (`·░▒▓█`). Các ánh sáng khác được vẽ bằng ASCII art; đèn quét trên ô tô cũng dùng ký tự đậm nhạt.

## Khác biệt so với bản cho Claude Code

- Codex vẽ lại dòng trạng thái khoảng mỗi giây một lần, nên ánh đèn không trôi mượt mà nhảy bốn ô mỗi giây. Khoảng thời gian này do Codex cố định nên không thể vẽ thường xuyên hơn. Tốc độ không đổi, và ánh đèn chỉ di chuyển khi đang dùng token. Lửa trại và nến cũng đổi hình mỗi giây một lần.
- Codex chỉ hiện tối đa ba hàng của dòng trạng thái, nên lửa trại và nến vốn cao bốn hàng sẽ được vẽ cao ba hàng.
- Token mỗi giây được tính từ lượng tổng token tăng thêm trong năm giây gần nhất. Lượt đọc bộ nhớ đệm không được tính.
- `duration` được đo từ lúc tạo luồng, nên một luồng được mở lại sẽ hiện thời gian dài.
- Không có `turns`, `week-opus`, `week-sonnet`, `week-fable`. Màn hình cài đặt mở trong cửa sổ riêng, không nằm trong Codex.
- Chi phí chỉ hiện khi Codex cung cấp giá trị.
- Đèn chuyển sang màu tím khi ngữ cảnh đạt 85% cửa sổ, vì Codex không cho biết khi nào nó nén. Màu cho lời nhắc đang chờ, công cụ đang chạy và lượt đã kết thúc chỉ có ở bản cho Claude Code. Cũng vì vậy, trạng thái phiên, luôn hiện trước `tok/s`, chỉ gồm `ctx full`, `working` và `idle`.

## Phát triển

```
node --test codex/tests/check.mjs          # kiểm thử
npm --prefix codex install                 # cài công cụ kiểm tra kiểu (một lần)
npm --prefix codex run types               # kiểm tra kiểu
codex plugin marketplace add ./            # thêm bản clone làm marketplace
codex plugin add zcar-statusline@zcar-statusline
```

Khi cài đặt, các tệp được sao chép vào bộ nhớ đệm của Codex, nên sau khi sửa hãy tăng phiên bản trong `.codex-plugin/plugin.json` rồi cài lại.

## Gỡ cài đặt

Chọn một nhà cung cấp khác trong `/statusline`, rồi chạy:

```
codex plugin remove zcar-statusline@zcar-statusline
codex plugin marketplace remove zcar-statusline
```

`~/.codex/zcar.json` vẫn được giữ lại; hãy xóa nếu không cần nữa.
