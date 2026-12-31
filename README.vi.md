# zcar-statusline

[한국어](README.md) | [English](README.en.md) | [日本語](README.ja.md) | [简体中文](README.zh.md) | [Español](README.es.md) | [Português](README.pt.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | **Tiếng Việt**

<a href="https://namu.wiki/w/%EC%A0%84%EA%B2%A9%20Z%20%EC%9E%91%EC%A0%84"><img src="images/knight-rider.png" alt="David Hasselhoff ngồi trên nắp ca-pô của KITT và giơ ngón tay cái (liên kết đến Namuwiki, tiếng Hàn)" width="270" align="left" hspace="12"></a>
Plugin đưa con mắt đỏ của KITT trong phim *Knight Rider* lên dòng trạng thái của Claude Code.
Bạn dùng càng nhiều token, ánh đèn quét qua lại càng nhanh; bên cạnh là tổng số token và chi phí của phiên.
Ban đầu là chiếc ô tô gắn đèn quét ở mũi xe. Thay cho nó, bạn có thể [chọn](#chọn-ánh-sáng) riêng đèn quét, lửa trại, nến, chú mèo gõ bàn phím, chim cánh cụt lạch bạch, sóng biển, tên lửa hoặc bảng chữ với dòng chữ của riêng bạn.
Bạn cũng có thể chọn hiển thị mô hình, ngữ cảnh, Git, giới hạn sử dụng và nhiều mục khác, nên không cần thêm công cụ dòng trạng thái nào nữa.

<br clear="left"><br>

Trong ứng dụng desktop, một khung cảnh hợp với ánh sáng bạn chọn hiện ra [phía sau cuộc trò chuyện](#hình-nền-cuộc-trò-chuyện) và chuyển động khi Claude làm việc. `/zcar backdrop` để tắt và bật.

![Ảnh chụp ứng dụng Claude trên desktop: con đường sa mạc lúc chạng vạng phía sau cuộc trò chuyện, chiếc xe đen với ánh đèn đỏ ở góc dưới bên phải và dòng trạng thái phía trên ô nhập](images/desktop.webp)

Cài đặt trong Claude Code bằng lệnh dưới đây. Yêu cầu và các cách cài đặt khác có ở phần [Cài đặt](#cài-đặt).

```
/plugin install zcar-statusline --marketplace stepanowon/zcar-statusline
```

- [Xem trước](#xem-trước): [Hình nền cuộc trò chuyện](#hình-nền-cuộc-trò-chuyện) · [Ánh sáng trên dòng trạng thái](#ánh-sáng-trên-dòng-trạng-thái) · [Hiệu ứng phía trên ô nhập](#hiệu-ứng-phía-trên-ô-nhập)
- [Cài đặt](#cài-đặt)
- [Cấu hình](#cấu-hình)
- [Cách đọc màn hình](#cách-đọc-màn-hình)
- [Dùng trong Codex CLI (thử nghiệm)](#dùng-trong-codex-cli-thử-nghiệm)
- [Dùng trong Antigravity CLI (thử nghiệm)](#dùng-trong-antigravity-cli-thử-nghiệm)
- [Nâng cấp và gỡ cài đặt](#nâng-cấp-và-gỡ-cài-đặt)
- [Điều cần biết](#điều-cần-biết)

## Xem trước

### Hình nền cuộc trò chuyện

![Ảnh động 20 hình nền lần lượt trượt qua, mỗi hình kèm lệnh của nó](images/backdrops.webp)

<h3><details>
<summary>Xem tất cả</summary>

![Hình nền của 20 ánh sáng: ánh đỏ dưới thành phố, ô tô đen trên đường sa mạc, lửa trại, nến, cá heo bên hải đăng, tên lửa, chim cánh cụt, mèo trên mái nhà, cún con, cú mèo, tách cà phê, cá, tàu hơi nước, bé trai và bé gái cúi lạy trong sân nhà Hàn Quốc, đồng hồ cát trên sa mạc dưới trăng, khủng long ngắm núi lửa phun trào, gấu bông ngủ trong phòng bệnh cạnh máy theo dõi nhịp tim, rô-bốt ngủ gật bên viên pin lớn, ếch che ô trong cơn giông, và bảng chữ](images/backdrops.png)

</details></h3>

<br>

Trong tab Code của ứng dụng desktop, phía sau cuộc trò chuyện có một khung cảnh chuyển động hợp với ánh sáng bạn chọn. Lửa trại cháy bên chiếc lều trong rừng đêm, bể cá trở thành đáy biển, tàu hỏa băng qua cầu đá trên núi, còn bảng chữ hiện chữ do bạn viết. Khung cảnh đổi theo ánh sáng. Khung cảnh chỉ chuyển động khi phiên đang làm việc: vài giây sau khi xong việc, nó dừng lại, rồi tiếp tục từ đó ở lần làm việc sau.

Hình nền được bật sẵn; dùng `/zcar backdrop` để tắt và bật lại, như dòng nhắc ở góc trên bên phải khung cảnh. Hiệu ứng trong terminal vẫn giữ nguyên. Lựa chọn của bạn được giữ trong các phiên sau. Hình nền không hiện trong terminal và VS Code.

Mọi khung cảnh đều tối nên ứng dụng chuyển sang chế độ tối khi hình nền đang hiện. Ứng dụng chỉ có một giao diện tại một thời điểm, vì vậy hình nền thay cho giao diện của plugin khác. Giao diện đó trở lại trong phiên mới sau khi bạn tắt hình nền bằng `/zcar backdrop off`.

### Ánh sáng trên dòng trạng thái

Đây là các hình hiện trên dòng trạng thái. Cách từng hình chuyển động theo trạng thái có ở phần [Chọn ánh sáng](#chọn-ánh-sáng).

| Mặc định · Ô tô `/zcar car` hoặc `/zcar kitt` |
| :---: |
| ![Ảnh động: ánh đèn ở mũi xe chạy qua lại rồi tắt khi công việc kết thúc](images/kitt.gif) |
| **Đèn quét `/zcar scanner`** |
| ![Ảnh động: ánh đèn đỏ quét qua lại, nhanh dần khi dùng nhiều token và tắt khi công việc kết thúc](images/scanner.gif) |

| Lửa trại<br>`/zcar fire` | Nến<br>`/zcar candle` | Sóng biển<br>`/zcar wave` | Tên lửa<br>`/zcar rocket` |
| :---: | :---: | :---: | :---: |
| ![Ảnh động: lửa trại bùng cháy trên những khúc củi rồi lụi dần thành than hồng khi công việc kết thúc](images/campfire.gif) | ![Ảnh động: ngọn nến lung linh rồi tắt khi công việc kết thúc, chỉ còn lại tim nến đỏ](images/candle.gif) | ![Ảnh động: mặt biển lặng nổi sóng rồi êm lại khi công việc kết thúc](images/wave.gif) | ![Ảnh động: tên lửa rời bệ phóng trên ngọn lửa rồi đáp xuống khi công việc kết thúc](images/rocket.gif) |
| **Chim cánh cụt**<br>`/zcar penguin` | **Mèo**<br>`/zcar cat` | **Cún con**<br>`/zcar puppy` | **Cú mèo**<br>`/zcar owl` |
| ![Ảnh động: chim cánh cụt lạch bạch trên băng rồi đứng lại ở giữa khi công việc kết thúc](images/penguin.gif) | ![Ảnh động: chú mèo đang ngủ thức dậy gõ bàn phím rồi ngủ lại khi công việc kết thúc](images/cat.gif) | ![Ảnh động: chú cún con ngủ bên quả bóng thức dậy đuổi theo bóng rồi ngủ lại khi công việc kết thúc](images/puppy.gif) | ![Ảnh động: chú cú mèo đang ngủ trên cành thức dậy ngó quanh rồi ngủ lại khi công việc kết thúc](images/owl.gif) |
| **Cà phê**<br>`/zcar coffee` | **Bể cá**<br>`/zcar fish` | **Tàu hỏa**<br>`/zcar train` | **Bảng chữ**<br>`/zcar sign` |
| ![Ảnh động: ly cà phê nguội bốc hơi, sôi trào rồi lắng xuống khi công việc kết thúc](images/coffee.gif) | ![Ảnh động: chú cá rời đáy bể để bơi rồi chìm xuống lại khi công việc kết thúc](images/fish.gif) | ![Ảnh động: tàu hơi nước nhả khói chạy đi rồi dừng lại khi công việc kết thúc](images/train.gif) | ![Ảnh động: hai dòng chữ của riêng bạn chạy trên bảng chữ xuống, lên, sang trái và sang phải](images/sign.gif) |
| **Đồng hồ cát**<br>`/zcar hourglass` | **Núi lửa**<br>`/zcar volcano` | **Điện tâm đồ**<br>`/zcar ecg` | **Pin**<br>`/zcar battery` |
| ![Ảnh động: cát trong đồng hồ cát chảy, rồi nhanh hơn, và phần cát phía trên chuyển đỏ khi còn ít](images/hourglass.gif) | ![Ảnh động: núi lửa bốc khói, dung nham dâng lên, phun trào, tràn ra rồi lắng xuống](images/volcano.gif) | ![Ảnh động: trái tim đập bên đường điện tâm đồ, rồi nhanh hơn, và đường kẻ phẳng lại khi xong việc](images/ecg.gif) | ![Ảnh động: các ô pin lần lượt sáng lên, tia sét đánh xuống, rồi mức pin giảm và chuyển đỏ](images/battery.gif) |
| **Thời tiết**<br>`/zcar weather` | | | |
| ![Ảnh động: trời nắng chuyển mây và mưa, rồi giông bão, và bầu trời đỏ dần khi giới hạn sắp hết](images/weather.gif) | | | |

### Hiệu ứng phía trên ô nhập

Hình của ánh sáng bạn chọn sẽ hiện phía trên ô nhập, mỗi hình chuyển động theo cách riêng. Ô tô lao qua và nhảy vọt, mèo rình cuộn len, cún con chạy theo quả bóng nảy, chim cánh cụt lạch bạch đi vào rồi trượt bằng bụng. Tên lửa bay giữa các vì sao, tàu hỏa nhả khói chạy qua, cá heo nhảy khỏi sóng, và một ngọn lửa lần lượt thắp các cây nến. Cú mèo bay đến, đậu trên cành ngó quanh rồi lại bay đi. Đồng hồ cát lăn vào, đứng giữa cho đến khi cát chảy hết rồi lăn đi. Núi lửa đầy dần dung nham đến khi phun trào, ném đá ra mặt đất, để dung nham chảy xuống rồi lại lặng yên. Điện tâm đồ chạy ngang màn hình, vẽ một trái tim trên đường đi, rồi trái tim đầy lên và bắt đầu đập. Pin được sạc qua dây điện, tóe tia điện khi đầy rồi lần lượt thắp các bóng đèn hai bên. Thời tiết chuyển từ nắng sang mưa, rồi giông bão, và kết thúc bằng cầu vồng.

![Ảnh động ô tô vẽ bằng chấm chạy qua lại phía trên ô nhập và nhảy lên, bên dưới góc phải là dòng Toggle Effect : /zcar effect](images/effect.gif)

![Ảnh động cú mèo vẽ bằng chấm bay đến phía trên ô nhập, đậu trên cành ngó quanh rồi lại bay đi](images/effect-owl.gif)

![Ảnh động đồng hồ cát vẽ bằng chấm lăn vào, để cát chảy hết rồi lăn đi](images/effect-hourglass.gif)

![Ảnh động núi lửa vẽ bằng chấm phun trào, ném đá, để dung nham chảy trên mặt đất rồi lắng xuống](images/effect-volcano.gif)

![Ảnh động điện tâm đồ vẽ bằng chấm chạy ngang, vẽ một trái tim rồi làm nó đập](images/effect-ecg.gif)

![Ảnh động viên pin vẽ bằng chấm được sạc, tóe tia điện và thắp các bóng đèn hai bên](images/effect-battery.gif)

![Ảnh động thời tiết vẽ bằng chấm: mặt trời, mây, giông bão rồi cầu vồng](images/effect-weather.gif)

Hình chuyển động với tốc độ đều, dù dùng bao nhiêu token, và đổi theo ánh sáng. Ban đầu tính năng này bật; dùng `/zcar effect` để tắt và bật lại, như dòng ngay dưới hình cũng nhắc. [Hình nền](#hình-nền-cuộc-trò-chuyện) được bật tắt riêng. Hình được vẽ bằng các chấm như ánh sáng trên dòng trạng thái, còn trong terminal không có màu thì được vẽ thành hình bóng, chừa trống các chi tiết như mắt và cửa sổ. Hình chiếm tối đa tám dòng, kể cả dòng nhắc đó, và không hiện nếu còn dưới sáu dòng. Hiệu ứng chỉ hiện trong terminal và không có nút trong bảng cài đặt.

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

Hãy khởi động lại các phiên Claude Code đang mở sẵn. Nếu bạn đã cài đặt, hãy xem [Nâng cấp từ phiên bản cũ](#nâng-cấp-từ-phiên-bản-cũ).

## Cấu hình

### Chọn mục trong bảng cài đặt

Gõ `/zcar` trong Claude Code để mở bảng cài đặt. Thay đổi hiện ngay trên dòng trạng thái và được giữ lại cho các phiên sau.

| Phím | Thao tác |
| --- | --- |
| ↑ ↓ hoặc Tab | Di chuyển giữa các mục |
| Phím cách | Chuyển mục đang chọn theo thứ tự `tắt → dòng 1 → dòng 2 → dòng 3 → dòng 4` |
| ← → | Đưa mục đang chọn lên trước hoặc ra sau trong dòng của nó (ở các nút: di chuyển giữa các nút) |
| Esc | Đóng bảng |

`[1]` đến `[4]` trước mỗi mục cho biết mục đó nằm ở dòng nào; `[ ]` nghĩa là đang tắt. Các nút ở trên cũng được chọn bằng phím mũi tên và nhấn bằng phím cách. Thứ tự này được ghi ở đầu bảng, còn bên dưới các nút có liên kết để tặng sao cho kho mã trên GitHub. Nếu bạn đã đăng nhập GitHub CLI (`gh`), khi mở bảng, plugin sẽ kiểm tra xem bạn đã tặng sao chưa; nếu chưa, nút `★ Tặng sao trên GitHub` sẽ hiện thay cho liên kết. Sao chỉ được thêm khi bạn nhấn nút đó.

| Nút | Thao tác |
| --- | --- |
| `Gợi ý` | Dùng các mục gợi ý |
| `Tắt các mục đã thêm` | Tắt tất cả các mục đã thêm (`statusLine` của riêng bạn vẫn còn) |
| `Ẩn dòng trạng thái của bạn` / `Hiện dòng trạng thái của bạn` | Ẩn hoặc hiện nội dung từ thiết lập `statusLine` của riêng bạn |
| `Màu: …` | Đổi cặp màu tô xen kẽ cho các mục |
| `Ánh sáng: …` | Chuyển lần lượt `kitt → fire → candle → wave → rocket → penguin → cat → puppy → owl → coffee → fish → train → sebae → hourglass → volcano → ecg → battery → weather → sign → scanner` |
| `Báo khi xong (từ 1 phút): …` | Bật / tắt thông báo khi công việc dài kết thúc |
| `Ngôn ngữ: …` | Chuyển lần lượt giữa `auto` (ngôn ngữ hệ thống) và chín ngôn ngữ |

### Đặt mục bằng lệnh

Các mục hiện theo đúng thứ tự bạn gõ. Dấu `/` bắt đầu một dòng mới, tối đa bốn dòng. Các mục ở dòng 4 nằm tiếp sau `tok/s`, `total` và chi phí ở hàng cuối. Để bỏ trống dòng, chỉ gõ dấu `/`, ví dụ `/zcar model / / / cwd duration`. Terminal hẹp sẽ cắt hàng này từ bên phải.

```
/zcar model effort branch diff / context 5h 5h-reset week
```

| Lệnh | Thao tác |
| --- | --- |
| `/zcar` | Mở bảng cài đặt |
| `/zcar <mục> … / <mục> …` | Chỉ hiện những mục này, theo thứ tự này |
| `/zcar default` | Dùng các mục gợi ý |
| `/zcar off` | Tắt tất cả các mục đã thêm (đèn quét, lửa trại hoặc nến vẫn còn) |
| `/zcar <ánh sáng>` | Chuyển sang một ánh sáng trong bảng ở phần [Chọn ánh sáng](#chọn-ánh-sáng) (ví dụ: `/zcar fire`) |
| `/zcar sign một / hai` | Hiện dòng chữ của riêng bạn trên bảng chữ |
| `/zcar effect` / `/zcar effect on` / `/zcar effect off` | Gọi hình của ánh sáng ra phía trên ô nhập / cho về |
| `/zcar backdrop` / `/zcar backdrop on` / `/zcar backdrop off` | Hiện khung cảnh của ánh sáng phía sau cuộc trò chuyện / ẩn đi |
| `/zcar color <màu> <màu>` | Đặt hai màu tô xen kẽ cho các mục |
| `/zcar color off` | Tắt màu của các mục |
| `/zcar lang <ngôn ngữ>` | Đổi ngôn ngữ của phần cài đặt |
| `/zcar lang auto` | Theo ngôn ngữ hệ thống |
| `/zcar notify on` / `/zcar notify off` | Báo hoặc không báo khi công việc kéo dài từ một phút trở lên kết thúc (mặc định tắt) |

Với `/zcar notify on`, khi công việc kéo dài từ một phút trở lên kết thúc, một thông báo nhanh sẽ hiện ra và một thông báo được gửi qua kênh đã đặt trong Claude Code (`preferredNotifChannel`). Tùy terminal và cài đặt, đó là thông báo trên màn hình hoặc tiếng chuông; terminal không hỗ trợ cả hai chỉ hiện thông báo nhanh. Thời gian tính cả lúc chờ bạn trả lời.

Mục được bật trong bảng sẽ nằm ở cuối dòng của nó và có thể đổi chỗ bằng ← →. Để đặt toàn bộ thứ tự cùng lúc, dùng lệnh tiện hơn.

### Chọn ánh sáng

Khi mới cài đặt, chiếc ô tô hiện ở bốn hàng bên trái. `/zcar fire` đốt lửa trại ở bốn hàng bên trái thay cho ô tô. Các mục của bạn nằm bên cạnh ở hàng 1 đến 3, còn trạng thái phiên, `tok/s`, tổng số token và chi phí nằm ở hàng 4, tiếp theo là các mục của dòng 4. `/zcar candle` thì thắp một ngọn nến, rộng chừng một nửa. `/zcar scanner` chỉ hiện đèn quét ở hàng cuối, còn `/zcar kitt` chuyển về ô tô. Nút `Ánh sáng` trong bảng cài đặt cũng đổi được.

| Ánh sáng | Khi nghỉ | Khi làm việc | Khi dùng nhiều token |
| --- | --- | --- | --- |
| Ô tô `/zcar kitt` hoặc `/zcar car` | Đứng yên, đèn tắt | Ánh đèn ở mũi xe chạy qua lại | Ánh đèn chạy nhanh hơn |
| Đèn quét `/zcar scanner` | Đèn tắt | Ánh đèn chạy qua lại | Ánh đèn chạy nhanh hơn |
| Lửa trại `/zcar fire` | Chỉ còn củi và than hồng | Bùng cháy | Ngọn lửa cao và nhanh hơn |
| Nến `/zcar candle` | Chỉ còn tim nến đỏ | Lung linh | Ngọn lửa cao và nhanh hơn |
| Sóng biển `/zcar wave` | Mặt biển lặng | Gợn sóng | Sóng cao, nhanh và tung bọt hơn |
| Tên lửa `/zcar rocket` | Chờ trên bệ phóng | Bay lên | Ngọn lửa dài hơn |
| Chim cánh cụt `/zcar penguin` | Đứng giữa mặt băng | Lạch bạch đi qua đi lại | Vỗ cánh và tuyết rơi dày hơn |
| Mèo `/zcar cat` | Ngủ | Gõ bàn phím | Dựng đuôi và gõ nhanh hơn |
| Cún con `/zcar puppy` | Ngủ bên quả bóng | Chạy theo quả bóng nảy | Thè lưỡi, bóng nảy cao hơn |
| Cú mèo `/zcar owl` | Ngủ trên cành cây | Quay đầu ngó quanh | Mở to mắt và vỗ cánh |
| Cà phê `/zcar coffee` | Ly cà phê đã nguội | Bốc hơi | Sôi trào |
| Bể cá `/zcar fish` | Cá nằm nghỉ dưới đáy | Bơi qua bơi lại | Bơi nhanh hơn, nhiều bọt khí hơn |
| Tàu hỏa `/zcar train` | Chờ ở sân ga | Chạy và nhả khói | Chạy nhanh hơn, vệt khói dài hơn |
| Đồng hồ cát `/zcar hourglass` | Cát đứng yên; phần cát phía trên là lượng còn lại của giới hạn 5 giờ | Cát chảy xuống | Chảy nhanh hơn, hạt cát bắn lên |
| Núi lửa `/zcar volcano` | Chỉ bốc khói; dung nham bên trong là phần ngữ cảnh đã dùng | Dung nham sôi và bắn nhẹ từ miệng núi | Phun trào, dung nham chảy xuống sườn núi |
| Điện tâm đồ `/zcar ecg` | Một đường phẳng | Trái tim đập, nhịp đều đặn trôi qua | Nhịp dày và cao hơn; những nhịp vừa qua vẫn còn thấy |
| Pin `/zcar battery` | Sáng dịu; mức pin là phần ngữ cảnh còn lại | Các ô lần lượt sáng lên | Tia sét đánh xuống, các ô nhấp nháy nhanh |
| Thời tiết `/zcar weather` | Trời quang có nắng; màu trời là phần còn lại của giới hạn 5 giờ | Mây trôi và mưa rơi | Giông bão có sấm sét |

`/zcar sign Hôm nay phát hành / không còn lỗi nào` đưa dòng chữ của riêng bạn lên bảng chữ. Khi làm việc, hai dòng cùng chạy lần lượt xuống, lên, sang trái, sang phải và dừng một chút ở giữa; khi nghỉ thì đứng yên ở giữa. Hai dòng dùng hai màu của các mục và, khác với các ánh sáng khác, không đổi màu theo trạng thái. Mỗi dòng tối đa 30 cột, chỉ viết một dòng cũng được. `/zcar sign` hiện lại chữ đã lưu.

Để viết hai dòng, hãy gõ chữ sau `sign` và đặt một dấu `/`, có dấu cách ở hai bên, tại chỗ muốn xuống dòng.

```
/zcar sign Hôm nay phát hành / không còn lỗi nào
```

Dấu phẩy không tách dòng mà hiện nguyên trong chữ, và không cần dấu ngoặc kép. Nếu thiếu `sign`, chữ sẽ bị đọc là tên mục và báo lỗi.

- Nếu bạn có `statusLine` riêng, nội dung của nó nằm trên cùng, bên phải hình vẽ, và các mục chiếm những hàng còn lại.
- Nếu còn chưa đến bốn hàng trống, hình được vẽ nhỏ hơn.
- Trong Codex CLI, hãy chọn bằng `$zcar`. Codex chỉ hiện tối đa ba hàng của dòng trạng thái nên ở đó hình cao ba hàng.
- Trong Antigravity CLI, hãy chọn bằng `/zcar`. Hình cao bốn hàng như trong Claude Code.

### Các mục có thể chọn

| Tên | Hiển thị | Ví dụ |
| --- | --- | --- |
| `model` | Mô hình | `Opus 5.5` |
| `effort` | Mức độ suy nghĩ (thinking effort) | `effort high` |
| `context` | Ngữ cảnh đã dùng, theo token và phần trăm | `ctx 230.0k/1M 23%` |
| `branch` | Nhánh Git | `git main` |
| `diff` | Thay đổi chưa commit (các tệp đang được theo dõi) | `+81 -45` |
| `5h` / `5h-reset` | Mức sử dụng khối 5 giờ / thời gian đến khi đặt lại | `5h 7%` / `5h reset 1h 28m` |
| `week` / `week-reset` | Mức sử dụng hằng tuần / thời gian đến khi đặt lại | `week 5%` / `week reset 3d 4h` |
| `5h-pace` / `week-pace` | Mức sử dụng sẽ đi đến đâu nếu giữ nhịp độ trung bình từ đầu khoảng thời gian: thời gian đến khi dùng hết nếu điều đó xảy ra trước lúc đặt lại, nếu không thì mức sử dụng lúc đặt lại (`--` trong 5% đầu của khoảng thời gian) | `5h pace ~64%` / `5h pace out in 1h 20m` |
| `week-opus` / `week-sonnet` / `week-fable` | Mức sử dụng hằng tuần của riêng một mô hình | `week opus 12%` |
| `cwd` | Thư mục làm việc | `~/app` |
| `tokens` | Token của phiên: đầu vào (gồm cả ghi cache) / đầu ra / đọc cache | `in 5.2k out 613 cached 39.8k` |
| `cache-hit` | Tỷ lệ đầu vào được đọc từ cache | `cache hit 93%` |
| `duration` | Thời gian từ khi bắt đầu phiên | `session 1h 5m` |
| `turns` | Số prompt đã gửi | `prompts 12` |
| `version` | Phiên bản Claude Code | `v2.1.348` |

Các mục gợi ý là `model effort branch diff cwd / context 5h 5h-reset week week-reset`.

Mức sử dụng chuyển sang màu vàng từ 60% và màu đỏ từ 85%. Giá trị được cập nhật trước và sau mỗi yêu cầu cũng như mỗi 10 giây; mức sử dụng hằng tuần của từng mô hình được truy vấn nhiều nhất 5 phút một lần.

Nếu giá trị hiện `--` hoặc có mục không xuất hiện, hãy xem [lý do](#khi-một-mục-hiện----hoặc-không-xuất-hiện).

### Màu của các mục

Chọn hai màu thì các mục được tô xen kẽ, mỗi mục có màu nền và màu chữ phù hợp với nền đó, thay cho dấu phân cách `|`. `tok/s`, `total` và chi phí ở dòng cuối cũng được tô như vậy. Mặc định là `amber + blue`; thiết lập không có màu được lưu từ phiên bản trước vẫn giữ trạng thái tắt màu. Mỗi lần nhấn nút `Màu` trong bảng sẽ chuyển sang cặp tiếp theo:

`amber + blue → cyan + pink → teal + purple → amber + purple → teal + pink → cyan + purple → off → amber + blue`

Với lệnh, bạn có thể chọn hai màu bất kỳ. Dễ phân biệt nhất là chọn một màu trong nhóm nền sáng chữ tối (`cyan`, `teal`, `amber`) và một màu trong nhóm nền đậm chữ sáng (`blue`, `purple`, `pink`).

```
/zcar color teal pink
```

Màu cảnh báo mức sử dụng (vàng, đỏ) và màu xanh lá, đỏ của `diff` vẫn được giữ làm màu chữ, với sắc độ hợp với từng nền. Terminal có đặt `NO_COLOR` sẽ không hiện màu của các mục.

### Ngôn ngữ

Bảng cài đặt, phần mô tả và câu trả lời của `/zcar` cùng thông báo phiên bản mới dùng ngôn ngữ hệ thống, hoặc tiếng Anh nếu ngôn ngữ đó chưa được hỗ trợ. Để tự chọn, hãy gõ ví dụ `/zcar lang vi`. Các ngôn ngữ gồm `en`, `ko`, `ja`, `zh`, `es`, `pt`, `fr`, `de`, `vi`; chỉ gõ `/zcar lang` sẽ hiện ngôn ngữ đang dùng. Các nhãn ngắn trên dòng trạng thái (`ctx`, `5h reset`, v.v.) và các tên bạn gõ sau `/zcar` luôn là tiếng Anh.

## Cách đọc màn hình

![Dòng trạng thái hiện mô hình, effort, Git, ngữ cảnh, giới hạn sử dụng và chi tiết token trên ba dòng có màu nền, bên trái là ô tô gắn đèn quét ở mũi xe, bên dưới là trạng thái phiên, số token mỗi giây, tổng số token và chi phí](images/color-snapshot.png)

| Hiển thị | Ý nghĩa |
| --- | --- |
| Ô tô, đèn quét | 5 giây gần nhất dùng càng nhiều token thì quét càng nhanh. Khi công việc kết thúc, đèn chậm lại rồi tắt. |
| Lửa trại, nến | 5 giây gần nhất dùng càng nhiều token thì lửa càng cao và càng nhanh. Khi công việc kết thúc, lửa lụi dần. |
| `working` | Phiên đang làm gì. Luôn hiện trước `tok/s`, dù bạn chọn mục nào. |
| `1.2k tok/s` | Số token trung bình mỗi giây trong 5 giây gần nhất; hiện `0 tok/s` khi nghỉ |
| `total 2.73M tok` | Tổng số token phiên này đã dùng |
| `~$3.41` | Chi phí ước tính của phiên này, cùng con số với `/cost` |

Trong terminal bị tắt màu bằng biến môi trường `NO_COLOR`, độ sáng của đèn quét được thể hiện bằng các ký tự đậm nhạt (`·░▒▓█`), còn các ánh sáng khác được vẽ bằng ASCII art; đèn quét trên ô tô cũng dùng ký tự đậm nhạt.

![Dòng trạng thái không màu, ô tô vẽ bằng các nét và ánh đèn bằng ký tự đậm nhạt](images/no-color-snapshot.png)

![Hoạt ảnh ô tô, đèn quét, lửa trại, nến, sóng, tên lửa, chim cánh cụt, mèo, cún con, cú mèo, cà phê, bể cá và tàu hỏa được vẽ không màu, chuyển động khi đang làm việc và dừng lại khi xong](images/no-color-lights.gif)

### Tốc độ đèn quét và độ mạnh của lửa

| Trung bình trong 5 giây | Tốc độ đèn quét | Độ mạnh của lửa trại hoặc nến |
| --- | --- | --- |
| 0 tok/s (đang làm việc, chẳng hạn chạy công cụ) | 4 ô mỗi giây | 75% |
| 60 tok/s | khoảng 23 ô mỗi giây | khoảng 87% |
| 700 tok/s | khoảng 35 ô mỗi giây | khoảng 94% |
| 5.000 tok/s trở lên | 44 ô mỗi giây (tốc độ tối đa) | 100% |

### Màu của đèn

Đèn quét, lửa trại và nến đổi màu để cho biết Claude đang làm gì. Khi nhiều trường hợp cùng xảy ra, màu ở dòng cao hơn trong bảng được ưu tiên.

| Màu | Khi nào |
| --- | --- |
| Hổ phách, nhấp nháy | Có lời nhắc đang chờ bạn trả lời: xin quyền, câu hỏi hoặc hộp thoại. Nhấp nháy trong một phút rồi sáng liên tục. |
| Tím | Ngữ cảnh đã đến điểm mà tự động nén (auto-compact) chạy, hoặc 85% cửa sổ nếu tự động nén đang tắt. |
| Xanh lơ | Một công cụ đang chạy. |
| Xanh lá | Một lượt vừa kết thúc (trong 2,5 giây). |
| Hồng | Đã dùng từ 90% giới hạn 5 giờ, hoặc sẽ dùng hết trong vòng 30 phút theo tốc độ trung bình đến lúc này. |
| Màu vốn có của đèn | Các trường hợp khác. |

Ngay cả khi không có gì đang chạy, đèn quét vẫn sáng để hiện màu, và than hồng của lửa trại hay bấc nến cũng mang màu đó. Khi đặt `NO_COLOR`, đèn quét báo hiệu bằng cách đứng yên và sáng, không có màu.

Trạng thái phiên đứng trước `tok/s` cho biết cùng trạng thái đó bằng chữ: theo thứ tự trong bảng là `waiting`, `ctx full`, `tool`, `done` và `5h low`; các trường hợp khác là `working` khi đang làm việc hoặc `idle` khi nghỉ. Nhờ vậy bạn vẫn biết trạng thái khi dùng bảng chữ, vốn không đổi màu, và trong terminal có `NO_COLOR`. `tool` và màu của nó còn hiện thêm một giây sau khi công cụ kết thúc để không nhấp nháy khi nhiều công cụ ngắn chạy liên tiếp.

Khi ngữ cảnh đã đầy hoặc vượt 90% cửa sổ, hoặc giới hạn 5 giờ sắp hết, hình vẽ cũng thay đổi: ô tô nháy đèn khẩn cấp, nến ngắn lại, còn tên lửa sáng đèn báo nhiên liệu và ngọn lửa yếu đi. Ly cà phê gần cạn, bể cá vơi nước, và đèn tín hiệu đỏ nháy bên cạnh tàu. Khi nghỉ, đèn sáng liên tục thay vì nháy. Các loại đèn khác chỉ báo bằng màu và chữ. Với đồng hồ cát, phần cát phía trên chuyển đỏ khi giới hạn 5 giờ còn 15% trở xuống. Với núi lửa, dung nham tràn xuống sườn núi, cả khi nghỉ, khi đã dùng từ 90% cửa sổ ngữ cảnh trở lên. Pin chuyển sang màu cam khi cửa sổ ngữ cảnh còn 30% trở xuống, và đỏ khi còn 10%. Bầu trời của hình thời tiết chuyển từ xanh sang cam rồi đỏ khi giới hạn 5 giờ được dùng dần.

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

### Khi một mục hiện `--` hoặc không xuất hiện

- **Chưa biết giá trị.** Mục vẫn nằm đúng vị trí với giá trị ban đầu: `0` cho những gì được đếm, `--` cho những gì chưa thể biết. `context` có giá trị sau câu trả lời đầu tiên. `effort` ban đầu hiện mức bạn đã đặt hoặc mức dùng gần nhất với mô hình đó; nếu không có cả hai, mục này có giá trị sau yêu cầu đầu tiên.
- **Không đủ chỗ.** Dòng trạng thái có tổng cộng năm hàng. Nếu `statusLine` của riêng bạn chiếm ba hàng thì ngoài đèn quét chỉ còn chỗ cho một dòng, và các dòng cuối bị ẩn trước. `Ẩn dòng trạng thái của bạn` trong bảng cài đặt sẽ giải phóng chỗ.
- **Mô hình không có giới hạn riêng.** `week-opus`, `week-sonnet` và `week-fable` giữ nguyên `--` nếu tài khoản của bạn không có giới hạn hằng tuần cho mô hình đó.
- **Bạn không dùng gói đăng ký.** Các mục `5h` và `week` giữ nguyên `--` nếu bạn không đăng nhập bằng gói đăng ký claude.ai.
- **Git cũ hơn 2.26.** `diff` không hiển thị: trước khi đọc diff, zcar đọc cấu hình Git, việc này cần Git 2.26 trở lên.

## Dùng trong Codex CLI (thử nghiệm)

Cũng kho mã này có thể cài làm plugin của Codex CLI. Dòng trạng thái tùy chỉnh vẫn là tính năng thử nghiệm của Codex và có thể thay đổi.
Cần Codex CLI 0.173 trở lên và Node.js 22.18 trở lên.

```
codex features enable tui_extensions_statusline
codex plugin marketplace add stepanowon/zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

Khởi động lại Codex, rồi chọn `/statusline` → **Choose a status line provider** → **zcar statusline**.

Chỉ gửi `$zcar` để mở màn hình cài đặt trong cửa sổ mới (Windows), hoặc viết tiếp thay đổi, chẳng hạn `$zcar owl`.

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
- Ánh sáng: `scanner` (mặc định), `kitt` / `car` (ô tô), `fire` (lửa trại), `candle` (nến), `wave` (sóng biển), `rocket` (tên lửa), `penguin` (chim cánh cụt), `cat` (mèo), `puppy` (cún con), `owl` (cú mèo), `coffee` (cà phê), `fish` (bể cá), `train` (tàu hỏa), `hourglass` (đồng hồ cát), `volcano` (núi lửa), `ecg` (điện tâm đồ), `battery` (pin), `weather` (thời tiết) hoặc `sign` (bảng chữ)
- `$zcar sign một / hai`: hiện chữ của riêng bạn trên bảng, một hoặc hai dòng, mỗi dòng tối đa 30 cột.
- Những mục mà Codex không gửi giá trị sẽ hiện `0` hoặc `--`.

| Ô tô `$zcar car` hoặc `$zcar kitt` |
| :---: |
| ![Dòng trạng thái ba hàng trong Codex CLI với ô tô gắn đèn quét](images/codex-car.png) |

Codex chỉ vẽ lại dòng trạng thái mỗi giây một lần, nên trong lúc dùng token, ánh đèn quét di chuyển theo từng nấc với một tốc độ duy nhất, còn lửa trại và nến đổi hình mỗi giây một lần. Chỉ có ba hàng được hiện, vì vậy các mục ở dòng thứ ba và thứ tư nằm tiếp sau chi phí. Chi tiết và cách gỡ bỏ có trong [codex/README.vi.md](codex/README.vi.md).

### Cập nhật

Chạy lệnh sau từ terminal, rồi thoát Codex và mở lại. Cài đặt của bạn được giữ nguyên.

```
codex plugin marketplace upgrade zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

## Dùng trong Antigravity CLI (thử nghiệm)

Những hình và mục đó cũng có thể hiện trên bốn hàng của dòng trạng thái Antigravity CLI (`agy`). Đây vẫn là bản thử nghiệm.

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

Đổi hình, các mục và màu bằng `/zcar`. `agy` chỉ cập nhật dòng trạng thái khi trạng thái của nó thay đổi, nên hình không chuyển động liên tục mà đổi tư thế ở mỗi lần cập nhật. Chi tiết và cách gỡ bỏ có trong [agy/README.vi.md](agy/README.vi.md).

### Cập nhật

Chạy lệnh sau từ terminal, rồi thoát `agy` và mở lại. Cài đặt của bạn được giữ nguyên.

```
agy plugin install https://github.com/stepanowon/zcar-statusline
```

## Nâng cấp và gỡ cài đặt

### Nâng cấp từ phiên bản cũ

Những thiết lập đã lưu bằng `/zcar` vẫn được giữ nguyên khi nâng cấp.

**Trong Claude Code**

1. Gõ `/plugin`, mở thẻ **Marketplaces** và chọn `zcar-statusline`.
2. Chọn **Update marketplace**. Danh sách được làm mới và plugin được cập nhật.
3. Gõ `/reload-plugins` để áp dụng ngay cho phiên đang mở. Nếu không, bản mới sẽ được áp dụng vào lần khởi động Claude Code tiếp theo.

Bật tự động cập nhật (auto-update) trong cùng menu đó để tự động nhận các phiên bản sau.

Khi có phiên bản mới, zcar sẽ báo cho bạn: một thông báo (toast), mỗi phiên bản một lần, và một dòng ở đầu bảng `/zcar` hướng dẫn cách cập nhật cho đến khi bạn cập nhật. zcar đọc phiên bản từ `plugin.json` trên GitHub tối đa một lần mỗi ngày, và không kiểm tra khi `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` được đặt.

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
- **Git không chạy lệnh nào do thư mục đặt ra.** `branch` và `diff` chạy `git` trong thư mục làm việc vài giây một lần. Một thư mục đi kèm `.git` riêng, chẳng hạn được giải nén từ tệp nén, có thể ghi trong cấu hình những lệnh mà `git diff` sẽ chạy: `core.fsmonitor`, hoặc `clean` hay `process` của một bộ lọc. zcar tắt chúng đi. Các bộ lọc trong cấu hình Git của chính bạn, như của Git LFS, vẫn hoạt động; thay đổi ở các tệp chịu bộ lọc do thư mục đặt ra được đếm khi không qua bộ lọc, và thay đổi bên trong submodule không được đếm. Đã sửa ở 0.8.4 (0.2.4 cho Codex). Từ 0.11.1 (0.3.1 cho Codex), `git diff` cũng không còn tải các đối tượng bị thiếu từ remote do thư mục chỉ định, việc có thể chạy `core.sshCommand` của nó, và ở bản dành cho Codex, trên Windows, tệp `git.exe` nằm trong thư mục không còn được chạy thay cho Git. Hãy cập nhật nếu bạn đang dùng phiên bản cũ hơn.

## Giấy phép

[MIT](LICENSE)
