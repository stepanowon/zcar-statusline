import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

/** With forward slashes, which every shell takes. */
const SCRIPT = fileURLToPath(new URL('./zcar.mjs', import.meta.url)).replaceAll('\\', '/')
const SKILL = new URL('./skills/zcar/SKILL.md', import.meta.url)
/** How the plugin's skill finds the script: from where it lies itself. */
const BY_PLACE =
  "`zcar.mjs`, two folders above this file's folder (`../../zcar.mjs`). Run it by its absolute path."

/** Adds the plugin's skill without the plugin, naming this clone's script. */
export function install(): { text: string; isOk: boolean } {
  const folder = join(
    process.env.ZCAR_AGY_SKILLS || join(homedir(), '.gemini', 'config', 'skills'),
    'zcar',
  )
  const skill = readFileSync(SKILL, 'utf8')
    .replaceAll('\r\n', '\n')
    .replace(BY_PLACE, () => `\`${SCRIPT}\`.`)
    .replace('<absolute path>/zcar.mjs', () => SCRIPT)
  mkdirSync(folder, { recursive: true })
  writeFileSync(join(folder, 'SKILL.md'), skill)

  return {
    text: `Installed ${join(folder, 'SKILL.md')}\nIn agy, run /skills reload, then /zcar on.`,
    isOk: true,
  }
}
