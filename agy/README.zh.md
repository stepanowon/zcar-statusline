# 适用于 Antigravity CLI 的 zcar-statusline（实验性）

[한국어](README.md) | [English](README.en.md) | [日本語](README.ja.md) | **简体中文** | [Español](README.es.md) | [Português](README.pt.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Tiếng Việt](README.vi.md)

在 Antigravity CLI（`agy`）的状态栏中用四行显示消耗 token 时会动的图案、token 速度和会话信息。目前仍是实验性功能，今后可能会有变化。

```
         ZZZ    Gemini Helium (High)  effort high
 ▄     ▄        ctx 0/1.05M 0%  week 13%
 █▂▂█▂▂██▄█▄▄   ~/project  git main
 ▀██▄███▄▄▄▄▄▀  idle           0 tok/s  total 0 tok  v1.6.4
```

## 安装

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

### 更新

在终端中运行以下命令，然后退出 `agy` 并重新启动。设置会保留。

```
agy plugin install https://github.com/stepanowon/zcar-statusline
```

### 不使用插件

```
git clone https://github.com/stepanowon/zcar-statusline.git
node zcar-statusline/agy/zcar.mjs install
```

也可以直接从克隆的仓库运行。先运行 `/skills reload`，再运行 `/zcar on`。如果移动了仓库，请重新执行这两步。请勿与插件同时安装。

## 设置

| 输入 | 作用 |
| --- | --- |
| `/zcar-statusline:agy:zcar on` | 开启状态栏 |
| `/zcar` | 在新窗口中打开设置界面 |
| `/zcar cat`, `/zcar kitt` … | 选择图案 |
| `/zcar sign 第一行 / 第二行` | 在电子屏上显示自己的文字（一到两行） |
| `/zcar model effort / context week` | 选择项目。用 `/` 换行，最多四行；第四行接在费用之后 |
| `/zcar color amber blue`, `/zcar color off` | 选择项目的两种背景色，或关闭 |
| `/zcar off` | 关闭所有项目 |
| `/zcar default` | 全部恢复默认值 |
| `/zcar remove` | 从设置中移除状态栏 |

图案: `scanner` `kitt` (`car`) `fire` `candle` `wave` `rocket` `penguin` `cat` `puppy` `owl` `coffee` `fish` `train` `sebae` (`bow`) `hourglass` `volcano` `ecg` `battery` `weather` `sheep` `sign`. 默认为 `cat`。

| 项目 | 显示内容 |
| --- | --- |
| `model` | 模型 |
| `effort` | 推理强度 |
| `context` | 上下文用量及占比 |
| `branch` | Git 分支 |
| `diff` | 未提交更改的新增、删除行数 |
| `week` | 每周限额使用率 |
| `week-reset` | 距每周限额重置的剩余时间 |
| `week-pace` | 按当前速度预测每周限额：若会在重置前用完，则显示距用完的时间，否则显示重置时的使用率 |
| `cwd` | 工作目录 |
| `cache-hit` | 缓存命中率 |
| `version` | Antigravity CLI 版本 |

`/zcar` 是一个技能，由模型代为运行设置命令，因此会消耗少量 token，`agy` 也可能请求批准。设置保存在 `~/.gemini/antigravity-cli/zcar.json` 中，状态栏下次更新时生效。

### 设置界面

直接从终端打开时不使用模型。新窗口会在 Windows 和 macOS 上自动打开，在 Linux 上请使用此命令。

```
node "$HOME/.gemini/config/plugins/zcar-statusline/agy/zcar.mjs" ui
```

| 按键 | 作用 |
| --- | --- |
| ↑ ↓ | 移动 |
| Space | 切换项目所在的行（关 → 1 → 2 → 3 → 4）、按下按钮、输入文字 |
| ← → | 更改图案和颜色、调整项目顺序 |
| Esc | 关闭 |

每次更改都会立即保存。预览中的数值是示例。

## 与 Claude Code 版的区别

- `agy` 只在状态变化时更新状态栏，没有定时更新的设置。因此图案在每次更新时换一个姿势，其间保持不动。电子屏的文字不会移动，以免停在被截断的位置。
- `tok/s` 只按最近五秒新增的输出 token 计算。`total` 是 `agy` 提供的输入与输出总数之和。
- 上下文的用量和比例以 `agy` 计算比例时所用的上限（例如 `512K`）为准，它小于模型的完整窗口。
- 每周限额只在使用 Gemini 模型时显示。没有 5 小时限额、`tokens`、`duration` 和 `turns`。
- 工具运行、等待批准以及上下文已满时，图案会变色（电子屏除外）。
- 终端较窄时，会省略放不下的项目和图案。设置 `NO_COLOR` 后以无色方式绘制。

图案的姿势、输出 token 数、Git 信息和工作目录的路径保存在 `~/.cache/zcar-statusline/agy` 中。`agy` 一并提供的电子邮件地址不会保存。

## 开发

```
node --test agy/tests/check.mjs
node --test pane/tests/check.mjs
npm --prefix codex install
codex/node_modules/.bin/tsc -p agy
```

## 卸载

删除插件之前，请在 `agy` 中运行 `/zcar remove`，从设置中移除状态栏。然后在终端中运行：

```
agy plugin uninstall zcar-statusline
```

如需同时清除设置和记录，请删除以下内容。第一项仅在不使用插件安装时存在。

- `~/.gemini/config/skills/zcar`
- `~/.gemini/antigravity-cli/zcar.json`
- `~/.cache/zcar-statusline/agy`
