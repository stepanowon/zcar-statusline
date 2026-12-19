# zcar-statusline

[한국어](README.md) | [English](README.en.md) | [日本語](README.ja.md) | **简体中文** | [Español](README.es.md) | [Português](README.pt.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Tiếng Việt](README.vi.md)

把美剧《霹雳游侠》（*Knight Rider*）中 KITT 的红色“眼睛”放进 Claude Code 状态栏的插件。
消耗的 token 越多，红光左右扫动得越快，旁边还会显示本次会话的 token 总数和费用。
你也可以把扫描灯换成[篝火或蜡烛](#篝火和蜡烛)，在 Claude 工作时看着火焰放松一下。
模型、上下文、Git、用量限额等项目也可以自由选择显示，无需再安装其他状态栏工具。

![动画：红光左右扫动，token 用量增加时加快，工作结束后熄灭](images/scanner.gif)

| 篝火 `/zcar fire` | 蜡烛 `/zcar candle` |
| --- | --- |
| ![动画：篝火在木柴上燃烧，工作结束后渐渐变成余烬](images/campfire.gif) | ![动画：烛火摇曳，工作结束后熄灭，只留下发红的烛芯](images/candle.gif) |

[![大卫·哈塞尔霍夫坐在 KITT 的引擎盖上竖起大拇指（点击前往韩语的 Namuwiki）](images/knight-rider.png)](https://namu.wiki/w/%EC%A0%84%EA%B2%A9%20Z%20%EC%9E%91%EC%A0%84)

- [安装](#安装)
- [设置](#设置)
- [如何看懂显示内容](#如何看懂显示内容)
- [在 Codex CLI 中使用（实验性）](#在-codex-cli-中使用实验性)
- [卸载](#卸载)
- [注意事项](#注意事项)
- [隐私](#隐私)
- [开发](#开发)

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

已经打开的 Claude Code 需要重新启动才会生效。

### 从旧版本升级

用 `/zcar` 保存的设置在升级后会保留。

**在 Claude Code 中**

1. 输入 `/plugin`，在 **Marketplaces** 标签页中选择 `zcar-statusline`。
2. 选择 **Update marketplace**，列表会刷新，插件也会更新到新版本。
3. 要立即应用到已打开的会话，请输入 `/reload-plugins`。否则会在下次启动 Claude Code 时自动生效。

在同一菜单中开启自动更新（auto-update）后，以后的新版本会自动安装。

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

## 设置

### 在面板中选择

在 Claude Code 中输入 `/zcar` 即可打开设置面板。更改会立即反映到状态栏，并在以后的会话中保留。

| 按键 | 操作 |
| --- | --- |
| ↑ ↓ 或 Tab | 在项目之间移动 |
| 空格键 | 按 `关闭 → 第 1 行 → 第 2 行 → 第 3 行` 的顺序切换所选项目 |
| Esc | 关闭面板 |

项目前的 `[1]`、`[2]`、`[3]` 表示所在的行，`[ ]` 表示已关闭。顶部的按钮同样用方向键移动、用空格键按下。面板顶部也会提示这一顺序，按钮下方还有为 GitHub 仓库加星标的链接。

| 按钮 | 操作 |
| --- | --- |
| `Suggested` | 使用推荐配置 |
| `Clear` | 关闭所有已添加的项目 |
| `Hide own status line` / `Show own status line` | 隐藏 / 重新显示你自己的 `statusLine` 输出 |
| `Colors: …` | 更换项目交替使用的两种颜色 |
| `Light: …` | 按 `scanner → fire → candle` 的顺序切换 |

### 用命令设置

项目会按你输入的顺序显示。用 `/` 换行，最多三行。

```
/zcar model effort branch diff / context 5h 5h-reset week
```

| 命令 | 操作 |
| --- | --- |
| `/zcar` | 打开设置面板 |
| `/zcar <项目> … / <项目> …` | 只按顺序显示所写的项目 |
| `/zcar default` | 使用推荐配置 |
| `/zcar off` | 关闭所有已添加的项目（扫描灯、篝火或蜡烛会保留） |
| `/zcar fire` / `/zcar candle` / `/zcar scanner` | 切换为篝火 / 蜡烛 / 扫描灯 |
| `/zcar color <颜色> <颜色>` | 设置项目交替使用的两种颜色 |
| `/zcar color off` | 关闭项目颜色 |

在面板中开启的项目会排在该行末尾，因此需要指定顺序时用命令更方便。

### 篝火和蜡烛

输入 `/zcar fire` 后，左侧四行会燃起篝火，取代扫描灯。所选项目显示在右侧第 1 至 3 行，`tok/s`、token 总数和费用显示在第 4 行。输入 `/zcar candle` 则会点亮宽度约为一半的蜡烛。用 `/zcar scanner` 可以切换回来。面板中的 `Light` 按钮也能切换。

![篝火燃烧时的状态栏](images/campfire.gif)

![蜡烛燃烧时的状态栏](images/candle.gif)

- 消耗的 token 越多，火焰越高、越活跃。工作结束后火势渐弱，篝火只剩木柴和余烬，蜡烛只剩发红的烛芯。
- 如果同时显示你自己的 `statusLine` 输出，它会位于火焰右侧的最上方，项目则使用剩余的行。
- 可用的行不足四行时，火焰也会画得更小。
- 在 Codex CLI 中，通过 `~/.codex/zcar.json` 的 `light` 选择。Codex 的状态栏最多显示三行，因此火焰的高度为三行。

### 项目颜色

选择两种颜色后，各项目会交替使用它们作为背景色，并配上与之相称的文字颜色，分隔符 `|` 则不再显示。最后一行的 `tok/s`、`total` 和费用也是如此。默认值为 `amber + blue`；如果旧版本保存的设置中没有颜色，则保持关闭。每按一次面板中的 `Colors` 按钮，就会切换到下一组：

`amber + blue → cyan + pink → teal + purple → amber + purple → teal + pink → cyan + purple → off → amber + blue`

用命令可以选择任意两种颜色。从明亮背景配深色文字的 `cyan`、`teal`、`amber` 和深色背景配浅色文字的 `blue`、`purple`、`pink` 中各选一种，区分度最好。

```
/zcar color teal pink
```

用量警告（黄色、红色）以及 `diff` 的绿色和红色仍作为文字颜色保留，并会调整为适合各背景的色调。在设置了 `NO_COLOR` 的终端中不显示项目颜色。

### 可选项目

| 名称 | 显示内容 | 示例 |
| --- | --- | --- |
| `model` | 模型 | `Opus 5.5` |
| `effort` | 思考强度（Thinking effort） | `effort high` |
| `context` | 上下文用量（token 数和百分比） | `ctx 46.0k/200k 23%` |
| `branch` | Git 分支 | `git main` |
| `diff` | 未提交的更改（已跟踪的文件） | `+81 -45` |
| `5h` / `5h-reset` | 5 小时时段的用量 / 距离重置的时间 | `5h 7%` / `5h reset 1h 28m` |
| `week` / `week-reset` | 每周用量 / 距离重置的时间 | `week 5%` / `week reset 3d 4h` |
| `week-opus` / `week-sonnet` / `week-fable` | 单个模型的每周用量 | `week opus 12%` |
| `cwd` | 工作目录 | `~/app` |
| `tokens` | 会话的输入（含缓存写入）/ 输出 / 缓存读取 token | `in 5.2k out 613 cached 39.8k` |
| `cache-hit` | 输入中从缓存读取的比例 | `cache hit 93%` |
| `duration` | 会话已持续的时间 | `session 1h 5m` |
| `turns` | 已发送的提示词数量 | `prompts 12` |
| `version` | Claude Code 版本 | `v2.1.348` |

推荐配置为 `model effort branch diff cwd / context 5h 5h-reset week week-reset`。

### 项目没有显示时

- **尚不知道它的值：** 没有值的项目会被隐藏。`context` 在首次响应后出现。`effort` 先显示你设置的级别，或该模型上次使用的级别；两者都没有时，会在首次请求后出现。
- **空间不足：** 状态栏总共有五行。如果你自己的 `statusLine` 占用三行，除扫描灯外只能再放一行，并从最后一行开始隐藏。用面板中的 `Hide own status line` 可以腾出空间。
- **该模型没有单独的限额：** 只有当你的账户对该模型设有每周限额时，`week-opus`、`week-sonnet` 和 `week-fable` 才会出现。
- **没有使用订阅：** 只有用 claude.ai 订阅登录时，`5h` 和 `week` 系列项目才会出现。

用量达到 60% 时变为黄色，达到 85% 时变为红色。数值会在每次请求前后以及每 10 秒刷新一次；单个模型的每周用量最多每 5 分钟查询一次。

### 更改速度和颜色

克隆仓库，修改下列常量，然后运行 `claude --plugin-dir <文件夹>`。

| 常量 | 默认值 | 含义 |
| --- | --- | --- |
| `shared/rate.ts` 的 `WINDOW_MS` | `5000` | 用于计算速度的用量时间段（毫秒） |
| `shared/scanner.ts` 的 `TRACK_CELLS` | `24` | 扫描灯的宽度（格） |
| `shared/scanner.ts` 的 `MIN_SPEED` / `MAX_SPEED` | `4` / `44` | 最低 / 最高速度（格/秒） |
| `shared/scanner.ts` 的 `MAX_RATE` | `5000` | 扫描灯达到最高速度时的 `tok/s` |
| `shared/scene.ts` 的 `BASE_HEAT` | `0.75` | 工作中但没有消耗 token 时的火势（0 到 1） |
| `shared/scene.ts` 的 `MIN_PACE` / `MAX_PACE` | `0.8` / `1.7` | 火焰跳动的快慢 |
| `shared/scene.ts` 的 `MAX_RATE` | `5000` | 火焰达到最高时的 `tok/s` |
| `shared/campfire.ts` 的 `columns` | `13` | 篝火的宽度（格） |

扫描灯的颜色在 `shared/scanner.ts` 的 `LAMP`（灯）和 `HOUSING`（灯后的光晕）中，火焰的颜色在 `shared/scene.ts` 的 `FLAME` 中。

## 如何看懂显示内容

![状态栏：模型、思考强度、Git、上下文、用量限额和 token 明细以带背景色的三行显示，下方是红色扫描灯、每秒 token 数、token 总数和费用](images/color-snapshot.png)

| 显示 | 含义 |
| --- | --- |
| 扫描灯 | 最近 5 秒消耗的 token 越多，扫动越快。工作结束后会减速并熄灭。 |
| 篝火、蜡烛 | 最近 5 秒消耗的 token 越多，火焰越高、越活跃。工作结束后火势渐弱。 |
| `1.2k tok/s` | 最近 5 秒平均每秒的 token 数；空闲时为 `idle` |
| `total 2.73M tok` | 本次会话使用的全部 token |
| `~$3.41` | 本次会话的估算费用，与 `/cost` 的数值相同 |

在通过环境变量 `NO_COLOR` 关闭颜色的终端中，明暗会用深浅不同的字符表示，篝火和蜡烛也是如此。

![工作时以深浅不同的字符绘制的无彩色扫描灯](images/no-color-snapshot.png)

### 扫描灯速度与火势

| 5 秒平均值 | 扫描灯速度 | 篝火或蜡烛的火势 |
| --- | --- | --- |
| 0 tok/s（工作中，例如正在运行工具） | 每秒 4 格 | 75% |
| 60 tok/s | 每秒约 23 格 | 约 87% |
| 700 tok/s | 每秒约 35 格 | 约 94% |
| 5,000 tok/s 及以上 | 每秒 44 格（最高速度） | 100% |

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

## 在 Codex CLI 中使用（实验性）

同一个仓库也可以作为 Codex CLI 插件安装。自定义状态栏仍是 Codex 的实验性功能，今后可能会有变化。
需要 Codex CLI 0.173 或更高版本，以及 Node.js 22.18 或更高版本。

```
codex features enable tui_extensions_statusline
codex plugin marketplace add stepanowon/zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

重新启动 Codex，然后选择 `/statusline` → **Choose a status line provider** → **zcar statusline**。

在 `~/.codex/zcar.json` 中选择项目。用 `/` 换行，保存后约 1 秒即可生效。

```json
{
  "items": "model effort branch / context 5h week",
  "colors": "amber blue",
  "light": "fire"
}
```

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
- 灯光（`light`）：`scanner`（默认）、`fire` 或 `candle`
- 如果项目或颜色名称有误，第二行项目的位置会显示 `zcar: Unknown item: …` 之类的提示。项目名称有误时，会改为显示推荐配置。
- Codex 没有提供值的项目不会显示。

![Codex CLI 中篝火燃烧的三行状态栏](images/codex-campfire.png)

![Codex CLI 中蜡烛燃烧的三行状态栏](images/codex-candle.png)

Codex 每秒只重绘一次状态栏，因此在消耗 token 期间，扫描灯会以固定速度一格一格地跳动，篝火和蜡烛也每秒变化一次形状。由于只显示三行，第三行的项目会接在费用之后。Codex 中没有 `/zcar` 面板。详细说明和卸载方法请参阅 [codex/README.md](codex/README.md)（韩语）。

## 卸载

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

## 隐私

- **网络：** 使用推荐配置时不会发送任何请求。只有开启 `week-opus`、`week-sonnet` 或 `week-fable` 时，才会向 Anthropic 的服务器（`api.anthropic.com`）查询你账户的用量。凭据由 Claude Code 自行添加，插件无法看到。
- **保存：** 只在本机保存你的 `/zcar` 设置、查询到的单个模型用量，以及各模型上次使用的思考强度。
- **读取：** 为了统计安装之前或先前运行中使用的 token，会读取当前会话及其子代理的对话记录，并且只使用其中的 token 数量。
- **命令：** 在 `branch` 或 `diff` 开启期间，或设置面板打开期间，会运行 `git`。

## 开发

```
claude --plugin-dir .       # 不安装，直接从此文件夹运行
claude plugin test .        # 运行测试
claude plugin validate .    # 检查清单和模块
node --test codex/tests/check.mjs  # 检查 Codex 版本
npx -p typescript@5 tsc -p .  # 检查类型（需先由第一条命令生成类型文件）
```

| 文件 | 作用 |
| --- | --- |
| **`claude/`** | **用于 Claude Code** |
| `claude/hooks.json` | 指定 Claude Code 加载的模块 |
| `claude/register.tsx` | 接收事件、统计 token、执行 `/zcar` |
| `claude/statusline.tsx` | 绘制终端中的显示内容 |
| `claude/band.tsx` | 绘制桌面应用和 VS Code 中的显示内容 |
| `claude/pane.tsx` | 设置面板的按钮和按键 |
| `claude/meter.ts` | 测量速度并移动灯光 |
| `claude/totals.ts` | 汇总会话的 token 和费用 |
| `claude/facts.ts`, `claude/effort.ts` | 收集各项目要显示的值 |
| `claude/settings.ts` | 保存所选的布局 |
| `claude/theme.ts` | 没有背景色时的警告颜色 |
| `claude/limits.ts` | 查询并读取单个模型的每周用量 |
| **`codex/`** | **用于 Codex CLI** |
| `codex/statusline.mjs`, `codex/provider.ts` | 状态栏背后的 MCP 服务器及其绘制的内容 |
| `codex/resolve.mjs` | 让 Node 能找到共享模块 |
| `codex/fire.ts` | 按 Codex 接受的格式绘制篝火和蜡烛 |
| `codex/mcp.json` | 服务器的启动方式 |
| **`shared/`** | **两个插件共用的代码** |
| `shared/items.ts` | 可选项目及其书写格式 |
| `shared/colors.ts` | 项目的背景色、文字颜色及其组合 |
| `shared/layout.ts` | 把项目排列到各行，并解析 `/zcar` 的参数 |
| `shared/display.ts` | 两种显示共用的内容：行、数值和警告颜色 |
| `shared/rate.ts` | 最近 5 秒平均每秒的 token 数 |
| `shared/git.ts` | 读取分支和 diff |
| `shared/scanner.ts` | 扫描灯的速度、余辉和颜色 |
| `shared/campfire.ts` | 绘制篝火的火焰、木柴和火星 |
| `shared/candle.ts` | 绘制蜡烛及其火焰 |
| `shared/scene.ts` | 把两种火焰转换为字符和颜色，并决定火势 |
| `shared/usage.ts` | 汇总用量并格式化数字 |
| `*/tests/` | 各文件夹的测试 |
| `.claude-plugin/`, `.codex-plugin/`, `.agents/` | 清单文件。安装时会在根目录查找，因此放在根目录 |

使用 `--plugin-dir` 时，`/zcar` 的设置与已安装插件的设置分开保存。

## 许可证

[MIT](LICENSE)，但 `images/knight-rider.png` 除外：该图片经许可使用，版权归其权利人所有。

---

这是一个非官方的粉丝项目，与《霹雳游侠》的权利人、Anthropic 或 OpenAI 均无关联。
