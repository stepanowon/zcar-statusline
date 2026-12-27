import { mkdirSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

/** With forward slashes, which every shell takes. */
const SCRIPT = fileURLToPath(new URL('./zcar.mjs', import.meta.url)).replaceAll('\\', '/')

/** The skill names this clone's script, as agy copies or links skills elsewhere. */
const skill = `---
name: zcar
description: Shows and changes the settings of the zcar status line (figure, items, colors). Use only when the user types /zcar or asks to change the zcar status line. Don't use for the built-in /statusline.
---

# zcar status line settings

Everything is done by one command. Never edit the settings file yourself, and read no other file.

\`\`\`
node "${SCRIPT}" "<arguments>"
\`\`\`

## With text after /zcar

Run the command once with that text, unchanged, as the one quoted argument, then give its answer in one short sentence. If the text holds a quote, \`$\`, a backtick, a backslash, \`%\`, \`!\`, \`;\`, \`&\`, \`|\`, \`<\`, \`>\` or a line break, do not run it: say that the shell could misread it, and that a sign with such words can be set in \`~/.gemini/antigravity-cli/zcar.json\`.

If the user asked in their own words, turn it into one of these first:

| Arguments | Does |
| --- | --- |
| \`cat\`, \`kitt\`, \`fire\` or another figure | Chooses the figure |
| \`sign one / two\` | Shows the user's own words, one or two lines |
| \`model effort / context week\` | Chooses the items; a \`/\` starts a new line |
| \`color amber blue\`, \`color off\` | Chooses the two colors, or none |
| \`off\` | Shows no items |
| \`default\` | Brings back every default |

## With nothing after /zcar

Run the command with \`ui\` as the argument. It opens the settings in a window of their own: say so in one short sentence, and do not wait for it. If it answers that it could not, give the user the command it names, to run in a terminal.

The status line shows the change the next time agy draws it.
`

export function install(): { text: string; isOk: boolean } {
  const folder = join(
    process.env.ZCAR_AGY_SKILLS || join(homedir(), '.gemini', 'config', 'skills'),
    'zcar',
  )
  mkdirSync(folder, { recursive: true })
  writeFileSync(join(folder, 'SKILL.md'), skill)

  return { text: `Installed ${join(folder, 'SKILL.md')}\nIn agy, run /skills reload, then /zcar.`, isOk: true }
}
