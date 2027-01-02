# zcar-statusline for Codex CLI (experimental)

[한국어](README.md) | **English** | [日本語](README.ja.md) | [简体中文](README.zh.md) | [Español](README.es.md) | [Português](README.pt.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Tiếng Việt](README.vi.md)

An MCP server that shows a moving light, token speed and session details in Codex CLI's custom status line.
You can have a car with the scanner in its nose, a campfire or a candle in place of the scanner.
Custom status lines are still an experimental Codex feature, so the interface may change.

| Car `$zcar car` or `$zcar kitt` |
| :---: |
| ![A three-row status line in Codex CLI with the car and its scanner](../images/codex-car.png) |

## Install

It needs Codex CLI 0.173 or later and Node.js 22.18 or later.

```
codex features enable tui_extensions_statusline
codex plugin marketplace add stepanowon/zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

Restart Codex, then choose `/statusline` → **Choose a status line provider** → **zcar statusline**.

### Update

Run this from a shell, then quit Codex and start it again. Your settings are kept.

```
codex plugin marketplace upgrade zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

## Configure

Type `$zcar` in Codex, pick the zcar skill from the list, then write what to change after it. With nothing after it, the settings screen opens in a new window: move with ↑/↓, change with Space and ←/→, and each change is saved at once. The window opens on Windows only; on macOS and Linux you are given the command to run in a terminal.

| Type | Does |
| --- | --- |
| `$zcar` | Opens the settings screen in a new window |
| `$zcar owl`, `$zcar kitt` … | Chooses the figure |
| `$zcar sign one / two` | Shows your own words on the sign, one or two lines |
| `$zcar model effort branch / context 5h week` | Chooses the items |
| `$zcar color amber blue`, `$zcar color off` | Chooses the two background colors, or none |
| `$zcar off` | Turns all items off |
| `$zcar default` | Brings back the suggested items |

A `/` starts a new line, and a change shows in about a second.

It is a skill because a Codex plugin cannot add a slash command such as `/zcar`. The model runs the settings command for you, so it uses a few tokens, and Codex may ask for approval to write its settings file outside the workspace.

| Item | Shows |
| --- | --- |
| `model` | Model |
| `effort` | Reasoning effort |
| `context` | Context used, and its share of the window |
| `branch` | Git branch |
| `diff` | Lines added and removed since the last commit |
| `5h` | Usage of the 5-hour limit |
| `5h-reset` | Time until the 5-hour limit resets |
| `5h-pace` | Where the 5-hour usage is headed: the time until it runs out, if before the reset, else the usage at the reset |
| `week` | Usage of the weekly limit |
| `week-reset` | Time until the weekly limit resets |
| `week-pace` | Where the weekly usage is headed, the same way |
| `cwd` | Working directory |
| `tokens` | Input, output and cached tokens |
| `cache-hit` | Cache hit rate |
| `duration` | Time since the conversation was created |
| `version` | Codex version |

- Items: a `/` starts a new line, up to four lines. Codex shows three rows of a status line at most, so items on the third and fourth lines follow the cost. `off` shows only the light, the tokens and the cost.
- Colors: two different colors, or `off`. `cyan teal amber blue purple pink`
- Light: `scanner` (the default), `fire` (campfire) or `candle`. The campfire and the candle take the left three rows, the items rows 1 and 2 on the right, and the tokens and cost row 3. `wave` (waves), `rocket` (rocket), `penguin` (penguin), `cat` (cat), `puppy` (puppy), `owl` (owl), `coffee` (coffee), `fish` (fish tank), `train` (train), `sebae` / `bow` (New Year's bow), `hourglass` (hourglass), `volcano` (volcano), `ecg` (heartbeat), `battery` (battery), `weather` (weather), `sheep` (red sheep): they take the left three rows too. `kitt` / `car` (a car with the scanner in its nose) takes the left three rows too.
- `$zcar sign one / two`: shows your own words on the sign, one or two lines of up to 30 columns each (East Asian letters take two).
- Items Codex sends no value for show `0` or `--`.
- `diff` is not shown if Git is older than 2.26: before reading it, zcar reads the Git config, which needs Git 2.26 or later.
- Git runs nothing a folder sets. `branch` and `diff` run `git` in the working folder every few seconds. A folder that arrives with its own `.git`, such as one unpacked from an archive, can name commands in its config that `git diff` would run: `core.fsmonitor`, or a filter's `clean` or `process`. zcar turns them off. Filters in your own Git config, such as Git LFS's, still run; changes to files under a filter the folder sets are counted without it, and changes inside submodules are not counted. Fixed in 0.2.4. Since 0.3.1 `git diff` also no longer fetches missing objects from a remote the folder names, which could run its `core.sshCommand`, and a `git.exe` lying in the folder is no longer run in Git's place on Windows. Get the new version as shown above if you run an earlier one.

### Without color

In a terminal with `NO_COLOR` set, items are separated by `|` in place of background colors, and the scanner's brightness is drawn with shaded characters (`·░▒▓█`). The other lights are drawn as ASCII art, the car's own scanner in the same shades.

## How it differs from the Claude Code version

- Codex redraws the status line about once a second, so the light does not glide but moves four cells a second. The interval is fixed by Codex and cannot be made shorter. The speed is constant, and the light moves only while tokens are used. The campfire and the candle also change shape once a second.
- Codex shows three rows of a status line at most, so the four-row campfire and candle are drawn three rows tall.
- Tokens per second are worked out from how much the total grew over the last five seconds. Cache reads are left out.
- `duration` is measured from when the thread was created, so a resumed thread shows a long time.
- There is no `turns`, `week-opus`, `week-sonnet` or `week-fable`. The settings screen opens in a window of its own, not inside Codex.
- The cost is shown only when Codex provides it.
- The light turns violet when the context reaches 85% of the window, as Codex does not tell where it compacts. The colors for a waiting prompt, a running tool and a finished turn are in the Claude Code version only. For the same reason the session state, always shown before `tok/s`, is only ever `ctx full`, `working` or `idle`.

## Development

```
node --test codex/tests/check.mjs          # tests
npm --prefix codex install                 # install the type checker (once)
npm --prefix codex run types               # type check
codex plugin marketplace add ./            # add your clone as a marketplace
codex plugin add zcar-statusline@zcar-statusline
```

Installing copies the files into Codex's cache, so after a change, bump the version in `.codex-plugin/plugin.json` and install again.

## Uninstall

Choose another provider in `/statusline`, then run:

```
codex plugin remove zcar-statusline@zcar-statusline
codex plugin marketplace remove zcar-statusline
```

`~/.codex/zcar.json` is left behind; delete it if you no longer need it.
