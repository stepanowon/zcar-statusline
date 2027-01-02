# zcar-statusline for Antigravity CLI (experimental)

[한국어](README.md) | **English** | [日本語](README.ja.md) | [简体中文](README.zh.md) | [Español](README.es.md) | [Português](README.pt.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Tiếng Việt](README.vi.md)

Shows a figure that moves while tokens are used, the token speed and session details in four rows of the Antigravity CLI (`agy`) status line. It is still experimental and may change.

```
         ZZZ    Gemini Helium (High)  effort high
 ▄     ▄        ctx 0/1.05M 0%  week 13%
 █▂▂█▂▂██▄█▄▄   ~/project  git main
 ▀██▄███▄▄▄▄▄▀  idle           0 tok/s  total 0 tok  v1.6.4
```

## Install

It needs Antigravity CLI 1.6.2 or later (tested on 1.6.4), Node.js 22.18 or later, and Git.

Install the plugin from a shell.

```
agy plugin install https://github.com/stepanowon/zcar-statusline
```

Then start `agy` again and turn the status line on. This is needed once, as a plugin cannot set a status line by itself.

```
/zcar-statusline:agy:zcar on
```

**After running it, quit `agy` and start it again**; the status line shows from then on.

`/zcar-statusline:agy:zcar on` sets the status line in `~/.gemini/antigravity-cli/settings.json`. If you use another one, it is left alone and you are told first.

### Update

Run this from a shell, then quit `agy` and start it again. Your settings are kept.

```
agy plugin install https://github.com/stepanowon/zcar-statusline
```

### Without the plugin

```
git clone https://github.com/stepanowon/zcar-statusline.git
node zcar-statusline/agy/zcar.mjs install
```

You can also run it from a clone. Run `/skills reload`, then `/zcar on`. If you move the clone, do both again. Do not install it beside the plugin.

## Configure

| Type | Does |
| --- | --- |
| `/zcar-statusline:agy:zcar on` | Turns the status line on |
| `/zcar` | Opens the settings screen in a new window |
| `/zcar cat`, `/zcar kitt` … | Chooses the figure |
| `/zcar sign one / two` | Shows your own words on the sign, one or two lines |
| `/zcar model effort / context week` | Chooses the items. A `/` starts a new line, up to four; the fourth goes on after the cost |
| `/zcar color amber blue`, `/zcar color off` | Chooses the two background colors, or none |
| `/zcar off` | Turns all items off |
| `/zcar default` | Brings back every default |
| `/zcar remove` | Takes the status line out of the settings |

Figures: `scanner` `kitt` (`car`) `fire` `candle` `wave` `rocket` `penguin` `cat` `puppy` `owl` `coffee` `fish` `train` `sebae` (`bow`) `hourglass` `volcano` `ecg` `battery` `weather` `sheep` `sign`. The default is `cat`.

| Item | Shows |
| --- | --- |
| `model` | Model |
| `effort` | Reasoning effort |
| `context` | Context used, and its share of the window |
| `branch` | Git branch |
| `diff` | Lines added and removed since the last commit |
| `week` | Usage of the weekly limit |
| `week-reset` | Time until the weekly limit resets |
| `week-pace` | Where the weekly usage is headed: the time until it runs out, if before the reset, else the usage at the reset |
| `cwd` | Working directory |
| `cache-hit` | Cache hit rate |
| `version` | Antigravity CLI version |

`/zcar` is a skill: the model runs the settings command for you, so it uses a few tokens, and `agy` may ask for approval. The settings are saved in `~/.gemini/antigravity-cli/zcar.json` and show the next time the status line is updated.

### The settings screen

Opened from a terminal, it uses no model. The new window opens by itself on Windows and macOS; use this command on Linux.

```
node "$HOME/.gemini/config/plugins/zcar-statusline/agy/zcar.mjs" ui
```

| Key | Does |
| --- | --- |
| ↑ ↓ | Move |
| Space | Move an item on (off → 1 → 2 → 3 → 4), press a button, type the sign |
| ← → | Change the figure and the colors, reorder an item |
| Esc | Close |

Each change is saved at once. The figures in the preview are examples.

## How it differs from the Claude Code version

- `agy` updates the status line only when its state changes, and has no setting to do so at an interval. The figure takes its next pose at each update and stands still in between. The words on the sign do not move, so that they never stop cut off.
- `tok/s` counts only the output tokens added in the last five seconds. `total` is the input and output totals `agy` sends, added up.
- The context is shown against the limit `agy` works its share out from, such as `512K`, which is below the model's full window.
- The weekly limit shows only with a Gemini model. There is no 5-hour limit, `tokens`, `duration` or `turns`.
- The figure changes color while a tool runs, while a prompt waits and when the context is full (the sign does not).
- In a narrow terminal, items that do not fit and the figure are left out. With `NO_COLOR` it is drawn without color.

The figure's pose, the count of output tokens, the Git details and the path of the working folder are kept in `~/.cache/zcar-statusline/agy`. The email address `agy` also sends is not.

## Development

```
node --test agy/tests/check.mjs
node --test pane/tests/check.mjs
npm --prefix codex install
codex/node_modules/.bin/tsc -p agy
```

## Uninstall

Before removing the plugin, run `/zcar remove` in `agy` to take the status line out of its settings. Then, from a shell:

```
agy plugin uninstall zcar-statusline
```

To remove the settings and records too, delete these. The first is there only if you installed without the plugin.

- `~/.gemini/config/skills/zcar`
- `~/.gemini/antigravity-cli/zcar.json`
- `~/.cache/zcar-statusline/agy`
