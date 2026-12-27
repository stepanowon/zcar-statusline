---
name: zcar
description: Turns the zcar status line on, and shows and changes its settings (figure, items, colors). Use only when the user types /zcar or asks to change the zcar status line. Don't use for the built-in /statusline.
---

# zcar status line settings

Everything is done by one script, `zcar.mjs`, three folders above this file's folder and then in `agy` (`../../../agy/zcar.mjs`). Run it by its absolute path. Never edit a settings file yourself, and read no other file.

```
node "<absolute path>/zcar.mjs" "<arguments>"
```

The script writes a settings file outside the workspace and opens a window, which the sandbox stops. Ask to run it outside the sandbox on the first try, not after a failed one.

## With text after /zcar

Run the script once with that text, unchanged, as the one quoted argument, then give its answer in one short sentence. If the text holds a quote, `$`, a backtick, a backslash, `%`, `!`, `;`, `&`, `|`, `<`, `>` or a line break, do not run it: say that the shell could misread it, and that a sign with such words can be set in `~/.gemini/antigravity-cli/zcar.json`.

If the user asked in their own words, turn it into one of these first:

| Arguments | Does |
| --- | --- |
| `on` | Puts the zcar status line in agy's settings |
| `remove` | Takes it out of agy's settings again |
| `cat`, `kitt`, `fire` or another figure | Chooses the figure |
| `sign one / two` | Shows the user's own words, one or two lines |
| `model effort / context week` | Chooses the items; a `/` starts a new line |
| `color amber blue`, `color off` | Chooses the two colors, or none |
| `off` | Shows no items |
| `default` | Brings back every default |

After `on`, tell the user to quit agy and start it again. If it answers that another status line is set, show the user that command and ask whether to replace it. Run `on replace` only after they say yes.

## With nothing after /zcar

Run the script with `ui wait` as the argument, as a background command. It opens the settings in a window of their own. On Windows it runs until the person closes it, and ending the command closes the window, so leave it running; on a Mac it ends at once and the window stays. Say in one short sentence that the window is open, and do not wait for it or check on it. If it answers that it could not, give the user the command it names, to run in a terminal.

The status line shows a change the next time agy draws it.
