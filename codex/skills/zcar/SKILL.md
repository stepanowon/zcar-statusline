---
name: zcar
description: Shows and changes the settings of the zcar status line (light, items, colors). Use only when the user mentions $zcar or asks to change the zcar status line.
---

# zcar status line settings

Everything is done by one script, `zcar.mjs`, two folders above this file's folder (`../../zcar.mjs`). Run it by its absolute path. Never edit the settings file yourself, and read no other file.

```
node "<absolute path>/zcar.mjs" "<arguments>"
```

The script writes `zcar.json` in the Codex home folder. That is outside the workspace, so ask for approval to run it there if the sandbox stops it.

## With text after $zcar

Run the script once with that text, unchanged, as the one quoted argument, then give its answer in one short sentence. If the text holds a quote, `$`, a backtick, a backslash, `%`, `!`, `;`, `&`, `|`, `<`, `>` or a line break, do not run it: say that the shell could misread it, and that a sign with such words can be set in `zcar.json`.

If the user asked in their own words, turn it into one of these first:

| Arguments | Does |
| --- | --- |
| `cat`, `kitt`, `fire` or another light | Chooses the light |
| `sign one / two` | Shows the user's own words, one or two lines |
| `model effort / context 5h` | Chooses the items; a `/` starts a new line |
| `color amber blue`, `color off` | Chooses the two colors, or none |
| `off`, `default` | Shows no items, or the suggested ones |

## With nothing after $zcar

Run the script with `ui` as the argument. It opens the settings in a window of their own, which the sandbox would hide or block, so ask for approval to run it outside. Then say in one short sentence that the window is open, and do not wait for it. If it answers that it could not, give the user the command it names, to run in a terminal.

The status line shows a change within about a second.
