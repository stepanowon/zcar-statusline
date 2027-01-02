# zcar-statusline：Codex CLI 版（实验性）

[한국어](README.md) | [English](README.en.md) | [日本語](README.ja.md) | **简体中文** | [Español](README.es.md) | [Português](README.pt.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Tiếng Việt](README.vi.md)

一个在 Codex CLI 自定义状态栏中显示移动光点、token 速度和会话信息的 MCP 服务器。
也可以用带扫描灯的汽车、篝火或蜡烛代替单独的扫描灯。
Codex 的这项功能仍处于实验阶段，规格可能会变化。

| 汽车 `$zcar car` 或 `$zcar kitt` |
| :---: |
| ![Codex CLI 中显示带扫描灯的汽车的三行状态栏](../images/codex-car.png) |

## 安装

需要 Codex CLI 0.173 及以上版本和 Node.js 22.18 及以上版本。

```
codex features enable tui_extensions_statusline
codex plugin marketplace add stepanowon/zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

重启 Codex，然后选择 `/statusline` → **Choose a status line provider** → **zcar statusline**。

### 更新

在终端中运行以下命令，然后退出 Codex 并重新启动。设置会保留。

```
codex plugin marketplace upgrade zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

## 设置

在 Codex 中输入 `$zcar`，从列表中选择 zcar 技能，然后在后面写上要修改的内容。如果什么都不写，则在新窗口中打开设置界面：用 ↑/↓ 移动，用空格和 ←/→ 修改，修改后立即保存。只有 Windows 会打开新窗口；在 macOS 和 Linux 上会给出需要在终端中运行的命令。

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

Codex 插件无法添加 `/zcar` 这样的斜杠命令，因此以技能形式提供。设置命令由模型代为运行，会消耗少量 token；由于要写入工作目录之外的设置文件，Codex 可能会请求批准。

| 项目 | 显示内容 |
| --- | --- |
| `model` | 模型 |
| `effort` | 推理强度 |
| `context` | 上下文用量及占比 |
| `branch` | Git 分支 |
| `diff` | 未提交更改的新增、删除行数 |
| `5h` | 5 小时限额使用率 |
| `5h-reset` | 距 5 小时限额重置的剩余时间 |
| `5h-pace` | 5 小时用量的预测：若在重置前用完，显示距用完的时间，否则显示重置时的用量 |
| `week` | 每周限额使用率 |
| `week-reset` | 距每周限额重置的剩余时间 |
| `week-pace` | 每周用量的预测（方式相同） |
| `cwd` | 工作目录 |
| `tokens` | 输入、输出、缓存 token |
| `cache-hit` | 缓存命中率 |
| `duration` | 对话创建以来经过的时间 |
| `version` | Codex 版本 |

- 项目：用 `/` 换行，最多四行。Codex 的状态栏最多显示三行，因此第三行和第四行的项目会接在费用之后。设为 `off` 时只显示光点、token 和费用。
- 颜色：两种不同的颜色，或 `off`。`cyan teal amber blue purple pink`
- 灯光：`scanner`（默认）、`fire`（篝火）、`candle`（蜡烛）。篝火和蜡烛占据左侧三行，项目显示在右侧第 1～2 行，token 和费用显示在第 3 行。`wave`（海浪）、`rocket`（火箭）、`penguin`（企鹅）、`cat`（猫）、`puppy`（小狗）、`owl`（猫头鹰）、`coffee`（咖啡）、`fish`（鱼缸）、`train`（火车）、`sebae` / `bow`（新年大礼）、`hourglass`（沙漏）、`volcano`（火山）、`ecg`（心电图）、`battery`（电池）、`weather`（天气）、`sheep`（红羊）：它们也占据左侧三行。`kitt` / `car`（带扫描灯的汽车）也占据左侧三行。
- `$zcar sign 第一行 / 第二行`：在电子屏上显示自己的文字，一行或两行，每行最多 30 列（15 个汉字）。
- Codex 未提供值的项目显示为 `0` 或 `--`。
- Git 版本低于 2.26 时不显示 `diff`。读取 diff 之前要先读取 Git 配置，这需要 Git 2.26 或更高版本。
- 不会执行文件夹自带的 Git 配置里的命令。`branch` 和 `diff` 每隔几秒会在工作目录中运行 `git`。连同 `.git` 一起拿到的文件夹（例如从压缩包解开的）可以在配置中写入 `git diff` 会执行的命令（`core.fsmonitor`、过滤器的 `clean` 或 `process`），zcar 会把它们关掉再运行。你自己的 Git 配置中的过滤器（例如 Git LFS 的）照常工作；文件夹指定的过滤器所作用的文件，其更改按不经过滤器的内容计算；子模块内的更改不计入。此问题已在 0.2.4 中修复。从 0.3.1 起，`git diff` 也不再从文件夹指定的远程仓库获取缺失的对象，因此不会执行其 `core.sshCommand`；在 Windows 上也不再用文件夹里的 `git.exe` 代替 Git 运行。如果你使用的是更早的版本，请按上文的方法获取新版本。

### 无颜色模式

在设置了 `NO_COLOR` 的终端中，项目之间用 `|` 分隔而不使用背景色，扫描灯的亮度用字符形状（`·░▒▓█`）表示。其他灯光用 ASCII 艺术绘制，汽车上的扫描灯也用同样的深浅字符。

## 与 Claude Code 版的区别

- Codex 约每秒刷新一次状态栏，因此光点不会平滑流动，而是每秒移动 4 格。这是 Codex 固定的间隔，无法更频繁地绘制。速度恒定，只在消耗 token 时移动。篝火和蜡烛也每秒变化一次形状。
- Codex 的状态栏最多显示三行，因此四行高的篝火和蜡烛会以三行的大小显示。
- 每秒 token 数根据累计 token 在最近 5 秒内的增量计算，不含缓存读取。
- `duration` 从线程创建时开始计算，因此恢复的线程会显示较长的时间。
- 没有 `turns`、`week-opus`、`week-sonnet`、`week-fable`。设置界面在单独的窗口中打开，而不是在 Codex 内。
- 只有当 Codex 提供费用时才会显示。
- 上下文达到窗口的 85% 时灯光变为紫色，因为 Codex 不会告知何时压缩。等待回应、工具运行和一轮结束的颜色只在 Claude Code 版中提供。出于同样的原因，始终显示在 `tok/s` 之前的会话状态只有 `ctx full`、`working` 和 `idle`。

## 开发

```
node --test codex/tests/check.mjs          # 测试
npm --prefix codex install                 # 安装类型检查工具（仅一次）
npm --prefix codex run types               # 类型检查
codex plugin marketplace add ./            # 将克隆的仓库添加为市场
codex plugin add zcar-statusline@zcar-statusline
```

安装时文件会被复制到 Codex 的缓存中，因此修改后需提高 `.codex-plugin/plugin.json` 中的版本号并重新安装。

## 卸载

先在 `/statusline` 中选择其他项，然后运行：

```
codex plugin remove zcar-statusline@zcar-statusline
codex plugin marketplace remove zcar-statusline
```

`~/.codex/zcar.json` 会保留下来，如不需要请手动删除。
