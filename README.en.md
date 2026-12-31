# zcar-statusline

[한국어](README.md) | **English** | [日本語](README.ja.md) | [简体中文](README.zh.md) | [Español](README.es.md) | [Português](README.pt.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Tiếng Việt](README.vi.md)

<a href="https://namu.wiki/w/%EC%A0%84%EA%B2%A9%20Z%20%EC%9E%91%EC%A0%84"><img src="images/knight-rider.png" alt="David Hasselhoff sitting on the hood of KITT with his thumb up (links to Namuwiki, in Korean)" width="270" align="left" hspace="12"></a>
A plugin that puts KITT's red eye from *Knight Rider* in the Claude Code status line.
The more tokens you use, the faster the light sweeps from side to side, with the session's total tokens and cost beside it.
It starts with a car that has the scanner in its nose. Instead you can [choose](#choosing-the-light) the scanner alone, a campfire, a candle, a cat at its keyboard, a waddling penguin, waves, a rocket, or a sign with your own words.
You can also choose to show the model, context, Git, usage limits and more, so you need no separate status line tool.

<br clear="left"><br>

In the desktop app, a scene to match your light [plays behind the conversation](#backdrop) and moves while Claude works. `/zcar backdrop` turns it off and on.

![Screenshot of the Claude desktop app: a desert road at dusk behind the conversation, a black car with a red light at the lower right, and the status line above the prompt](images/desktop.webp)

Install it in Claude Code with the command below. Requirements and other ways to install are under [Install](#install).

```
/plugin install zcar-statusline --marketplace stepanowon/zcar-statusline
```

- [Preview](#preview): [Backdrop](#backdrop) · [Status line lights](#status-line-lights) · [Effect above the prompt](#effect-above-the-prompt)
- [Install](#install)
- [Configure](#configure)
- [Reading the display](#reading-the-display)
- [Use it in Codex CLI (experimental)](#use-it-in-codex-cli-experimental)
- [Use it in Antigravity CLI (experimental)](#use-it-in-antigravity-cli-experimental)
- [Upgrade and uninstall](#upgrade-and-uninstall)
- [Good to know](#good-to-know)

## Preview

### Backdrop

![Animation in which the 20 backdrops slide by one at a time, each with its command](images/backdrops.webp)

<h3><details>
<summary>Show all</summary>

![The backdrops of the 20 lights: a red light below a city, a black car on a desert road, a campfire, candles, dolphins by a lighthouse, a rocket, penguins, a cat on a roof, a puppy, an owl, a cup of coffee, fish, a steam train, a boy and a girl bowing in the yard of a Korean house, an hourglass in a moonlit desert, dinosaurs watching a volcano erupt, a teddy bear asleep in a hospital room beside its heart monitor, a robot dozing beside a great battery, a frog under an umbrella in a storm, and a sign](images/backdrops.png)

</details></h3>

<br>

In the Code tab of the desktop app, a moving scene that goes with your light stands behind the conversation. The campfire burns beside a tent in a forest at night, the fish tank becomes the sea, the train crosses a viaduct in the mountains, and the sign shows your own words. The scene changes along with the light. It moves only while the session works: a few seconds after the work ends it comes to rest, and goes on from there with the next.

The backdrop is on at first, and `/zcar backdrop` turns it off and on again, as the upper right corner of the scene reminds you. The effect in the terminal stays as it is. Your choice stays in later sessions. It does not show in a terminal or in VS Code.

Every scene is dark, so the app is in dark mode while one shows. The app has one theme at a time, so the backdrop takes the place of another plugin's. That theme is back in a new session once `/zcar backdrop off` has turned the backdrop off.

### Status line lights

These are the pictures shown in the status line. How each one moves in each state is under [Choosing the light](#choosing-the-light).

| Default · Car `/zcar car` or `/zcar kitt` |
| :---: |
| ![Animation: the light in the nose of a car runs to and fro and goes out when the work ends](images/kitt.gif) |
| **Scanner `/zcar scanner`** |
| ![Animation: the red light sweeps from side to side, speeds up as tokens are used, and goes dark when the work ends](images/scanner.gif) |

| Campfire<br>`/zcar fire` | Candle<br>`/zcar candle` | Waves<br>`/zcar wave` | Rocket<br>`/zcar rocket` |
| :---: | :---: | :---: | :---: |
| ![Animation: a campfire blazes over its logs and dies down to embers when the work ends](images/campfire.gif) | ![Animation: a candle flickers and goes out when the work ends, leaving a red wick](images/candle.gif) | ![Animation: a calm sea rises into waves and settles when the work ends](images/wave.gif) | ![Animation: a rocket leaves its pad on a flame and lands when the work ends](images/rocket.gif) |
| **Penguin**<br>`/zcar penguin` | **Cat**<br>`/zcar cat` | **Puppy**<br>`/zcar puppy` | **Owl**<br>`/zcar owl` |
| ![Animation: a penguin waddles over the ice and stands in the middle when the work ends](images/penguin.gif) | ![Animation: a sleeping cat wakes to type on a keyboard and falls asleep again when the work ends](images/cat.gif) | ![Animation: a puppy asleep beside its ball wakes to run after it and falls asleep again when the work ends](images/puppy.gif) | ![Animation: an owl asleep on its branch wakes to look about and falls asleep again when the work ends](images/owl.gif) |
| **Coffee**<br>`/zcar coffee` | **Fish tank**<br>`/zcar fish` | **Train**<br>`/zcar train` | **Sign**<br>`/zcar sign` |
| ![Animation: cold coffee starts to steam, boils over and calms down when the work ends](images/coffee.gif) | ![Animation: a fish leaves the sand to swim and sinks back when the work ends](images/fish.gif) | ![Animation: a steam train sets off, puffing smoke, and stops when the work ends](images/train.gif) | ![Animation: two lines of your own words pass over a sign, down, up, left and right](images/sign.gif) |
| **Hourglass**<br>`/zcar hourglass` | **Volcano**<br>`/zcar volcano` | **Heartbeat**<br>`/zcar ecg` | **Battery**<br>`/zcar battery` |
| ![Animation: the sand of an hourglass runs, then faster, and turns red above when little is left](images/hourglass.gif) | ![Animation: a volcano smokes, its lava rises, it erupts and runs over, and calms down](images/volcano.gif) | ![Animation: a heart beats beside its trace, then faster, and the line goes flat when the work ends](images/ecg.gif) | ![Animation: the cells of a battery gleam in turn, a bolt strikes, and the charge runs low and turns red](images/battery.gif) |
| **Weather**<br>`/zcar weather` | | | |
| ![Animation: the sun gives way to clouds and rain, then to a storm, and the sky turns red as the limit runs out](images/weather.gif) | | | |

### Effect above the prompt

The figure of your light plays above the prompt, and each moves in its own way. The car races by and leaps, the cat stalks a ball of yarn, the puppy runs after a bouncing ball, and the penguin waddles in and slides off on its belly. The rocket weaves among the stars, the train passes under its smoke, dolphins leap out of the waves, and a flame hops from candle to candle and lights them. The owl flies in, looks about from a branch and flies off again. The hourglass rolls in, stands in the middle until its sand has run through, and rolls on. The volcano fills with lava until it erupts, flings rocks over the ground, lets the lava run down and falls quiet again. The heartbeat runs over the stage and draws a heart on its way, which fills up and begins to beat. The battery is charged along a wire, flashes once it is full, and lights the lamps beside it one by one. The weather goes from sun to rain to a storm, and ends with a rainbow.

![Animation of a car drawn in dots that drives to and fro above the prompt and leaps, with Toggle Effect : /zcar effect below it on the right](images/effect.gif)

![Animation of an owl drawn in dots that flies in above the prompt, looks about from a branch and flies off again](images/effect-owl.gif)

![Animation of an hourglass drawn in dots that rolls in, lets its sand run through and rolls on](images/effect-hourglass.gif)

![Animation of a volcano drawn in dots that erupts, flings rocks and lets lava run over the ground, then calms down](images/effect-volcano.gif)

![Animation of a heartbeat drawn in dots that runs across, draws a heart on its way and makes it beat](images/effect-ecg.gif)

![Animation of a battery drawn in dots that is charged, flashes and lights the lamps beside it](images/effect-battery.gif)

![Animation of weather drawn in dots: the sun, clouds, a thunderstorm and then a rainbow](images/effect-weather.gif)

The figures move at a steady speed, however many tokens are used, and change along with the light. This is on at first; `/zcar effect` turns it off and on again, as the line below the figure says too. The [backdrop](#backdrop) is switched on its own. The figures are drawn in dots, as the lights in the status line are, and in a terminal without color as silhouettes, with eyes, windows and the like left open. They take up to eight rows, that line included, and do not show with fewer than six. The effect shows only in a terminal, and has no button in the pane.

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

Restart any Claude Code session that was already open. If you already have it installed, see [Upgrade from an earlier version](#upgrade-from-an-earlier-version).

## Configure

### Pick items in the pane

Type `/zcar` in Claude Code to open the settings pane. Changes show in the status line at once and are kept for later sessions.

| Key | Action |
| --- | --- |
| ↑ ↓ or Tab | Move between items |
| Space | Move the selected item on: `off → line 1 → line 2 → line 3 → line 4` |
| ← → | Move the selected item earlier or later in its line (on the buttons: move between them) |
| Esc | Close the pane |

`[1]` to `[4]` before an item give its line; `[ ]` means it is off. The buttons at the top are reached with the arrows and pressed with Space as well. The pane shows this order at the top, and a link to star the repository on GitHub below the buttons. If you are logged in to the GitHub CLI (`gh`), opening the pane checks whether you have starred it and, if not, shows a `★ Star on GitHub` button instead of the link. A star is added only when you press that button.

| Button | Action |
| --- | --- |
| `Suggested` | Use the suggested items |
| `Clear added items` | Turn all added items off; your own `statusLine` stays |
| `Hide own status line` / `Show own status line` | Hide or show the output of your own `statusLine` setting |
| `Colors: …` | Change the two colors the items take in turn |
| `Light: …` | Step through `kitt → fire → candle → wave → rocket → penguin → cat → puppy → owl → coffee → fish → train → sebae → hourglass → volcano → ecg → battery → weather → sign → scanner` |
| `Notify when done (1m+): …` | Turn the notification at the end of long work on / off |
| `Language: …` | Step through `auto` (the system language) and the nine languages |

### Set items with a command

Items are shown in the order you type them. A `/` starts a new line, up to four lines. Items on line 4 go on after `tok/s`, `total` and the cost on the last row. To leave lines empty, type only the slashes, as in `/zcar model / / / cwd duration`. A narrow terminal cuts the row from its right end.

```
/zcar model effort branch diff / context 5h 5h-reset week
```

| Command | Action |
| --- | --- |
| `/zcar` | Open the settings pane |
| `/zcar <item> … / <item> …` | Show exactly these items, in this order |
| `/zcar default` | Use the suggested items |
| `/zcar off` | Turn all added items off (the scanner, campfire or candle stays) |
| `/zcar <light>` | Switch to a light from the table under [Choosing the light](#choosing-the-light) (e.g. `/zcar fire`) |
| `/zcar sign one / two` | Show your own words on a sign |
| `/zcar effect` / `/zcar effect on` / `/zcar effect off` | Call the light's figure out above the prompt / send it back |
| `/zcar backdrop` / `/zcar backdrop on` / `/zcar backdrop off` | Show the light's scene behind the conversation / hide it |
| `/zcar color <color> <color>` | Set the two colors the items take in turn |
| `/zcar color off` | Turn the item colors off |
| `/zcar lang <language>` | Change the language of the settings |
| `/zcar lang auto` | Follow the system language |
| `/zcar notify on` / `/zcar notify off` | Notify, or not, when work that took a minute or longer ends (off by default) |

With `/zcar notify on`, work that took a minute or longer ends with a toast and a notification through the channel set in Claude Code (`preferredNotifChannel`). Depending on your terminal and settings that is a desktop notification or a bell; a terminal that supports neither shows the toast alone. The time includes any waiting for your answer.

An item turned on in the pane joins the end of its line, and ← → move it from there. The command is easier for setting the whole order at once.

### Choosing the light

A new installation starts with the car, in the left four rows. `/zcar fire` burns a campfire in the left four rows in place of the car. Your items go in rows 1 to 3 beside it, and the session state, `tok/s`, the total and the cost in row 4, followed by the items on line 4. `/zcar candle` lights a candle instead, about half as wide. `/zcar scanner` shows the scanner alone in the last row, and `/zcar kitt` switches back to the car. The `Light` button in the pane changes it too.

| Light | At rest | At work | With many tokens |
| --- | --- | --- | --- |
| Car `/zcar kitt` or `/zcar car` | Stands with its light out | The light in its nose runs to and fro | A faster light |
| Scanner `/zcar scanner` | Its light is out | The light runs to and fro | A faster light |
| Campfire `/zcar fire` | Logs and embers | Burns | Taller, livelier flames |
| Candle `/zcar candle` | A red wick | Flickers | A taller, livelier flame |
| Waves `/zcar wave` | A calm sea | Rolls | Higher, faster, foaming waves |
| Rocket `/zcar rocket` | Waits on its pad | Flies | A longer flame |
| Penguin `/zcar penguin` | Stands in the middle of the ice | Waddles to and fro | Flaps its wings, and more snow falls |
| Cat `/zcar cat` | Sleeps | Types on a keyboard | Types faster, its tail up |
| Puppy `/zcar puppy` | Sleeps beside its ball | Runs after the bouncing ball | Its tongue is out, and the ball bounces higher |
| Owl `/zcar owl` | Sleeps on its branch | Turns its head to look about | Its eyes are wide, and it beats its wings |
| Coffee `/zcar coffee` | Cold coffee in its glass | Steams | Boils over |
| Fish tank `/zcar fish` | The fish rests on the sand | Swims to and fro | Swims faster, with more bubbles |
| Train `/zcar train` | Waits at the platform | Runs, puffing smoke | Runs faster, with a longer trail of smoke |
| Hourglass `/zcar hourglass` | The sand is still; what is above is what is left of the 5h limit | The sand runs down | Runs faster, with grains leaping up |
| Volcano `/zcar volcano` | Only smokes; the lava in it is how much of the context is used | The lava boils and spurts from the crater | Erupts, and lava runs down its slopes |
| Heartbeat `/zcar ecg` | A flat line | The heart beats, and even beats pass by | Beats come closer and higher; those of a moment ago are still seen |
| Battery `/zcar battery` | Softly lit; the charge is how much of the context is left | The cells gleam one after the other | A bolt strikes, and the cells flicker fast |
| Weather `/zcar weather` | The sun in a clear sky; its color is how much of the 5-hour limit is left | Clouds drift by and it rains | A thunderstorm |

`/zcar sign Ship it today / no bugs allowed` puts your own words on a sign. At work the two lines pass by together, down, up, left and right in turn, pausing in the middle; at rest they stay there. They take the two item colors, and unlike the other lights do not change color with what Claude is doing. A line holds up to 30 columns (East Asian letters take two), and one line alone will do. `/zcar sign` brings back the saved words.

For two lines, write the words after `sign` and put one `/`, with a space on each side, where the line breaks.

```
/zcar sign Ship it today / no bugs allowed
```

A comma does not break the line but shows as part of the words, and no quotes are needed. Without `sign`, the words are read as item names and you get an `Unknown item` error.

- The output of a `statusLine` of your own goes at the top, right of the picture, and the items take the rows that are left.
- With fewer than four rows to spare, the picture is drawn smaller.
- In Codex CLI, choose it with `$zcar`. Codex shows three rows of a status line at most, so the picture is three rows tall there.
- In Antigravity CLI, choose it with `/zcar`. It is four rows tall, as in Claude Code.

### Available items

| Name | Shows | Example |
| --- | --- | --- |
| `model` | Model | `Opus 5.5` |
| `effort` | Thinking effort | `effort high` |
| `context` | Context used, in tokens and percent | `ctx 230.0k/1M 23%` |
| `branch` | Git branch | `git main` |
| `diff` | Uncommitted changes (tracked files) | `+81 -45` |
| `5h` / `5h-reset` | 5-hour block usage / time until it resets | `5h 7%` / `5h reset 1h 28m` |
| `week` / `week-reset` | Weekly usage / time until it resets | `week 5%` / `week reset 3d 4h` |
| `5h-pace` / `week-pace` | Where usage is headed at the pace kept since the window began: the time until it runs out, if that comes before the reset, else the usage at the reset (`--` in the first 5% of the window) | `5h pace ~64%` / `5h pace out in 1h 20m` |
| `week-opus` / `week-sonnet` / `week-fable` | Weekly usage of a single model | `week opus 12%` |
| `cwd` | Working directory | `~/app` |
| `tokens` | Session tokens: input (with cache writes) / output / cache reads | `in 5.2k out 613 cached 39.8k` |
| `cache-hit` | Share of the input that was read from the cache | `cache hit 93%` |
| `duration` | Time since the session began | `session 1h 5m` |
| `turns` | Prompts sent | `prompts 12` |
| `version` | Claude Code version | `v2.1.348` |

The suggested items are `model effort branch diff cwd / context 5h 5h-reset week week-reset`.

Usage turns yellow at 60% and red at 85%. Values are refreshed around each request and every 10 seconds; the weekly usage of single models is requested at most once every 5 minutes.

If a value shows `--` or an item is missing, see [why](#when-an-item-shows----or-is-missing).

### Item colors

Pick two colors and the items take them in turn, each with its own background and a text color chosen for it, in place of the `|` separators. The `tok/s`, `total` and cost on the last line take them too. The default is `amber + blue`; settings saved by an earlier version without colors keep them off. Each press of the `Colors` button in the pane moves on to the next pair:

`amber + blue → cyan + pink → teal + purple → amber + purple → teal + pink → cyan + purple → off → amber + blue`

The command takes any two colors. They stand apart best with one from the bright backgrounds with dark text (`cyan`, `teal`, `amber`) and one from the deep backgrounds with pale text (`blue`, `purple`, `pink`).

```
/zcar color teal pink
```

Usage warnings (yellow, red) and the green and red of `diff` stay as the text color, in a shade that suits each background. Terminals with `NO_COLOR` set show no item colors.

### Language

The settings pane, the description and answers of `/zcar`, and the new-version notice follow your system language, or use English if it is not supported. To choose one yourself, type for example `/zcar lang en`. The languages are `en`, `ko`, `ja`, `zh`, `es`, `pt`, `fr`, `de`, `vi`; `/zcar lang` alone shows the one in use. The short labels in the status line (`ctx`, `5h reset` and so on) and the names you type after `/zcar` are English in every language.

## Reading the display

![A status line with the model, effort, Git, context, usage limits and token breakdown on three lines with background colors, beside a car with the scanner in its nose, above the session state, tokens per second, total tokens and cost](images/color-snapshot.png)

| Display | Meaning |
| --- | --- |
| Car, scanner | Sweeps faster the more tokens the last 5 seconds used. It slows down and goes dark when the work ends. |
| Campfire, candle | Burns taller and livelier the more tokens the last 5 seconds used. It dies down when the work ends. |
| `working` | What the session is doing ([the words](#light-colors)). Always shown before `tok/s`, whatever items you choose. |
| `1.2k tok/s` | Average tokens per second over the last 5 seconds; `0 tok/s` at rest |
| `total 2.73M tok` | All tokens this session used |
| `~$3.41` | Estimated cost of this session, the same figure as `/cost` |

In a terminal where the `NO_COLOR` environment variable turns color off, the scanner's brightness is drawn with shaded characters (`·░▒▓█`) and the other lights as ASCII art, the car with its scanner in the same shades.

![A status line without color, the car drawn in lines and its light in shaded characters](images/no-color-snapshot.png)

![An animation of the car, scanner, campfire, candle, wave, rocket, penguin, cat, puppy, owl, coffee, fish tank and train drawn without color, moving at work and coming to rest when it ends](images/no-color-lights.gif)

### Scanner speed and heat of the fire

| Average over 5 seconds | Scanner speed | Heat of the campfire or candle |
| --- | --- | --- |
| 0 tok/s (working, such as running a tool) | 4 cells per second | 75% |
| 60 tok/s | about 23 cells per second | about 87% |
| 700 tok/s | about 35 cells per second | about 94% |
| 5,000 tok/s or more | 44 cells per second (full speed) | 100% |

### Light colors

The scanner, the campfire and the candle change color to tell what Claude is doing. When several apply, the one higher in the table wins.

| Color | When |
| --- | --- |
| Amber, pulsing | A prompt waits on you: a permission prompt, a question or a dialog. It pulses for a minute, then stays lit. |
| Violet | The context has reached the point where auto-compaction runs, or 85% of the window if auto-compaction is off. |
| Cyan | A tool is running. |
| Green | A turn has just ended (for 2.5 seconds). |
| Pink | 90% of the 5-hour limit is used, or it will run out within 30 minutes at the average pace so far. |
| The light's own colors | Anything else. |

While nothing runs, the scanner stays lit to show the color, and a campfire's embers or a candle's wick take it. With `NO_COLOR` set, the scanner shows these by holding still, without the color.

The session state before `tok/s` says the same in words: from the top of the table `waiting`, `ctx full`, `tool`, `done` and `5h low`, and otherwise `working` while Claude works or `idle` at rest. It also tells you the state beside the sign, whose colors do not change, and in a `NO_COLOR` terminal. `tool` and its color stay for a second after a tool ends, so that short tools in a row do not flicker.

When the context is full or past 90% of the window, or the 5-hour limit is low, the picture changes too: the car blinks its hazard lights, the candle is burnt short, and the rocket lights its fuel lamp while its flame sputters. The coffee is nearly drunk up, the fish tank runs low on water, and a red signal blinks beside the train. At rest the lamps stay lit instead of blinking. The other lights tell it by color and words alone. The hourglass turns the sand above red once 15% or less of the 5-hour limit is left. The lava of the volcano runs over its slopes, at rest too, once 90% or more of the context window is used. The battery turns amber once 30% or less of the context window is left, and red at 10%. The sky of the weather goes from blue to orange to red as the 5-hour limit is used up.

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

### When an item shows `--` or is missing

- **Its value is not known yet.** The item stands in its place with an initial value: `0` for what is counted, `--` for what cannot be known yet. `context` fills in after the first response. `effort` starts with the level you have set, or the one this model last ran at; with neither, it fills in after the first request.
- **There is no room.** A status line has five rows in all. If your own `statusLine` takes three, one line fits besides the scanner, and the last lines are hidden first. `Hide own status line` in the pane makes room.
- **The model has no limit of its own.** `week-opus`, `week-sonnet` and `week-fable` stay at `--` if your account has no weekly limit for that model.
- **You are not on a subscription.** The `5h` and `week` items stay at `--` unless you are signed in with a claude.ai subscription.
- **Git is older than 2.26.** `diff` is not shown: before reading it, zcar reads the Git config, which needs Git 2.26 or later.

## Use it in Codex CLI (experimental)

The same repository also installs as a Codex CLI plugin. Custom status lines are still an experimental Codex feature and may change.
It needs Codex CLI 0.173 or later and Node.js 22.18 or later.

```
codex features enable tui_extensions_statusline
codex plugin marketplace add stepanowon/zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

Restart Codex, then choose `/statusline` → **Choose a status line provider** → **zcar statusline**.

Send `$zcar` alone to open the settings screen in a new window (Windows), or write the change after it, such as `$zcar owl`.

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
- Light: `scanner` (the default), `kitt` / `car` (car), `fire`, `candle`, `wave` (waves), `rocket` (rocket), `penguin` (penguin), `cat` (cat), `puppy` (puppy), `owl` (owl), `coffee` (coffee), `fish` (fish tank), `train` (train), `hourglass` (hourglass), `volcano` (volcano), `ecg` (heartbeat), `battery` (battery), `weather` (weather) or `sign`
- `$zcar sign one / two`: shows your own words on the sign, one or two lines of up to 30 columns each (East Asian letters take two).
- Items Codex sends no value for show `0` or `--`.

| Car `$zcar car` or `$zcar kitt` |
| :---: |
| ![A three-row status line in Codex CLI with the car and its scanner](images/codex-car.png) |

Codex redraws the status line only once a second, so the scanner's light moves in steps, at one speed, while tokens are used, and the campfire and candle change shape once a second. Only three rows are shown, so items on the third and fourth lines follow the cost. Details and how to remove it are in [codex/README.en.md](codex/README.en.md).

### Update

Run this from a shell, then quit Codex and start it again. Your settings are kept.

```
codex plugin marketplace upgrade zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

## Use it in Antigravity CLI (experimental)

The same figures and items can be shown in four rows of the Antigravity CLI (`agy`) status line. This is still experimental.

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

Change the figure, items and colors with `/zcar`. `agy` updates the status line only when its state changes, so the figure does not move all the time but takes a new pose at each update. Details and how to remove it are in [agy/README.en.md](agy/README.en.md).

### Update

Run this from a shell, then quit `agy` and start it again. Your settings are kept.

```
agy plugin install https://github.com/stepanowon/zcar-statusline
```

## Upgrade and uninstall

### Upgrade from an earlier version

What you saved with `/zcar` is kept when you upgrade.

**Inside Claude Code**

1. Type `/plugin`, go to the **Marketplaces** tab and select `zcar-statusline`.
2. Choose **Update marketplace**. It refreshes the listing and updates the plugin.
3. Type `/reload-plugins` to apply it to an open session. Otherwise it applies the next time you start Claude Code.

Turn on auto-update in the same menu to get later versions automatically.

zcar tells you when a new version is out: a toast, once for each version, and a line at the top of the `/zcar` pane saying how to update, until you do. It reads the version from `plugin.json` on GitHub at most once a day, and not at all while `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` is set.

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
- **Git runs nothing a folder sets.** `branch` and `diff` run `git` in the working folder every few seconds. A folder that arrives with its own `.git`, such as one unpacked from an archive, can name commands in its config that `git diff` would run: `core.fsmonitor`, or a filter's `clean` or `process`. zcar turns them off. Filters in your own Git config, such as Git LFS's, still run; changes to files under a filter the folder sets are counted without it, and changes inside submodules are not counted. Fixed in 0.8.4 (0.2.4 for Codex). Since 0.11.1 (0.3.1 for Codex) `git diff` also no longer fetches missing objects from a remote the folder names, which could run its `core.sshCommand`, and in the Codex version a `git.exe` lying in the folder is no longer run in Git's place on Windows. Update if you run an earlier version.

## License

[MIT](LICENSE)
