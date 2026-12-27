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

Sao chép kho mã và cài skill `/zcar`.

```
git clone https://github.com/stepanowon/zcar-statusline.git
node zcar-statusline/agy/zcar.mjs install
```

Sau đó, trong `agy`, đặt dòng trạng thái và tải lại các skill.

```
/statusline node "<đường dẫn tuyệt đối>/agy/statusline.mjs"
/skills reload
```

Hãy viết đường dẫn đầy đủ, không dùng `~`. Nếu chuyển kho mã đi nơi khác, hãy làm lại cả hai bước.

Để có phiên bản mới, chạy `git pull` trong kho mã rồi chạy lại `install`.

## Cài đặt hiển thị

| Nhập | Tác dụng |
| --- | --- |
| `/zcar` | Mở màn hình cài đặt trong cửa sổ mới |
| `/zcar cat`, `/zcar kitt` … | Chọn hình |
| `/zcar sign một / hai` | Hiện chữ của riêng bạn trên bảng chữ, một hoặc hai dòng |
| `/zcar model effort / context week` | Chọn các mục. Dấu `/` bắt đầu dòng mới, tối đa bốn dòng; dòng thứ tư nằm tiếp sau chi phí |
| `/zcar color amber blue`, `/zcar color off` | Chọn hai màu nền, hoặc tắt |
| `/zcar off` | Tắt mọi mục |
| `/zcar default` | Đưa tất cả về mặc định |

Các hình: `scanner` `kitt` (`car`) `fire` `candle` `wave` `rocket` `penguin` `cat` `puppy` `owl` `coffee` `fish` `train` `sign`. Mặc định là `cat`.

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

Khi mở từ terminal, nó không dùng mô hình nào. Cửa sổ mới chỉ tự mở trên Windows, nên trên macOS và Linux hãy dùng lệnh này.

```
node "<đường dẫn tuyệt đối>/agy/zcar.mjs" ui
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

Chạy `/statusline delete` trong `agy`, rồi xóa:

- `~/.gemini/config/skills/zcar`
- `~/.gemini/antigravity-cli/zcar.json`
- `~/.cache/zcar-statusline/agy`
