# zcar-statusline

[한국어](README.md) | [English](README.en.md) | [日本語](README.ja.md) | **简体中文** | [Español](README.es.md) | [Português](README.pt.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Tiếng Việt](README.vi.md)

<a href="https://namu.wiki/w/%EC%A0%84%EA%B2%A9%20Z%20%EC%9E%91%EC%A0%84"><img src="images/knight-rider.png" alt="大卫·哈塞尔霍夫坐在 KITT 的引擎盖上竖起大拇指（点击前往韩语的 Namuwiki）" width="270" align="left" hspace="12"></a>
把美剧《霹雳游侠》（*Knight Rider*）中 KITT 的红色“眼睛”放进 Claude Code 状态栏的插件。
消耗的 token 越多，红光左右扫动得越快，旁边还会显示本次会话的 token 总数和费用。
默认显示一辆带扫描灯的汽车，你也可以把它[换成](#选择灯光)单独的扫描灯、篝火、蜡烛、敲键盘的猫、摇摇摆摆的企鹅、海浪、火箭，或显示你自己文字的电子屏。
模型、上下文、Git、用量限额等项目也可以自由选择显示，无需再安装其他状态栏工具。

<br clear="left"><br>

在桌面应用中，与所选灯光相配的场景会[出现在对话后面](#对话背景)，并在 Claude 工作时动起来。用 `/zcar backdrop` 关闭或开启。

![Claude 桌面应用的实际画面：对话后面是黄昏时的沙漠公路，右下方有一辆亮着红灯的黑色汽车，提示符上方是状态栏](images/desktop.webp)

在 Claude Code 中用以下命令安装。系统要求和其他安装方法见[安装](#安装)。

```
/plugin install zcar-statusline --marketplace stepanowon/zcar-statusline
```

- [预览](#预览)：[对话背景](#对话背景) · [状态栏灯光](#状态栏灯光) · [提示符上方的效果](#提示符上方的效果)
- [安装](#安装)
- [设置](#设置)
- [如何看懂显示内容](#如何看懂显示内容)
- [在 Codex CLI 中使用（实验性）](#在-codex-cli-中使用实验性)
- [在 Antigravity CLI 中使用（实验性）](#在-antigravity-cli-中使用实验性)
- [升级与卸载](#升级与卸载)
- [注意事项](#注意事项)

## 预览

### 对话背景

![20 种背景连同命令逐一横向切换的动画](images/backdrops.webp)

<h3><details>
<summary>查看全部</summary>

![20 种灯光的背景：城市下的红光、沙漠公路上的黑色汽车、篝火、蜡烛、灯塔与海豚、火箭、企鹅、屋顶上的猫、小狗、猫头鹰、咖啡杯、鱼、蒸汽火车、在韩屋院子里行大礼的男孩和女孩、月光沙漠中的沙漏、观看火山喷发的恐龙、夜间病房里熟睡的玩具熊和心电监护仪、靠着大电池充电打盹的机器人、暴风雨中撑伞的青蛙，以及电子屏](images/backdrops.png)

</details></h3>

<br>

在桌面应用的 Code 标签页中，对话后面会出现与所选灯光相配的动态场景。篝火在夜晚森林的帐篷旁燃烧，鱼缸变成海底，火车驶过山间石桥，电子屏则显示你自己写的文字。更换灯光时背景也随之改变。场景只在会话工作时活动，工作结束后几秒内停下，下次工作时从停下的地方继续。

背景默认开启，输入 `/zcar backdrop` 可关闭或重新开启，背景右上角也会提示这个命令。终端中的效果保持不变。你的选择在之后的会话中也会保留。在终端和 VS Code 中不显示。

所有场景都是暗色的，因此显示期间应用会处于深色模式。应用同一时间只能有一个主题，所以背景会取代其他插件的主题。用 `/zcar backdrop off` 关闭背景并打开新会话后，原来的主题就会恢复。

### 状态栏灯光

这些是显示在状态栏中的图案。各状态下的动作见[选择灯光](#选择灯光)。

| 默认 · 汽车 `/zcar car` 或 `/zcar kitt` |
| :---: |
| ![动画：车头的灯光左右移动，工作结束后熄灭](images/kitt.gif) |
| **扫描灯 `/zcar scanner`** |
| ![动画：红光左右扫动，token 用量增加时加快，工作结束后熄灭](images/scanner.gif) |

| 篝火<br>`/zcar fire` | 蜡烛<br>`/zcar candle` | 海浪<br>`/zcar wave` | 火箭<br>`/zcar rocket` |
| :---: | :---: | :---: | :---: |
| ![动画：篝火在木柴上燃烧，工作结束后渐渐变成余烬](images/campfire.gif) | ![动画：烛火摇曳，工作结束后熄灭，只留下发红的烛芯](images/candle.gif) | ![动画：平静的海面涌起波浪，工作结束后恢复平静](images/wave.gif) | ![动画：火箭喷着火焰离开发射台，工作结束后落回](images/rocket.gif) |
| **企鹅**<br>`/zcar penguin` | **猫**<br>`/zcar cat` | **小狗**<br>`/zcar puppy` | **猫头鹰**<br>`/zcar owl` |
| ![动画：企鹅在冰面上摇摇摆摆地走，工作结束后站在中间](images/penguin.gif) | ![动画：睡着的猫醒来敲键盘，工作结束后又睡着](images/cat.gif) | ![动画：在球旁睡觉的小狗醒来追着弹跳的球跑，工作结束后又睡着](images/puppy.gif) | ![动画：在树枝上睡觉的猫头鹰醒来四处张望，工作结束后又睡着](images/owl.gif) |
| **咖啡**<br>`/zcar coffee` | **鱼缸**<br>`/zcar fish` | **火车**<br>`/zcar train` | **电子屏**<br>`/zcar sign` |
| ![动画：凉咖啡冒出热气，沸腾溢出，工作结束后平静下来](images/coffee.gif) | ![动画：在缸底休息的鱼游动起来，工作结束后又沉到缸底](images/fish.gif) | ![动画：停着的蒸汽火车冒着烟行驶，工作结束后停下](images/train.gif) | ![动画：电子屏上你自己写的两行文字依次向下、上、左、右移动](images/sign.gif) |
| **沙漏**<br>`/zcar hourglass` | **火山**<br>`/zcar volcano` | **心电图**<br>`/zcar ecg` | **电池**<br>`/zcar battery` |
| ![动画：沙漏中的沙子流下，随后加快，上方所剩不多时变红](images/hourglass.gif) | ![动画：火山冒烟，熔岩上升，喷发并溢出，随后平息](images/volcano.gif) | ![动画：心脏跳动，心电图随之流动并加快，工作结束后变平](images/ecg.gif) | ![动画：电池的格子依次闪亮，闪电划过，电量减少后变红](images/battery.gif) |
| **天气**<br>`/zcar weather` | | | |
| ![动画：晴空转多云下雨，再到雷暴，限额减少时天空变红](images/weather.gif) | | | |

### 提示符上方的效果

所选灯光的形象会出现在提示符上方，各有各的动作：汽车飞驰并腾空跃起，猫走走停停地追毛线球，小狗追着弹跳的球跑，企鹅摇摇摆摆走几步后趴下滑行。火箭在星星间穿行，火车冒着烟驶过，海豚跃出波浪，火苗依次点亮蜡烛。猫头鹰飞来落在树枝上，四处张望后又飞走。沙漏滚进来，停在中间等沙子流完，再滚走。火山里的熔岩越涨越高，直到喷发，把岩石抛到地面，熔岩流下后又恢复平静。心电图横穿画面，途中画出一颗心，填满后开始跳动。电池通过电线充电，充满后迸出电光，再依次点亮两旁的灯泡。天气由晴转雨，再到雷暴，最后出现彩虹。

![像素点绘制的汽车在提示符上方来回行驶并跃起，右下方显示 Toggle Effect : /zcar effect 的动画](images/effect.gif)

![像素点绘制的猫头鹰飞到提示符上方，落在树枝上四处张望后又飞走的动画](images/effect-owl.gif)

![像素点绘制的沙漏滚进来，沙子流完后再滚走的动画](images/effect-hourglass.gif)

![像素点绘制的火山喷发、抛出岩石、熔岩流过地面后平息的动画](images/effect-volcano.gif)

![像素点绘制的心电图横穿画面，途中画出一颗心并让它跳动的动画](images/effect-ecg.gif)

![像素点绘制的电池充电、迸出电光并点亮两旁灯泡的动画](images/effect-battery.gif)

![像素点绘制的太阳、云和雷雨依次经过，最后出现彩虹的动画](images/effect-weather.gif)

无论使用多少令牌，速度都保持不变；更换灯光时形象也随之改变。默认开启，可用 `/zcar effect` 关闭或重新开启，形象下方也会显示关闭方法。[对话背景](#对话背景)则单独开关。形象与状态栏的灯光一样用像素点绘制，在关闭颜色的终端中则绘制为剪影，眼睛、窗户等细节留空。连同这行提示最多占八行，不足六行时不显示。仅在终端中显示，面板中没有按钮。

## 安装

### 环境要求

- 建议使用 Claude Code 2.1.348 或更高版本（本插件在该版本上开发和测试）
- 在终端中运行的 Claude Code、桌面应用的 Code 标签页（本地会话）或 VS Code 扩展
- 建议使用支持真彩色的终端

### 在 Claude Code 中安装

```
/plugin install zcar-statusline --marketplace stepanowon/zcar-statusline
```

出现 `Add marketplace?` 时按 `y`，然后选择安装范围（scope）。如果想在所有项目中使用，请选择 user。

### 在 shell 中安装

```
claude plugin install zcar-statusline --marketplace stepanowon/zcar-statusline
```

已经打开的 Claude Code 需要重新启动才会生效。如果已经安装过，请参阅[从旧版本升级](#从旧版本升级)。

## 设置

### 在面板中选择

在 Claude Code 中输入 `/zcar` 即可打开设置面板。更改会立即反映到状态栏，并在以后的会话中保留。

| 按键 | 操作 |
| --- | --- |
| ↑ ↓ 或 Tab | 在项目之间移动 |
| 空格键 | 按 `关闭 → 第 1 行 → 第 2 行 → 第 3 行 → 第 4 行` 的顺序切换所选项目 |
| ← → | 在所在行内前后移动所选项目（在按钮上则是在按钮之间移动） |
| Esc | 关闭面板 |

项目前的 `[1]` 至 `[4]` 表示所在的行，`[ ]` 表示已关闭。顶部的按钮同样用方向键移动、用空格键按下。面板顶部也会提示这一顺序，按钮下方还有为 GitHub 仓库加星标的链接。如果已登录 GitHub CLI（`gh`），打开面板时会检查你是否已加星标；若尚未加，则显示 `★ 在 GitHub 上加星标` 按钮来代替链接。只有按下该按钮时才会加星标。

| 按钮 | 操作 |
| --- | --- |
| `推荐配置` | 使用推荐配置 |
| `关闭所有添加项` | 关闭所有已添加的项目（你自己的 `statusLine` 输出会保留） |
| `隐藏原有状态栏` / `显示原有状态栏` | 隐藏 / 重新显示你自己的 `statusLine` 输出 |
| `颜色: …` | 更换项目交替使用的两种颜色 |
| `灯光: …` | 按 `kitt → fire → candle → wave → rocket → penguin → cat → puppy → owl → coffee → fish → train → sebae → hourglass → volcano → ecg → battery → weather → sign → scanner` 的顺序切换 |
| `完成通知（1 分钟以上）: …` | 开启 / 关闭长时间任务的完成通知 |
| `语言: …` | 在 `auto`（系统语言）和九种语言之间依次切换 |

### 用命令设置

项目会按你输入的顺序显示。用 `/` 换行，最多四行。第 4 行的项目接在最后一行的 `tok/s`、`total` 和费用右侧。要留空某些行，只输入 `/` 即可，例如 `/zcar model / / / cwd duration`。终端较窄时会从右端截断。

```
/zcar model effort branch diff / context 5h 5h-reset week
```

| 命令 | 操作 |
| --- | --- |
| `/zcar` | 打开设置面板 |
| `/zcar <项目> … / <项目> …` | 只按顺序显示所写的项目 |
| `/zcar default` | 使用推荐配置 |
| `/zcar off` | 关闭所有已添加的项目（扫描灯、篝火或蜡烛会保留） |
| `/zcar <灯光>` | 切换为[选择灯光](#选择灯光)表格中的灯光（例如 `/zcar fire`） |
| `/zcar sign 第一行 / 第二行` | 在电子屏上显示自己的文字 |
| `/zcar effect` / `/zcar effect on` / `/zcar effect off` | 让灯光的形象出现在提示符上方 / 收回 |
| `/zcar backdrop` / `/zcar backdrop on` / `/zcar backdrop off` | 在对话后面显示灯光的背景 / 隐藏 |
| `/zcar color <颜色> <颜色>` | 设置项目交替使用的两种颜色 |
| `/zcar color off` | 关闭项目颜色 |
| `/zcar lang <语言>` | 更改设置界面的语言 |
| `/zcar lang auto` | 跟随系统语言 |
| `/zcar notify on` / `/zcar notify off` | 用时 1 分钟以上的任务结束时通知 / 不通知（默认关闭） |

输入 `/zcar notify on` 后，用时 1 分钟以上的任务结束时会弹出提示，并通过 Claude Code 中设置的通知渠道（`preferredNotifChannel`）通知您。根据终端和设置，可能是桌面通知或响铃；两者都不支持的终端只显示弹出提示。用时包括等待您回复的时间。

在面板中开启的项目会排在该行末尾，可用 ← → 调整顺序。要一次排好全部顺序，用命令更方便。

### 选择灯光

刚安装时，左侧四行显示带扫描灯的汽车。输入 `/zcar fire` 后，左侧四行会燃起篝火，取代汽车。所选项目显示在右侧第 1 至 3 行，会话状态、`tok/s`、token 总数和费用显示在第 4 行，第 4 行的项目接在其后。输入 `/zcar candle` 则会点亮宽度约为一半的蜡烛。输入 `/zcar scanner` 则只在最后一行显示扫描灯，用 `/zcar kitt` 可以切换回汽车。面板中的 `灯光` 按钮也能切换。

| 灯光 | 空闲时 | 工作时 | 使用大量 token 时 |
| --- | --- | --- | --- |
| 汽车 `/zcar kitt` 或 `/zcar car` | 灯光熄灭，停着 | 车头的灯光左右移动 | 灯光更快 |
| 扫描灯 `/zcar scanner` | 灯光熄灭 | 灯光左右移动 | 灯光更快 |
| 篝火 `/zcar fire` | 只剩木柴和余烬 | 燃烧 | 火焰更高、更活跃 |
| 蜡烛 `/zcar candle` | 只剩发红的烛芯 | 摇曳燃烧 | 火焰更高、更活跃 |
| 海浪 `/zcar wave` | 平静 | 起伏 | 更高、更快并泛起浪花 |
| 火箭 `/zcar rocket` | 停在发射台上 | 起飞 | 火焰更长 |
| 企鹅 `/zcar penguin` | 站在冰面中间 | 左右摇摆地走来走去 | 拍打翅膀，雪也下得更大 |
| 猫 `/zcar cat` | 睡觉 | 敲键盘 | 竖起尾巴，敲得更快 |
| 小狗 `/zcar puppy` | 在球旁睡觉 | 追着弹跳的球跑 | 吐出舌头，球弹得更高 |
| 猫头鹰 `/zcar owl` | 在树枝上睡觉 | 转头四处张望 | 睁大眼睛，拍打翅膀 |
| 咖啡 `/zcar coffee` | 凉掉的咖啡 | 冒出热气 | 沸腾溢出 |
| 鱼缸 `/zcar fish` | 鱼在缸底休息 | 左右游动 | 游得更快，气泡更多 |
| 火车 `/zcar train` | 停在站台 | 冒着烟行驶 | 开得更快，烟拖得更长 |
| 沙漏 `/zcar hourglass` | 沙子静止；上方的沙子是 5 小时限额的剩余量 | 沙子流下 | 流得更快，沙粒跃起 |
| 火山 `/zcar volcano` | 只冒烟；里面的熔岩是上下文用量 | 熔岩沸腾，从火山口微微喷溅 | 喷发，熔岩沿山坡流下 |
| 心电图 `/zcar ecg` | 一条平线 | 心脏跳动，规律的心跳流过 | 心跳更密更高，刚才的走势仍可看到 |
| 电池 `/zcar battery` | 柔和地亮着，电量为剩余上下文 | 格子依次闪亮 | 闪电划过，格子快速闪烁 |
| 天气 `/zcar weather` | 晴空和太阳，天空颜色表示 5 小时限额的剩余量 | 云朵飘过，下起雨 | 雷暴 |

输入 `/zcar sign 今天也加油 / 没有 bug 的一天`，电子屏上就会显示你自己的文字。工作时两行一起依次向下、上、左、右移动，并在中间短暂停留；空闲时停在中间。两行使用项目的两种颜色，与其他灯光不同，不随状态变色。每行最多 30 列（15 个汉字），只写一行也可以。`/zcar sign` 会重新显示已保存的文字。

要显示两行，请在 `sign` 后输入文字，并在换行处加一个前后带空格的半角 `/`。

```
/zcar sign 今天也加油 / 没有 bug 的一天
```

逗号不会换行，而是原样显示在文字中，也不需要加引号。省略 `sign` 时，文字会被当作项目名称而报错。

- 如果同时显示你自己的 `statusLine` 输出，它会位于图案右侧的最上方，项目则使用剩余的行。
- 可用的行不足四行时，图案也会画得更小。
- 在 Codex CLI 中，通过 `$zcar` 选择。Codex 的状态栏最多显示三行，因此图案的高度为三行。
- 在 Antigravity CLI 中，通过 `/zcar` 选择。高度与 Claude Code 中一样为四行。

### 可选项目

| 名称 | 显示内容 | 示例 |
| --- | --- | --- |
| `model` | 模型 | `Opus 5.5` |
| `effort` | 思考强度（Thinking effort） | `effort high` |
| `context` | 上下文用量（token 数和百分比） | `ctx 230.0k/1M 23%` |
| `branch` | Git 分支 | `git main` |
| `diff` | 未提交的更改（已跟踪的文件） | `+81 -45` |
| `5h` / `5h-reset` | 5 小时时段的用量 / 距离重置的时间 | `5h 7%` / `5h reset 1h 28m` |
| `week` / `week-reset` | 每周用量 / 距离重置的时间 | `week 5%` / `week reset 3d 4h` |
| `5h-pace` / `week-pace` | 按限额时段开始以来的平均速度继续使用时的预测：若在重置前用完，显示距用完的时间，否则显示重置时的用量（时段的前 5% 显示 `--`） | `5h pace ~64%` / `5h pace out in 1h 20m` |
| `week-opus` / `week-sonnet` / `week-fable` | 单个模型的每周用量 | `week opus 12%` |
| `cwd` | 工作目录 | `~/app` |
| `tokens` | 会话的输入（含缓存写入）/ 输出 / 缓存读取 token | `in 5.2k out 613 cached 39.8k` |
| `cache-hit` | 输入中从缓存读取的比例 | `cache hit 93%` |
| `duration` | 会话已持续的时间 | `session 1h 5m` |
| `turns` | 已发送的提示词数量 | `prompts 12` |
| `version` | Claude Code 版本 | `v2.1.348` |

推荐配置为 `model effort branch diff cwd / context 5h 5h-reset week week-reset`。

用量达到 60% 时变为黄色，达到 85% 时变为红色。数值会在每次请求前后以及每 10 秒刷新一次；单个模型的每周用量最多每 5 分钟查询一次。

如果数值显示 `--` 或项目没有出现，请查看[原因](#项目显示----或没有出现时)。

### 项目颜色

选择两种颜色后，各项目会交替使用它们作为背景色，并配上与之相称的文字颜色，分隔符 `|` 则不再显示。最后一行的 `tok/s`、`total` 和费用也是如此。默认值为 `amber + blue`；如果旧版本保存的设置中没有颜色，则保持关闭。每按一次面板中的 `颜色` 按钮，就会切换到下一组：

`amber + blue → cyan + pink → teal + purple → amber + purple → teal + pink → cyan + purple → off → amber + blue`

用命令可以选择任意两种颜色。从明亮背景配深色文字的 `cyan`、`teal`、`amber` 和深色背景配浅色文字的 `blue`、`purple`、`pink` 中各选一种，区分度最好。

```
/zcar color teal pink
```

用量警告（黄色、红色）以及 `diff` 的绿色和红色仍作为文字颜色保留，并会调整为适合各背景的色调。在设置了 `NO_COLOR` 的终端中不显示项目颜色。

### 语言

设置面板、`/zcar` 的说明和回复以及新版本通知会使用系统语言；如果不支持该语言，则使用英语。要自行选择，请输入例如 `/zcar lang zh`。可选语言为 `en`, `ko`, `ja`, `zh`, `es`, `pt`, `fr`, `de`, `vi`；只输入 `/zcar lang` 会显示当前语言。状态栏中的短标签（`ctx`、`5h reset` 等）和在 `/zcar` 后输入的名称在任何语言下都是英语。

## 如何看懂显示内容

![状态栏：模型、思考强度、Git、上下文、用量限额和 token 明细以带背景色的三行显示，左侧是带扫描灯的汽车，最后一行是会话状态、每秒 token 数、token 总数和费用](images/color-snapshot.png)

| 显示 | 含义 |
| --- | --- |
| 汽车、扫描灯 | 最近 5 秒消耗的 token 越多，扫动越快。工作结束后会减速并熄灭。 |
| 篝火、蜡烛 | 最近 5 秒消耗的 token 越多，火焰越高、越活跃。工作结束后火势渐弱。 |
| `working` | 会话当前的状态。无论选择哪些项目，始终显示在 `tok/s` 之前。 |
| `1.2k tok/s` | 最近 5 秒平均每秒的 token 数；空闲时为 `0 tok/s` |
| `total 2.73M tok` | 本次会话使用的全部 token |
| `~$3.41` | 本次会话的估算费用，与 `/cost` 的数值相同 |

在通过环境变量 `NO_COLOR` 关闭颜色的终端中，扫描灯的明暗用深浅不同的字符（`·░▒▓█`）表示，其他灯光用 ASCII 艺术绘制，汽车上的扫描灯也用深浅字符表示。

![无彩色状态栏：汽车用线条绘制，灯光用深浅不同的字符表示](images/no-color-snapshot.png)

![不使用颜色绘制的汽车、扫描灯、篝火、蜡烛、波浪、火箭、企鹅、猫、小狗、猫头鹰、咖啡、鱼缸和火车在工作时活动、工作结束后静止的动画](images/no-color-lights.gif)

### 扫描灯速度与火势

| 5 秒平均值 | 扫描灯速度 | 篝火或蜡烛的火势 |
| --- | --- | --- |
| 0 tok/s（工作中，例如正在运行工具） | 每秒 4 格 | 75% |
| 60 tok/s | 每秒约 23 格 | 约 87% |
| 700 tok/s | 每秒约 35 格 | 约 94% |
| 5,000 tok/s 及以上 | 每秒 44 格（最高速度） | 100% |

### 灯光颜色

扫描灯、篝火和蜡烛会根据 Claude 正在做的事改变颜色。多个条件同时成立时，表中靠上的颜色优先。

| 颜色 | 何时 |
| --- | --- |
| 琥珀色，闪烁 | 有提示在等你回应：权限确认、提问或对话框。闪烁一分钟后保持常亮。 |
| 紫色 | 上下文达到自动压缩（auto-compact）运行的位置；若自动压缩已关闭，则为窗口的 85%。 |
| 青色 | 有工具正在运行。 |
| 绿色 | 一轮刚刚结束（持续 2.5 秒）。 |
| 粉色 | 5 小时限额已用 90% 以上，或按目前的平均速度将在 30 分钟内用完。 |
| 原本的颜色 | 其他情况。 |

即使没有任何东西在运行，扫描灯也会保持点亮来显示颜色，篝火的余烬和蜡烛的灯芯也会呈现该颜色。设置了 `NO_COLOR` 的终端不显示颜色，而是让扫描灯停住并保持点亮来提示。

`tok/s` 前的会话状态用文字显示同样的状态：按表中从上到下的顺序为 `waiting`、`ctx full`、`tool`、`done`、`5h low`，其他情况下工作时为 `working`，空闲时为 `idle`。使用不变色的电子屏或 `NO_COLOR` 终端时，也能知道当前状态。为避免连续运行短工具时闪烁，`tool` 及其颜色会在工具结束后再保留 1 秒。

当上下文已满或超过窗口的 90%，或 5 小时限额所剩不多时，图案也会变化：汽车闪烁双闪灯，蜡烛变短，火箭亮起燃油灯且火焰变弱。咖啡只剩杯底，鱼缸水位下降，火车旁的红色信号灯闪烁。空闲时灯保持点亮，不闪烁。其他灯光只用颜色和文字提示。沙漏则在 5 小时限额剩余 15% 或更少时，上方的沙子变红。火山则在上下文用量达到窗口的 90% 或以上时，空闲时熔岩也会溢出山坡。电池在上下文窗口剩余 30% 或更少时变为橙色，10% 或更少时变红。天气的天空会随着 5 小时限额的消耗由蓝变橙再变红。

### 统计范围

| Token | `tok/s` | `total` |
| --- | :---: | :---: |
| 输入 | ✓ | ✓ |
| 缓存写入 | ✓ | ✓ |
| 输出 | ✓ | ✓ |
| 缓存读取 | | ✓ |

- 包含子代理（subagent）使用的 token。
- 缓存读取不计入 `tok/s`，因为每次请求都会重新读取整个对话，计入的话扫描灯会一直保持最高速度。
- 仍在生成的输出按其长度估算，响应结束后再用 API 返回的数值校正。

### 项目显示 `--` 或没有出现时

- **尚不知道它的值：** 项目会以初始值显示在原来的位置：计数类的值为 `0`，尚无法得知的值为 `--`。`context` 在首次响应后更新。`effort` 先显示你设置的级别，或该模型上次使用的级别；两者都没有时，会在首次请求后更新。
- **空间不足：** 状态栏总共有五行。如果你自己的 `statusLine` 占用三行，除扫描灯外只能再放一行，并从最后一行开始隐藏。用面板中的 `隐藏原有状态栏` 可以腾出空间。
- **该模型没有单独的限额：** 如果你的账户没有该模型的每周限额，`week-opus`、`week-sonnet` 和 `week-fable` 会一直显示 `--`。
- **没有使用订阅：** 如果没有用 claude.ai 订阅登录，`5h` 和 `week` 系列项目会一直显示 `--`。
- **Git 版本低于 2.26：** 不显示 `diff`。读取 diff 之前要先读取 Git 配置，这需要 Git 2.26 或更高版本。

## 在 Codex CLI 中使用（实验性）

同一个仓库也可以作为 Codex CLI 插件安装。自定义状态栏仍是 Codex 的实验性功能，今后可能会有变化。
需要 Codex CLI 0.173 或更高版本，以及 Node.js 22.18 或更高版本。

```
codex features enable tui_extensions_statusline
codex plugin marketplace add stepanowon/zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

重新启动 Codex，然后选择 `/statusline` → **Choose a status line provider** → **zcar statusline**。

只发送 `$zcar` 会在新窗口中打开设置界面（Windows），也可以在后面直接写上更改内容，例如 `$zcar owl`。

| 输入 | 作用 |
| --- | --- |
| `$zcar` | 在新窗口中打开设置界面 |
| `$zcar owl`, `$zcar kitt` … | 选择图案 |
| `$zcar sign 第一行 / 第二行` | 在电子屏上显示自己的文字（一到两行） |
| `$zcar model effort branch / context 5h week` | 选择项目 |
| `$zcar color amber blue`, `$zcar color off` | 选择项目的两种背景色，或关闭 |
| `$zcar off` | 关闭所有项目 |
| `$zcar default` | 仅将项目恢复为推荐配置 |

用 `/` 换行，更改约 1 秒后生效。

| 项目 | 显示内容 |
| --- | --- |
| `model` | 模型 |
| `effort` | 推理强度 |
| `context` | 上下文用量及其占窗口的比例 |
| `branch` | Git 分支 |
| `diff` | 自上次提交以来增加和删除的行数 |
| `5h` | 5 小时限额的用量 |
| `5h-reset` | 距离 5 小时限额重置的时间 |
| `week` | 每周限额的用量 |
| `week-reset` | 距离每周限额重置的时间 |
| `cwd` | 工作目录 |
| `tokens` | 输入、输出和缓存的 token |
| `cache-hit` | 提示词缓存命中率 |
| `duration` | 对话创建以来的时间 |
| `version` | Codex 版本 |

- 颜色：从 `cyan teal amber blue purple pink` 中选两种不同的颜色，或 `off`
- 灯光：`scanner`（默认）、`kitt` / `car`（汽车）、`fire`、`candle`、`wave`（海浪）、`rocket`（火箭）、`penguin`（企鹅）、`cat`（猫）、`puppy`（小狗）、`owl`（猫头鹰）、`coffee`（咖啡）、`fish`（鱼缸）、`train`（火车）、`hourglass`（沙漏）、`volcano`（火山）、`ecg`（心电图）、`battery`（电池）、`weather`（天气）或 `sign`（电子屏）
- `$zcar sign 第一行 / 第二行`：在电子屏上显示自己的文字，一行或两行，每行最多 30 列（15 个汉字）。
- Codex 没有提供值的项目会显示 `0` 或 `--`。

| 汽车 `$zcar car` 或 `$zcar kitt` |
| :---: |
| ![Codex CLI 中显示带扫描灯的汽车的三行状态栏](images/codex-car.png) |

Codex 每秒只重绘一次状态栏，因此在消耗 token 期间，扫描灯会以固定速度一格一格地跳动，篝火和蜡烛也每秒变化一次形状。由于只显示三行，第三行和第四行的项目会接在费用之后。详细说明和卸载方法请参阅 [codex/README.zh.md](codex/README.zh.md)。

### 更新

在终端中运行以下命令，然后退出 Codex 并重新启动。设置会保留。

```
codex plugin marketplace upgrade zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

## 在 Antigravity CLI 中使用（实验性）

同样的图案和项目也可以用四行显示在 Antigravity CLI（`agy`）的状态栏中。目前仍是实验性功能。

需要 Antigravity CLI 1.6.2 或更高版本（已在 1.6.4 上确认）、Node.js 22.18 或更高版本，以及 Git。

在终端中安装插件。

```
agy plugin install https://github.com/stepanowon/zcar-statusline
```

然后重新启动 `agy` 并开启状态栏。插件无法自行设置状态栏，因此需要执行一次。

```
/zcar-statusline:agy:zcar on
```

**运行该命令后，必须退出 `agy` 并重新启动**，状态栏才会显示。

`/zcar-statusline:agy:zcar on` 会在 `~/.gemini/antigravity-cli/settings.json` 中设置状态栏。如果你正在使用其他状态栏，它不会改动，而是先告诉你。

用 `/zcar` 更改图案、项目和颜色。`agy` 只在状态变化时更新状态栏，因此图案不会一直动，而是在每次更新时换一个姿势。详细说明和卸载方法请参阅 [agy/README.zh.md](agy/README.zh.md)。

### 更新

在终端中运行以下命令，然后退出 `agy` 并重新启动。设置会保留。

```
agy plugin install https://github.com/stepanowon/zcar-statusline
```

## 升级与卸载

### 从旧版本升级

用 `/zcar` 保存的设置在升级后会保留。

**在 Claude Code 中**

1. 输入 `/plugin`，在 **Marketplaces** 标签页中选择 `zcar-statusline`。
2. 选择 **Update marketplace**，列表会刷新，插件也会更新到新版本。
3. 要立即应用到已打开的会话，请输入 `/reload-plugins`。否则会在下次启动 Claude Code 时自动生效。

在同一菜单中开启自动更新（auto-update）后，以后的新版本会自动安装。

有新版本时 zcar 会提醒你：每个版本弹出一次提示（toast），并在更新之前于 `/zcar` 面板顶部显示更新方法。版本号从 GitHub 上的 `plugin.json` 读取，每天最多一次；设置了 `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` 时不会检查。

**在 shell 中**

依次运行下面两条命令，然后重新启动 Claude Code。第一条命令只刷新列表，因此第二条也必须运行。

```
claude plugin marketplace update zcar-statusline
claude plugin update zcar-statusline@zcar-statusline
```

**查看版本**

用下面的命令查看已安装的版本。

```
claude plugin list
```

### 暂时关闭

在 shell 中运行下面的命令，然后重新启动 Claude Code。要重新开启，请把 `disable` 换成 `enable`。

```
claude plugin disable zcar-statusline@zcar-statusline
```

### 彻底删除

1. 卸载插件。也可以在 Claude Code 中使用 `/plugin uninstall zcar-statusline`。

   ```
   claude plugin uninstall zcar-statusline@zcar-statusline
   ```

   如果安装范围不是 user，请加上 `--scope project` 或 `--scope local`。

2. 删除随之添加的 marketplace。

   ```
   claude plugin marketplace remove zcar-statusline
   ```

3. 用 `/zcar` 保存的设置在卸载后仍会保留。如果不再需要，请删除 `~/.claude/plugins/store/` 中文件名以 `zcar-statusline_` 开头的文件。如果保留，重新安装后设置会恢复。

4. 重新启动已打开的 Claude Code 会话。

如果你曾从 `settings.json` 中删除了 `statusLine`，在重新添加之前状态栏会是空的。

## 注意事项

- **费用是估算值，不是实际账单。** 订阅所涵盖的用量不会按此金额收费。
- 输入 token 在响应结束时一次性计入，因此速度可能会在那一刻突然上升。
- 引擎自行发出的请求（例如压缩对话）不计入 `total`。
- 如果状态栏没有多余的行，扫描灯或火焰会放在你自己的输出左侧，或者不显示。
- **不会执行文件夹自带的 Git 配置里的命令。** `branch` 和 `diff` 每隔几秒会在工作目录中运行 `git`。连同 `.git` 一起拿到的文件夹（例如从压缩包解开的）可以在配置中写入 `git diff` 会执行的命令（`core.fsmonitor`、过滤器的 `clean` 或 `process`），zcar 会把它们关掉再运行。你自己的 Git 配置中的过滤器（例如 Git LFS 的）照常工作；文件夹指定的过滤器所作用的文件，其更改按不经过滤器的内容计算；子模块内的更改不计入。此问题已在 0.8.4（Codex 为 0.2.4）中修复。从 0.11.1（Codex 为 0.3.1）起，`git diff` 也不再从文件夹指定的远程仓库获取缺失的对象，因此不会执行其 `core.sshCommand`；Codex 版在 Windows 上也不再用文件夹里的 `git.exe` 代替 Git 运行。如果你使用的是更早的版本，请更新。

## 许可证

[MIT](LICENSE)
