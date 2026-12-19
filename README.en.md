# zcar-statusline

[한국어](README.md) | **English** | [日本語](README.ja.md) | [简体中文](README.zh.md) | [Español](README.es.md) | [Português](README.pt.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Tiếng Việt](README.vi.md)

A plugin that puts KITT's red eye from *Knight Rider* in the Claude Code status line.
The more tokens you use, the faster the light sweeps from side to side, with the session's total tokens and cost beside it.
Instead of the scanner you can light a [campfire or a candle](#campfire-and-candle) and watch it burn while Claude works.
You can also choose to show the model, context, Git, usage limits and more, so you need no separate status line tool.

![Animation: the red light sweeps from side to side, speeds up as tokens are used, and goes dark when the work ends](images/scanner.gif)

| Campfire `/zcar fire` | Candle `/zcar candle` |
| --- | --- |
| ![Animation: a campfire blazes over its logs and dies down to embers when the work ends](images/campfire.gif) | ![Animation: a candle flickers and goes out when the work ends, leaving a red wick](images/candle.gif) |

[![David Hasselhoff sitting on the hood of KITT with his thumb up (links to Namuwiki, in Korean)](images/knight-rider.png)](https://namu.wiki/w/%EC%A0%84%EA%B2%A9%20Z%20%EC%9E%91%EC%A0%84)

- [Install](#install)
- [Configure](#configure)
- [Reading the display](#reading-the-display)
- [Use it in Codex CLI (experimental)](#use-it-in-codex-cli-experimental)
- [Uninstall](#uninstall)
- [Good to know](#good-to-know)
- [Privacy](#privacy)
- [Development](#development)

## Install

### Requirements

- Claude Code 2.1.348 or later is recommended (the version it was built and tested on)
- Claude Code running in a terminal, the desktop app's Code tab (local sessions) or the VS Code extension
- A terminal with true color is recommended

### From inside Claude Code

```
/plugin install zcar-statusline --marketplace stepanowon/zcar-statusline
```

Answer `y` to `Add marketplace?`, then pick a scope. Choose user to have it in every project.

### From a shell

```
claude plugin install zcar-statusline --marketplace stepanowon/zcar-statusline
```

Restart any Claude Code session that was already open.

### Upgrade from an earlier version

What you saved with `/zcar` is kept when you upgrade.

**Inside Claude Code**

1. Type `/plugin`, go to the **Marketplaces** tab and select `zcar-statusline`.
2. Choose **Update marketplace**. It refreshes the listing and updates the plugin.
3. Type `/reload-plugins` to apply it to an open session. Otherwise it applies the next time you start Claude Code.

Turn on auto-update in the same menu to get later versions automatically.

**From a shell**

Run both commands in order, then restart Claude Code. The first one only refreshes the listing, so the second is needed too.

```
claude plugin marketplace update zcar-statusline
claude plugin update zcar-statusline@zcar-statusline
```

**Check the version**

This shows the version you have installed.

```
claude plugin list
```

## Configure

### Pick items in the pane

Type `/zcar` in Claude Code to open the settings pane. Changes show in the status line at once and are kept for later sessions.

| Key | Action |
| --- | --- |
| ↑ ↓ or Tab | Move between items |
| Space | Move the selected item on: `off → line 1 → line 2 → line 3` |
| Esc | Close the pane |

`[1]`, `[2]` and `[3]` before an item give its line; `[ ]` means it is off. The buttons at the top are reached with the arrows and pressed with Space as well. The pane shows this order at the top, and a link to star the repository on GitHub below the buttons.

| Button | Action |
| --- | --- |
| `Suggested` | Use the suggested items |
| `Clear` | Turn all added items off |
| `Hide own status line` / `Show own status line` | Hide or show the output of your own `statusLine` setting |
| `Colors: …` | Change the two colors the items take in turn |
| `Light: …` | Step through `scanner → fire → candle` |

### Set items with a command

Items are shown in the order you type them. A `/` starts a new line, up to three lines.

```
/zcar model effort branch diff / context 5h 5h-reset week
```

| Command | Action |
| --- | --- |
| `/zcar` | Open the settings pane |
| `/zcar <item> … / <item> …` | Show exactly these items, in this order |
| `/zcar default` | Use the suggested items |
| `/zcar off` | Turn all added items off (the scanner, campfire or candle stays) |
| `/zcar fire` / `/zcar candle` / `/zcar scanner` | Switch to the campfire / the candle / the scanner |
| `/zcar color <color> <color>` | Set the two colors the items take in turn |
| `/zcar color off` | Turn the item colors off |

An item turned on in the pane joins the end of its line, so the command is easier when the order matters.

### Campfire and candle

`/zcar fire` burns a campfire in the left four rows in place of the scanner. Your items go in rows 1 to 3 beside it, and `tok/s`, the total and the cost in row 4. `/zcar candle` lights a candle instead, about half as wide. `/zcar scanner` switches back. The `Light` button in the pane changes it too.

![A status line with the campfire burning](images/campfire.gif)

![A status line with the candle burning](images/candle.gif)

- The more tokens you use, the taller and livelier the flames. When the work ends the campfire dies down to logs and embers, and the candle to a red wick.
- The output of a `statusLine` of your own goes at the top, right of the fire, and the items take the rows that are left.
- With fewer than four rows to spare, the fire is drawn smaller.
- In Codex CLI, choose it with `light` in `~/.codex/zcar.json`. Codex shows three rows of a status line at most, so the fire is three rows tall there.

### Item colors

Pick two colors and the items take them in turn, each with its own background and a text color chosen for it, in place of the `|` separators. The `tok/s`, `total` and cost on the last line take them too. The default is `amber + blue`; settings saved by an earlier version without colors keep them off. Each press of the `Colors` button in the pane moves on to the next pair:

`amber + blue → cyan + pink → teal + purple → amber + purple → teal + pink → cyan + purple → off → amber + blue`

The command takes any two colors. They stand apart best with one from the bright backgrounds with dark text (`cyan`, `teal`, `amber`) and one from the deep backgrounds with pale text (`blue`, `purple`, `pink`).

```
/zcar color teal pink
```

Usage warnings (yellow, red) and the green and red of `diff` stay as the text color, in a shade that suits each background. Terminals with `NO_COLOR` set show no item colors.

### Available items

| Name | Shows | Example |
| --- | --- | --- |
| `model` | Model | `Opus 5.5` |
| `effort` | Thinking effort | `effort high` |
| `context` | Context used, in tokens and percent | `ctx 46.0k/200k 23%` |
| `branch` | Git branch | `git main` |
| `diff` | Uncommitted changes (tracked files) | `+81 -45` |
| `5h` / `5h-reset` | 5-hour block usage / time until it resets | `5h 7%` / `5h reset 1h 28m` |
| `week` / `week-reset` | Weekly usage / time until it resets | `week 5%` / `week reset 3d 4h` |
| `week-opus` / `week-sonnet` / `week-fable` | Weekly usage of a single model | `week opus 12%` |
| `cwd` | Working directory | `~/app` |
| `tokens` | Session tokens: input (with cache writes) / output / cache reads | `in 5.2k out 613 cached 39.8k` |
| `cache-hit` | Share of the input that was read from the cache | `cache hit 93%` |
| `duration` | Time since the session began | `session 1h 5m` |
| `turns` | Prompts sent | `prompts 12` |
| `version` | Claude Code version | `v2.1.348` |

The suggested items are `model effort branch diff cwd / context 5h 5h-reset week week-reset`.

### When an item does not show

- **Its value is not known yet.** An item without a value is hidden. `context` appears after the first response. `effort` starts with the level you have set, or the one this model last ran at; with neither, it appears after the first request.
- **There is no room.** A status line has five rows in all. If your own `statusLine` takes three, one line fits besides the scanner, and the last lines are hidden first. `Hide own status line` in the pane makes room.
- **The model has no limit of its own.** `week-opus`, `week-sonnet` and `week-fable` appear only if your account has a weekly limit for that model.
- **You are not on a subscription.** The `5h` and `week` items appear only when you are signed in with a claude.ai subscription.

Usage turns yellow at 60% and red at 85%. Values are refreshed around each request and every 10 seconds; the weekly usage of single models is requested at most once every 5 minutes.

### Change the speed and colors

Clone the repository, edit the constants below, and run `claude --plugin-dir <folder>`.

| Constant | Default | Meaning |
| --- | --- | --- |
| `WINDOW_MS` in `shared/rate.ts` | `5000` | The stretch of usage that sets the speed, in milliseconds |
| `TRACK_CELLS` in `shared/scanner.ts` | `24` | Width of the scanner, in cells |
| `MIN_SPEED` / `MAX_SPEED` in `shared/scanner.ts` | `4` / `44` | Lowest / highest speed, in cells per second |
| `MAX_RATE` in `shared/scanner.ts` | `5000` | The `tok/s` at which the scanner reaches full speed |
| `BASE_HEAT` in `shared/scene.ts` | `0.75` | Heat of the fire while working without tokens, 0 to 1 |
| `MIN_PACE` / `MAX_PACE` in `shared/scene.ts` | `0.8` / `1.7` | How fast the flames move |
| `MAX_RATE` in `shared/scene.ts` | `5000` | The `tok/s` at which the fire is tallest |
| `columns` in `shared/campfire.ts` | `13` | Width of the campfire, in cells |

The scanner's colors are in `LAMP` (the lamps) and `HOUSING` (the glow behind them) in `shared/scanner.ts`, and the flames' in `FLAME` in `shared/scene.ts`.

## Reading the display

![A status line with the model, effort, Git, context, usage limits and token breakdown on three lines with background colors, above the red scanner, tokens per second, total tokens and cost](images/color-snapshot.png)

| Display | Meaning |
| --- | --- |
| Scanner | Sweeps faster the more tokens the last 5 seconds used. It slows down and goes dark when the work ends. |
| Campfire, candle | Burns taller and livelier the more tokens the last 5 seconds used. It dies down when the work ends. |
| `1.2k tok/s` | Average tokens per second over the last 5 seconds; `idle` at rest |
| `total 2.73M tok` | All tokens this session used |
| `~$3.41` | Estimated cost of this session, the same figure as `/cost` |

In a terminal where the `NO_COLOR` environment variable turns color off, brightness is drawn with shaded characters, for the campfire and the candle as well.

![The scanner drawn with shaded characters and no color while working](images/no-color-snapshot.png)

### Scanner speed and heat of the fire

| Average over 5 seconds | Scanner speed | Heat of the campfire or candle |
| --- | --- | --- |
| 0 tok/s (working, such as running a tool) | 4 cells per second | 75% |
| 60 tok/s | about 23 cells per second | about 87% |
| 700 tok/s | about 35 cells per second | about 94% |
| 5,000 tok/s or more | 44 cells per second (full speed) | 100% |

### What is counted

| Tokens | `tok/s` | `total` |
| --- | :---: | :---: |
| Input | ✓ | ✓ |
| Cache writes | ✓ | ✓ |
| Output | ✓ | ✓ |
| Cache reads | | ✓ |

- Tokens used by subagents are included.
- Cache reads are left out of `tok/s` because each request reads the whole conversation again, which would hold the scanner at full speed.
- Output still being written is estimated from its length, then corrected with the API's count when the response ends.

## Use it in Codex CLI (experimental)

The same repository also installs as a Codex CLI plugin. Custom status lines are still an experimental Codex feature and may change.
It needs Codex CLI 0.173 or later and Node.js 22.18 or later.

```
codex features enable tui_extensions_statusline
codex plugin marketplace add stepanowon/zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

Restart Codex, then choose `/statusline` → **Choose a status line provider** → **zcar statusline**.

Choose the items in `~/.codex/zcar.json`. A `/` starts a new line, and a saved change shows in about a second.

```json
{
  "items": "model effort branch / context 5h week",
  "colors": "amber blue",
  "light": "fire"
}
```

| Item | Shows |
| --- | --- |
| `model` | Model |
| `effort` | Reasoning effort |
| `context` | Context used, and its share of the window |
| `branch` | Git branch |
| `diff` | Lines added and removed since the last commit |
| `5h` | Usage of the 5-hour limit |
| `5h-reset` | Time until the 5-hour limit resets |
| `week` | Usage of the weekly limit |
| `week-reset` | Time until the weekly limit resets |
| `cwd` | Working directory |
| `tokens` | Input, output and cached tokens |
| `cache-hit` | Prompt cache hit rate |
| `duration` | Time since the conversation was created |
| `version` | Codex version |

- Colors: two different ones of `cyan teal amber blue purple pink`, or `off`
- Light (`light`): `scanner` (the default), `fire` or `candle`
- If an item or color name is wrong, a note such as `zcar: Unknown item: …` takes the place of the second line of items. With a wrong item, the suggested items are shown instead.
- Items Codex sends no value for are left out.

![A three-row status line in Codex CLI with the campfire burning](images/codex-campfire.png)

![A three-row status line in Codex CLI with the candle burning](images/codex-candle.png)

Codex redraws the status line only once a second, so the scanner's light moves in steps, at one speed, while tokens are used, and the campfire and candle change shape once a second. Only three rows are shown, so items on the third line follow the cost. There is no `/zcar` pane. Details and how to remove it are in [codex/README.md](codex/README.md) (in Korean).

## Uninstall

### Turn it off for now

Run this in a shell, then restart Claude Code. Use `enable` in place of `disable` to turn it back on.

```
claude plugin disable zcar-statusline@zcar-statusline
```

### Remove it completely

1. Uninstall the plugin. Inside Claude Code, `/plugin uninstall zcar-statusline` works too.

   ```
   claude plugin uninstall zcar-statusline@zcar-statusline
   ```

   If you installed it in a scope other than user, add `--scope project` or `--scope local`.

2. Remove the marketplace that was added with it.

   ```
   claude plugin marketplace remove zcar-statusline
   ```

3. What you saved with `/zcar` stays after the uninstall. If you do not need it, delete the file whose name starts with `zcar-statusline_` in `~/.claude/plugins/store/`. If you keep it, your settings return when you install again.

4. Restart any open Claude Code session.

If you removed `statusLine` from `settings.json`, the status line stays empty until you put it back.

## Good to know

- **The cost is an estimate, not your bill.** Usage covered by a subscription is not charged at this amount.
- Input tokens are counted all at once when a response ends, so the speed can jump at that moment.
- Requests the engine makes on its own, such as compacting the conversation, are not in `total`.
- If the status line has no row to spare, the scanner or fire is placed to the left of your own output or not shown.

## Privacy

- **Network:** With the suggested items, no request is sent. Only when `week-opus`, `week-sonnet` or `week-fable` is on does it ask Anthropic's server (`api.anthropic.com`) for your account's usage. Claude Code adds the credentials itself; the plugin cannot see them.
- **Stored:** Only your `/zcar` settings, the usage of single models it asked for, and the effort each model last ran at are saved, on this computer.
- **Read:** To count tokens used before it was installed or in earlier runs, it reads the transcripts of the current session and its subagents, and uses only their token counts.
- **Commands:** It runs `git` while `branch` or `diff` is on, or while the settings pane is open.

## Development

```
claude --plugin-dir .       # run from this folder without installing
claude plugin test .        # run the tests
claude plugin validate .    # check the manifest and modules
node --test codex/tests/check.mjs  # check the Codex version
npx -p typescript@5 tsc -p .  # check the types, once the first command has written them
```

| File | Role |
| --- | --- |
| **`claude/`** | **For Claude Code** |
| `claude/hooks.json` | Names the module Claude Code loads |
| `claude/register.tsx` | Hooks events, counts tokens, runs `/zcar` |
| `claude/statusline.tsx` | Draws the display for the terminal |
| `claude/band.tsx` | Draws the display for the desktop app and VS Code |
| `claude/pane.tsx` | The settings pane: its buttons and keys |
| `claude/meter.ts` | Measures the speed and moves the light |
| `claude/totals.ts` | Adds up the session's tokens and cost |
| `claude/facts.ts`, `claude/effort.ts` | Gather what the items show |
| `claude/settings.ts` | Keeps the chosen layout |
| `claude/theme.ts` | The warning colors where nothing is painted |
| `claude/limits.ts` | Asks for and reads the weekly usage of single models |
| **`codex/`** | **For Codex CLI** |
| `codex/statusline.mjs`, `codex/provider.ts` | The MCP server behind the status line, and what it draws |
| `codex/resolve.mjs` | Lets Node find the shared modules |
| `codex/fire.ts` | Draws the campfire and the candle the way Codex takes them |
| `codex/mcp.json` | How the server is started |
| **`shared/`** | **Code both plugins use** |
| `shared/items.ts` | The available items and how they are written |
| `shared/colors.ts` | The background and text colors of the items, and their pairs |
| `shared/layout.ts` | Places items on lines and reads the `/zcar` arguments |
| `shared/display.ts` | What both displays show: lines, figures and warning colors |
| `shared/rate.ts` | Tokens a second over the last 5 seconds |
| `shared/git.ts` | Reads the branch and the diff |
| `shared/scanner.ts` | The scanner's speed, afterglow and colors |
| `shared/campfire.ts` | Draws the campfire's flames, logs and sparks |
| `shared/candle.ts` | Draws the candle and its flame |
| `shared/scene.ts` | Turns both fires into characters and colors, and sets their heat |
| `shared/usage.ts` | Adds up usage and formats numbers |
| `*/tests/` | Each folder's tests |
| `.claude-plugin/`, `.codex-plugin/`, `.agents/` | The manifests, kept at the root because installing looks for them there |

With `--plugin-dir`, `/zcar` settings are stored apart from those of the installed plugin.

## License

[MIT](LICENSE), except `images/knight-rider.png`, which is used with permission and remains the property of its copyright holder.

---

An unofficial fan project, not affiliated with the rights holders of *Knight Rider*, Anthropic or OpenAI.
