# zcar-statusline

[한국어](README.md) | [English](README.en.md) | [日本語](README.ja.md) | [简体中文](README.zh.md) | [Español](README.es.md) | [Português](README.pt.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | **Tiếng Việt**

Plugin đưa con mắt đỏ của KITT trong phim *Knight Rider* lên dòng trạng thái của Claude Code.
Bạn dùng càng nhiều token, ánh đèn quét qua lại càng nhanh; bên cạnh là tổng số token và chi phí của phiên.
Thay cho đèn quét, bạn có thể đốt [lửa trại hoặc thắp nến](#lửa-trại-và-nến) rồi ngắm lửa cháy trong lúc Claude làm việc.
Bạn cũng có thể chọn hiển thị mô hình, ngữ cảnh, Git, giới hạn sử dụng và nhiều mục khác, nên không cần thêm công cụ dòng trạng thái nào nữa.

![Ảnh động: ánh đèn đỏ quét qua lại, nhanh dần khi dùng nhiều token và tắt khi công việc kết thúc](images/scanner.gif)

| Lửa trại `/zcar fire` | Nến `/zcar candle` |
| --- | --- |
| ![Ảnh động: lửa trại bùng cháy trên những khúc củi rồi lụi dần thành than hồng khi công việc kết thúc](images/campfire.gif) | ![Ảnh động: ngọn nến lung linh rồi tắt khi công việc kết thúc, chỉ còn lại tim nến đỏ](images/candle.gif) |

[![David Hasselhoff ngồi trên nắp ca-pô của KITT và giơ ngón tay cái (liên kết đến Namuwiki, tiếng Hàn)](images/knight-rider.png)](https://namu.wiki/w/%EC%A0%84%EA%B2%A9%20Z%20%EC%9E%91%EC%A0%84)

- [Cài đặt](#cài-đặt)
- [Cấu hình](#cấu-hình)
- [Cách đọc màn hình](#cách-đọc-màn-hình)
- [Dùng trong Codex CLI (thử nghiệm)](#dùng-trong-codex-cli-thử-nghiệm)
- [Gỡ cài đặt](#gỡ-cài-đặt)
- [Điều cần biết](#điều-cần-biết)
- [Quyền riêng tư](#quyền-riêng-tư)
- [Phát triển](#phát-triển)

## Cài đặt

### Yêu cầu

- Nên dùng Claude Code 2.1.348 trở lên (plugin được phát triển và kiểm thử trên phiên bản này)
- Claude Code chạy trong terminal, thẻ Code của ứng dụng máy tính (phiên cục bộ) hoặc tiện ích mở rộng VS Code
- Nên dùng terminal hỗ trợ true color

### Từ trong Claude Code

```
/plugin install zcar-statusline --marketplace stepanowon/zcar-statusline
```

Trả lời `y` khi được hỏi `Add marketplace?`, rồi chọn phạm vi (scope). Chọn user để dùng trong mọi dự án.

### Từ shell

```
claude plugin install zcar-statusline --marketplace stepanowon/zcar-statusline
```

Hãy khởi động lại các phiên Claude Code đang mở sẵn.

### Nâng cấp từ phiên bản cũ

Những thiết lập đã lưu bằng `/zcar` vẫn được giữ nguyên khi nâng cấp.

**Trong Claude Code**

1. Gõ `/plugin`, mở thẻ **Marketplaces** và chọn `zcar-statusline`.
2. Chọn **Update marketplace**. Danh sách được làm mới và plugin được cập nhật.
3. Gõ `/reload-plugins` để áp dụng ngay cho phiên đang mở. Nếu không, bản mới sẽ được áp dụng vào lần khởi động Claude Code tiếp theo.

Bật tự động cập nhật (auto-update) trong cùng menu đó để tự động nhận các phiên bản sau.

**Từ shell**

Chạy lần lượt hai lệnh sau rồi khởi động lại Claude Code. Lệnh đầu chỉ làm mới danh sách nên cần chạy cả lệnh thứ hai.

```
claude plugin marketplace update zcar-statusline
claude plugin update zcar-statusline@zcar-statusline
```

**Kiểm tra phiên bản**

Lệnh này cho biết phiên bản đang được cài.

```
claude plugin list
```

## Cấu hình

### Chọn mục trong bảng cài đặt

Gõ `/zcar` trong Claude Code để mở bảng cài đặt. Thay đổi hiện ngay trên dòng trạng thái và được giữ lại cho các phiên sau.

| Phím | Thao tác |
| --- | --- |
| ↑ ↓ hoặc Tab | Di chuyển giữa các mục |
| Phím cách | Chuyển mục đang chọn theo thứ tự `tắt → dòng 1 → dòng 2 → dòng 3` |
| Esc | Đóng bảng |

`[1]`, `[2]` và `[3]` trước mỗi mục cho biết mục đó nằm ở dòng nào; `[ ]` nghĩa là đang tắt. Các nút ở trên cũng được chọn bằng phím mũi tên và nhấn bằng phím cách. Thứ tự này được ghi ở đầu bảng, còn bên dưới các nút có liên kết để tặng sao cho kho mã trên GitHub.

| Nút | Thao tác |
| --- | --- |
| `Suggested` | Dùng các mục gợi ý |
| `Clear` | Tắt tất cả các mục đã thêm |
| `Hide own status line` / `Show own status line` | Ẩn hoặc hiện nội dung từ thiết lập `statusLine` của riêng bạn |
| `Colors: …` | Đổi cặp màu tô xen kẽ cho các mục |
| `Light: …` | Chuyển lần lượt `scanner → fire → candle` |

### Đặt mục bằng lệnh

Các mục hiện theo đúng thứ tự bạn gõ. Dấu `/` bắt đầu một dòng mới, tối đa ba dòng.

```
/zcar model effort branch diff / context 5h 5h-reset week
```

| Lệnh | Thao tác |
| --- | --- |
| `/zcar` | Mở bảng cài đặt |
| `/zcar <mục> … / <mục> …` | Chỉ hiện những mục này, theo thứ tự này |
| `/zcar default` | Dùng các mục gợi ý |
| `/zcar off` | Tắt tất cả các mục đã thêm (đèn quét, lửa trại hoặc nến vẫn còn) |
| `/zcar fire` / `/zcar candle` / `/zcar scanner` | Chuyển sang lửa trại / nến / đèn quét |
| `/zcar color <màu> <màu>` | Đặt hai màu tô xen kẽ cho các mục |
| `/zcar color off` | Tắt màu của các mục |

Mục được bật trong bảng sẽ nằm ở cuối dòng của nó, nên khi thứ tự quan trọng thì dùng lệnh tiện hơn.

### Lửa trại và nến

`/zcar fire` đốt lửa trại ở bốn hàng bên trái thay cho đèn quét. Các mục của bạn nằm bên cạnh ở hàng 1 đến 3, còn `tok/s`, tổng số token và chi phí nằm ở hàng 4. `/zcar candle` thì thắp một ngọn nến, rộng chừng một nửa. `/zcar scanner` chuyển về đèn quét. Nút `Light` trong bảng cài đặt cũng đổi được.

![Dòng trạng thái với lửa trại đang cháy](images/campfire.gif)

![Dòng trạng thái với ngọn nến đang cháy](images/candle.gif)

- Bạn dùng càng nhiều token, ngọn lửa càng cao và càng nhanh. Khi công việc kết thúc, lửa trại lụi dần chỉ còn củi và than hồng, còn nến chỉ còn tim nến đỏ.
- Nếu bạn có `statusLine` riêng, nội dung của nó nằm trên cùng, bên phải ngọn lửa, và các mục chiếm những hàng còn lại.
- Nếu còn chưa đến bốn hàng trống, ngọn lửa được vẽ nhỏ hơn.
- Trong Codex CLI, hãy chọn bằng `light` trong `~/.codex/zcar.json`. Codex chỉ hiện tối đa ba hàng của dòng trạng thái nên ở đó ngọn lửa cao ba hàng.

### Màu của các mục

Chọn hai màu thì các mục được tô xen kẽ, mỗi mục có màu nền và màu chữ phù hợp với nền đó, thay cho dấu phân cách `|`. `tok/s`, `total` và chi phí ở dòng cuối cũng được tô như vậy. Mặc định là `amber + blue`; thiết lập không có màu được lưu từ phiên bản trước vẫn giữ trạng thái tắt màu. Mỗi lần nhấn nút `Colors` trong bảng sẽ chuyển sang cặp tiếp theo:

`amber + blue → cyan + pink → teal + purple → amber + purple → teal + pink → cyan + purple → off → amber + blue`

Với lệnh, bạn có thể chọn hai màu bất kỳ. Dễ phân biệt nhất là chọn một màu trong nhóm nền sáng chữ tối (`cyan`, `teal`, `amber`) và một màu trong nhóm nền đậm chữ sáng (`blue`, `purple`, `pink`).

```
/zcar color teal pink
```

Màu cảnh báo mức sử dụng (vàng, đỏ) và màu xanh lá, đỏ của `diff` vẫn được giữ làm màu chữ, với sắc độ hợp với từng nền. Terminal có đặt `NO_COLOR` sẽ không hiện màu của các mục.

### Các mục có thể chọn

| Tên | Hiển thị | Ví dụ |
| --- | --- | --- |
| `model` | Mô hình | `Opus 5.5` |
| `effort` | Mức độ suy nghĩ (thinking effort) | `effort high` |
| `context` | Ngữ cảnh đã dùng, theo token và phần trăm | `ctx 46.0k/200k 23%` |
| `branch` | Nhánh Git | `git main` |
| `diff` | Thay đổi chưa commit (các tệp đang được theo dõi) | `+81 -45` |
| `5h` / `5h-reset` | Mức sử dụng khối 5 giờ / thời gian đến khi đặt lại | `5h 7%` / `5h reset 1h 28m` |
| `week` / `week-reset` | Mức sử dụng hằng tuần / thời gian đến khi đặt lại | `week 5%` / `week reset 3d 4h` |
| `week-opus` / `week-sonnet` / `week-fable` | Mức sử dụng hằng tuần của riêng một mô hình | `week opus 12%` |
| `cwd` | Thư mục làm việc | `~/app` |
| `tokens` | Token của phiên: đầu vào (gồm cả ghi cache) / đầu ra / đọc cache | `in 5.2k out 613 cached 39.8k` |
| `cache-hit` | Tỷ lệ đầu vào được đọc từ cache | `cache hit 93%` |
| `duration` | Thời gian từ khi bắt đầu phiên | `session 1h 5m` |
| `turns` | Số prompt đã gửi | `prompts 12` |
| `version` | Phiên bản Claude Code | `v2.1.348` |

Các mục gợi ý là `model effort branch diff cwd / context 5h 5h-reset week week-reset`.

### Khi một mục không hiện

- **Chưa biết giá trị.** Mục chưa có giá trị sẽ bị ẩn. `context` xuất hiện sau câu trả lời đầu tiên. `effort` ban đầu hiện mức bạn đã đặt hoặc mức dùng gần nhất với mô hình đó; nếu không có cả hai, mục này xuất hiện sau yêu cầu đầu tiên.
- **Không đủ chỗ.** Dòng trạng thái có tổng cộng năm hàng. Nếu `statusLine` của riêng bạn chiếm ba hàng thì ngoài đèn quét chỉ còn chỗ cho một dòng, và các dòng cuối bị ẩn trước. `Hide own status line` trong bảng cài đặt sẽ giải phóng chỗ.
- **Mô hình không có giới hạn riêng.** `week-opus`, `week-sonnet` và `week-fable` chỉ hiện khi tài khoản của bạn có giới hạn hằng tuần cho mô hình đó.
- **Bạn không dùng gói đăng ký.** Các mục `5h` và `week` chỉ hiện khi bạn đăng nhập bằng gói đăng ký claude.ai.

Mức sử dụng chuyển sang màu vàng từ 60% và màu đỏ từ 85%. Giá trị được cập nhật trước và sau mỗi yêu cầu cũng như mỗi 10 giây; mức sử dụng hằng tuần của từng mô hình được truy vấn nhiều nhất 5 phút một lần.

### Đổi tốc độ và màu sắc

Clone kho mã, sửa các hằng số dưới đây rồi chạy `claude --plugin-dir <thư mục>`.

| Hằng số | Mặc định | Ý nghĩa |
| --- | --- | --- |
| `WINDOW_MS` trong `shared/rate.ts` | `5000` | Khoảng thời gian tính mức sử dụng để quyết định tốc độ, theo mili giây |
| `TRACK_CELLS` trong `shared/scanner.ts` | `24` | Độ rộng của đèn quét, theo ô |
| `MIN_SPEED` / `MAX_SPEED` trong `shared/scanner.ts` | `4` / `44` | Tốc độ thấp nhất / cao nhất, theo ô mỗi giây |
| `MAX_RATE` trong `shared/scanner.ts` | `5000` | Mức `tok/s` mà đèn quét đạt tốc độ tối đa |
| `BASE_HEAT` trong `shared/scene.ts` | `0.75` | Độ mạnh của lửa khi đang làm việc mà không dùng token, từ 0 đến 1 |
| `MIN_PACE` / `MAX_PACE` trong `shared/scene.ts` | `0.8` / `1.7` | Ngọn lửa chuyển động nhanh đến mức nào |
| `MAX_RATE` trong `shared/scene.ts` | `5000` | Mức `tok/s` mà ngọn lửa cao nhất |
| `columns` trong `shared/campfire.ts` | `13` | Độ rộng của lửa trại, theo ô |

Màu của đèn quét nằm ở `LAMP` (các bóng đèn) và `HOUSING` (quầng sáng phía sau) trong `shared/scanner.ts`, còn màu ngọn lửa nằm ở `FLAME` trong `shared/scene.ts`.

## Cách đọc màn hình

![Dòng trạng thái hiện mô hình, effort, Git, ngữ cảnh, giới hạn sử dụng và chi tiết token trên ba dòng có màu nền, bên dưới là đèn quét đỏ, số token mỗi giây, tổng số token và chi phí](images/color-snapshot.png)

| Hiển thị | Ý nghĩa |
| --- | --- |
| Đèn quét | 5 giây gần nhất dùng càng nhiều token thì quét càng nhanh. Khi công việc kết thúc, đèn chậm lại rồi tắt. |
| Lửa trại, nến | 5 giây gần nhất dùng càng nhiều token thì lửa càng cao và càng nhanh. Khi công việc kết thúc, lửa lụi dần. |
| `1.2k tok/s` | Số token trung bình mỗi giây trong 5 giây gần nhất; hiện `idle` khi nghỉ |
| `total 2.73M tok` | Tổng số token phiên này đã dùng |
| `~$3.41` | Chi phí ước tính của phiên này, cùng con số với `/cost` |

Trong terminal bị tắt màu bằng biến môi trường `NO_COLOR`, độ sáng được thể hiện bằng các ký tự đậm nhạt, kể cả với lửa trại và nến.

![Đèn quét đang hoạt động, được vẽ bằng ký tự đậm nhạt, không có màu](images/no-color-snapshot.png)

### Tốc độ đèn quét và độ mạnh của lửa

| Trung bình trong 5 giây | Tốc độ đèn quét | Độ mạnh của lửa trại hoặc nến |
| --- | --- | --- |
| 0 tok/s (đang làm việc, chẳng hạn chạy công cụ) | 4 ô mỗi giây | 75% |
| 60 tok/s | khoảng 23 ô mỗi giây | khoảng 87% |
| 700 tok/s | khoảng 35 ô mỗi giây | khoảng 94% |
| 5.000 tok/s trở lên | 44 ô mỗi giây (tốc độ tối đa) | 100% |

### Những gì được tính

| Token | `tok/s` | `total` |
| --- | :---: | :---: |
| Đầu vào | ✓ | ✓ |
| Ghi cache | ✓ | ✓ |
| Đầu ra | ✓ | ✓ |
| Đọc cache | | ✓ |

- Bao gồm cả token do các subagent sử dụng.
- Phần đọc cache không được tính vào `tok/s` vì mỗi yêu cầu đều đọc lại toàn bộ cuộc trò chuyện; nếu tính vào, đèn quét sẽ luôn chạy ở tốc độ tối đa.
- Đầu ra đang được viết thì ước tính theo độ dài, rồi hiệu chỉnh bằng số liệu của API khi câu trả lời kết thúc.

## Dùng trong Codex CLI (thử nghiệm)

Cũng kho mã này có thể cài làm plugin của Codex CLI. Dòng trạng thái tùy chỉnh vẫn là tính năng thử nghiệm của Codex và có thể thay đổi.
Cần Codex CLI 0.173 trở lên và Node.js 22.18 trở lên.

```
codex features enable tui_extensions_statusline
codex plugin marketplace add stepanowon/zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

Khởi động lại Codex, rồi chọn `/statusline` → **Choose a status line provider** → **zcar statusline**.

Chọn các mục trong `~/.codex/zcar.json`. Dấu `/` bắt đầu một dòng mới, và thay đổi sẽ hiện ra khoảng một giây sau khi lưu.

```json
{
  "items": "model effort branch / context 5h week",
  "colors": "amber blue",
  "light": "fire"
}
```

| Mục | Hiển thị |
| --- | --- |
| `model` | Mô hình |
| `effort` | Mức độ suy luận |
| `context` | Ngữ cảnh đã dùng và tỷ lệ so với cửa sổ ngữ cảnh |
| `branch` | Nhánh Git |
| `diff` | Số dòng thêm và xóa kể từ commit gần nhất |
| `5h` | Mức sử dụng của giới hạn 5 giờ |
| `5h-reset` | Thời gian đến khi giới hạn 5 giờ được đặt lại |
| `week` | Mức sử dụng của giới hạn hằng tuần |
| `week-reset` | Thời gian đến khi giới hạn hằng tuần được đặt lại |
| `cwd` | Thư mục làm việc |
| `tokens` | Token đầu vào, đầu ra và cache |
| `cache-hit` | Tỷ lệ trúng cache của prompt |
| `duration` | Thời gian từ khi tạo cuộc trò chuyện |
| `version` | Phiên bản Codex |

- Màu: hai màu khác nhau trong `cyan teal amber blue purple pink`, hoặc `off`
- Ánh sáng (`light`): `scanner` (mặc định), `fire` (lửa trại) hoặc `candle` (nến)
- Nếu tên mục hoặc tên màu bị sai, một thông báo như `zcar: Unknown item: …` sẽ hiện ở vị trí dòng mục thứ hai. Khi sai tên mục, các mục gợi ý được hiện thay thế.
- Những mục mà Codex không gửi giá trị sẽ được bỏ qua.

![Dòng trạng thái ba hàng trong Codex CLI với lửa trại đang cháy](images/codex-campfire.png)

![Dòng trạng thái ba hàng trong Codex CLI với ngọn nến đang cháy](images/codex-candle.png)

Codex chỉ vẽ lại dòng trạng thái mỗi giây một lần, nên trong lúc dùng token, ánh đèn quét di chuyển theo từng nấc với một tốc độ duy nhất, còn lửa trại và nến đổi hình mỗi giây một lần. Chỉ có ba hàng được hiện, vì vậy các mục ở dòng thứ ba nằm tiếp sau chi phí. Không có bảng cài đặt `/zcar`. Chi tiết và cách gỡ bỏ có trong [codex/README.md](codex/README.md) (tiếng Hàn).

## Gỡ cài đặt

### Tạm thời tắt

Chạy lệnh này trong shell rồi khởi động lại Claude Code. Để bật lại, thay `disable` bằng `enable`.

```
claude plugin disable zcar-statusline@zcar-statusline
```

### Gỡ bỏ hoàn toàn

1. Gỡ cài đặt plugin. Trong Claude Code, bạn cũng có thể dùng `/plugin uninstall zcar-statusline`.

   ```
   claude plugin uninstall zcar-statusline@zcar-statusline
   ```

   Nếu bạn đã cài ở phạm vi khác user, hãy thêm `--scope project` hoặc `--scope local`.

2. Xóa marketplace đã được thêm khi cài đặt.

   ```
   claude plugin marketplace remove zcar-statusline
   ```

3. Những thiết lập đã lưu bằng `/zcar` vẫn còn sau khi gỡ. Nếu không cần nữa, hãy xóa tệp có tên bắt đầu bằng `zcar-statusline_` trong `~/.claude/plugins/store/`. Nếu giữ lại, thiết lập của bạn sẽ trở lại khi cài lần nữa.

4. Khởi động lại các phiên Claude Code đang mở.

Nếu bạn đã xóa `statusLine` khỏi `settings.json`, dòng trạng thái sẽ để trống cho đến khi bạn khôi phục mục đó.

## Điều cần biết

- **Chi phí chỉ là ước tính, không phải hóa đơn của bạn.** Phần sử dụng nằm trong gói đăng ký không bị tính phí theo số tiền này.
- Token đầu vào được tính cùng một lúc khi câu trả lời kết thúc, nên tốc độ có thể tăng vọt ở thời điểm đó.
- Những yêu cầu do chính engine gửi đi, chẳng hạn để nén cuộc trò chuyện, không được tính vào `total`.
- Nếu dòng trạng thái không còn hàng trống, đèn quét hoặc ngọn lửa sẽ nằm bên trái nội dung riêng của bạn hoặc không hiện.

## Quyền riêng tư

- **Mạng:** Với các mục gợi ý, plugin không gửi yêu cầu nào. Chỉ khi bật `week-opus`, `week-sonnet` hoặc `week-fable`, plugin mới hỏi máy chủ của Anthropic (`api.anthropic.com`) về mức sử dụng của tài khoản bạn. Claude Code tự thêm thông tin đăng nhập; plugin không thể xem được.
- **Lưu trữ:** Chỉ lưu trên máy tính này các thiết lập `/zcar` của bạn, mức sử dụng của từng mô hình đã truy vấn và mức effort dùng gần nhất với mỗi mô hình.
- **Đọc:** Để tính cả số token đã dùng trước khi cài đặt hoặc trong những lần chạy trước, plugin đọc bản ghi của phiên hiện tại và các subagent của phiên, và chỉ sử dụng số lượng token trong đó.
- **Lệnh:** Plugin chạy `git` khi `branch` hoặc `diff` đang bật, hoặc khi bảng cài đặt đang mở.

## Phát triển

```
claude --plugin-dir .       # chạy từ thư mục này mà không cần cài đặt
claude plugin test .        # chạy kiểm thử
claude plugin validate .    # kiểm tra manifest và các module
node --test codex/tests/check.mjs  # kiểm tra bản dành cho Codex
npx -p typescript@5 tsc -p .  # kiểm tra kiểu, sau khi lệnh đầu tiên đã tạo các tệp kiểu
```

| Tệp | Vai trò |
| --- | --- |
| **`claude/`** | **Dành cho Claude Code** |
| `claude/hooks.json` | Chỉ định module mà Claude Code nạp |
| `claude/register.tsx` | Gắn với các sự kiện, đếm token, chạy `/zcar` |
| `claude/statusline.tsx` | Vẽ phần hiển thị cho terminal |
| `claude/band.tsx` | Vẽ phần hiển thị cho ứng dụng máy tính và VS Code |
| `claude/pane.tsx` | Bảng cài đặt: các nút và phím |
| `claude/meter.ts` | Đo tốc độ và di chuyển ánh đèn |
| `claude/totals.ts` | Cộng token và chi phí của phiên |
| `claude/facts.ts`, `claude/effort.ts` | Thu thập thông tin để các mục hiển thị |
| `claude/settings.ts` | Lưu bố cục đã chọn |
| `claude/theme.ts` | Màu cảnh báo khi không tô màu nền |
| `claude/limits.ts` | Truy vấn và đọc mức sử dụng hằng tuần của từng mô hình |
| **`codex/`** | **Dành cho Codex CLI** |
| `codex/statusline.mjs`, `codex/provider.ts` | Máy chủ MCP cung cấp dòng trạng thái và nội dung được vẽ |
| `codex/resolve.mjs` | Giúp Node tìm thấy các module dùng chung |
| `codex/fire.ts` | Vẽ lửa trại và nến theo định dạng mà Codex nhận |
| `codex/mcp.json` | Cách khởi động máy chủ |
| **`shared/`** | **Mã dùng chung cho cả hai plugin** |
| `shared/items.ts` | Các mục có thể chọn và cách hiển thị |
| `shared/colors.ts` | Màu nền, màu chữ của các mục và các cặp màu |
| `shared/layout.ts` | Xếp các mục vào dòng và đọc tham số của `/zcar` |
| `shared/display.ts` | Phần chung của hai kiểu hiển thị: các dòng, số liệu và màu cảnh báo |
| `shared/rate.ts` | Số token mỗi giây trong 5 giây gần nhất |
| `shared/git.ts` | Đọc nhánh và diff |
| `shared/scanner.ts` | Tốc độ, vệt sáng và màu của đèn quét |
| `shared/campfire.ts` | Vẽ ngọn lửa, củi và tàn lửa của lửa trại |
| `shared/candle.ts` | Vẽ cây nến và ngọn lửa nến |
| `shared/scene.ts` | Chuyển cả hai loại lửa thành ký tự và màu, đồng thời đặt độ mạnh của lửa |
| `shared/usage.ts` | Cộng mức sử dụng và định dạng số |
| `*/tests/` | Kiểm thử của từng thư mục |
| `.claude-plugin/`, `.codex-plugin/`, `.agents/` | Các manifest, đặt ở thư mục gốc vì quá trình cài đặt tìm chúng ở đó |

Khi dùng `--plugin-dir`, thiết lập `/zcar` được lưu riêng với thiết lập của plugin đã cài.

## Giấy phép

[MIT](LICENSE), ngoại trừ `images/knight-rider.png`; ảnh này được sử dụng với sự cho phép và vẫn thuộc về chủ sở hữu bản quyền.

---

Đây là dự án không chính thức của người hâm mộ, không liên kết với chủ sở hữu bản quyền của *Knight Rider*, Anthropic hay OpenAI.
