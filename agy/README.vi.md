# zcar-statusline cho Antigravity CLI (thử nghiệm)

[한국어](README.md) | [English](README.en.md) | [日本語](README.ja.md) | [简体中文](README.zh.md) | [Español](README.es.md) | [Português](README.pt.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | **Tiếng Việt**

Hiện một hình chuyển động khi token được dùng, tốc độ token và thông tin phiên trên bốn hàng của dòng trạng thái Antigravity CLI (`agy`). Đây vẫn là bản thử nghiệm và có thể thay đổi.

```
         ZZZ    Gemini Helium (High)  effort high
 ▄     ▄        ctx 0/1.05M 0%  week 13%
 █▂▂█▂▂██▄█▄▄   ~/project  git main
 ▀██▄███▄▄▄▄▄▀  idle           0 tok/s  total 0 tok  v1.6.4
```

## Cài đặt

Cần Antigravity CLI 1.6.2 trở lên (đã thử trên 1.6.4), Node.js 22.18 trở lên và Git.

Cài plugin từ terminal.

```
agy plugin install https://github.com/stepanowon/zcar-statusline
```

Sau đó khởi động lại `agy` và bật dòng trạng thái. Chỉ cần làm một lần, vì plugin không thể tự đặt dòng trạng thái.

```
/zcar-statusline:agy:zcar on
```

**Sau khi chạy lệnh, hãy thoát `agy` rồi mở lại** để dòng trạng thái hiện ra.

`/zcar-statusline:agy:zcar on` đặt dòng trạng thái trong `~/.gemini/antigravity-cli/settings.json`. Nếu bạn đang dùng dòng trạng thái khác, nó được giữ nguyên và bạn sẽ được báo trước.

### Cập nhật

Chạy lệnh sau từ terminal, rồi thoát `agy` và mở lại. Cài đặt của bạn được giữ nguyên.

```
agy plugin install https://github.com/stepanowon/zcar-statusline
```

### Không dùng plugin

```
git clone https://github.com/stepanowon/zcar-statusline.git
node zcar-statusline/agy/zcar.mjs install
```

Bạn cũng có thể chạy từ bản sao của kho mã. Chạy `/skills reload`, rồi `/zcar on`. Nếu chuyển bản sao đi nơi khác, hãy làm lại cả hai bước. Đừng cài cùng lúc với plugin.

## Cài đặt hiển thị

| Nhập | Tác dụng |
| --- | --- |
| `/zcar-statusline:agy:zcar on` | Bật dòng trạng thái |
| `/zcar` | Mở màn hình cài đặt trong cửa sổ mới |
| `/zcar cat`, `/zcar kitt` … | Chọn hình |
| `/zcar sign một / hai` | Hiện chữ của riêng bạn trên bảng chữ, một hoặc hai dòng |
| `/zcar model effort / context week` | Chọn các mục. Dấu `/` bắt đầu dòng mới, tối đa bốn dòng; dòng thứ tư nằm tiếp sau chi phí |
| `/zcar color amber blue`, `/zcar color off` | Chọn hai màu nền, hoặc tắt |
| `/zcar off` | Tắt mọi mục |
| `/zcar default` | Đưa tất cả về mặc định |
| `/zcar remove` | Gỡ dòng trạng thái khỏi cài đặt |

Các hình: `scanner` `kitt` (`car`) `fire` `candle` `wave` `rocket` `penguin` `cat` `puppy` `owl` `coffee` `fish` `train` `sebae` (`bow`) `hourglass` `volcano` `ecg` `battery` `weather` `sheep` `sign`. Mặc định là `cat`.

| Mục | Nội dung |
| --- | --- |
| `model` | Mô hình |
| `effort` | Mức suy luận |
| `context` | Lượng ngữ cảnh đã dùng và tỷ lệ của nó |
| `branch` | Nhánh Git |
| `diff` | Số dòng thêm và xóa chưa commit |
| `week` | Mức dùng hạn mức tuần |
| `week-reset` | Thời gian còn lại đến khi hạn mức tuần được đặt lại |
| `week-pace` | Dự báo mức dùng tuần: thời gian đến khi dùng hết nếu trước lúc đặt lại, nếu không thì mức dùng tại lúc đặt lại |
| `cwd` | Thư mục làm việc |
| `cache-hit` | Tỷ lệ trúng bộ nhớ đệm |
| `version` | Phiên bản Antigravity CLI |

`/zcar` là một skill: mô hình chạy lệnh cài đặt thay bạn nên tốn một ít token, và `agy` có thể xin phép. Cài đặt được lưu trong `~/.gemini/antigravity-cli/zcar.json` và hiện ra ở lần cập nhật dòng trạng thái tiếp theo.

### Màn hình cài đặt

Khi mở từ terminal, nó không dùng mô hình nào. Cửa sổ mới tự mở trên Windows và macOS; trên Linux hãy dùng lệnh này.

```
node "$HOME/.gemini/config/plugins/zcar-statusline/agy/zcar.mjs" ui
```

| Phím | Tác dụng |
| --- | --- |
| ↑ ↓ | Di chuyển |
| Space | Chuyển dòng cho một mục (tắt → 1 → 2 → 3 → 4), nhấn nút, nhập chữ cho bảng |
| ← → | Đổi hình và màu, đổi thứ tự một mục |
| Esc | Đóng |

Mỗi thay đổi được lưu ngay. Các con số trong phần xem trước chỉ là ví dụ.

## Khác với phiên bản cho Claude Code

- `agy` chỉ cập nhật dòng trạng thái khi trạng thái của nó thay đổi và không có cài đặt để cập nhật định kỳ. Hình chuyển sang tư thế tiếp theo ở mỗi lần cập nhật và đứng yên giữa các lần đó. Chữ trên bảng không di chuyển, để không bao giờ dừng lại khi đang bị cắt.
- `tok/s` chỉ tính số token đầu ra tăng thêm trong năm giây gần nhất. `total` là tổng đầu vào và đầu ra mà `agy` gửi.
- Ngữ cảnh được tính theo giới hạn mà `agy` dùng để tính tỷ lệ, chẳng hạn `512K`, nhỏ hơn cửa sổ đầy đủ của mô hình.
- Giới hạn tuần chỉ hiện khi dùng mô hình Gemini. Không có giới hạn 5 giờ, `tokens`, `duration` và `turns`.
- Hình đổi màu khi công cụ đang chạy, khi chờ phê duyệt và khi ngữ cảnh đã đầy (trừ bảng chữ).
- Trong terminal hẹp, các mục không vừa và hình sẽ được bỏ bớt. Với `NO_COLOR`, mọi thứ được vẽ không màu.

Tư thế của hình, số token đầu ra, thông tin Git và đường dẫn thư mục làm việc được lưu trong `~/.cache/zcar-statusline/agy`. Địa chỉ email mà `agy` cũng gửi thì không được lưu.

## Phát triển

```
node --test agy/tests/check.mjs
node --test pane/tests/check.mjs
npm --prefix codex install
codex/node_modules/.bin/tsc -p agy
```

## Gỡ cài đặt

Trước khi gỡ plugin, chạy `/zcar remove` trong `agy` để gỡ dòng trạng thái khỏi cài đặt. Sau đó, từ terminal:

```
agy plugin uninstall zcar-statusline
```

Để xóa cả cài đặt và dữ liệu đã lưu, hãy xóa các mục sau. Mục đầu tiên chỉ có nếu bạn cài không dùng plugin.

- `~/.gemini/config/skills/zcar`
- `~/.gemini/antigravity-cli/zcar.json`
- `~/.cache/zcar-statusline/agy`
