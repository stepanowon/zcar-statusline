import type { EngineInterface } from 'claude-code'

/** The plugin's version from its manifest, once read; undefined until then. */
let version: string | undefined

export const currentVersion = () => version

/** Reads the version from plugin.json, once. */
export async function lookUpVersion($: EngineInterface) {
  if (version !== undefined) return
  const manifest = JSON.parse(
    await $.fs.read(`${$.plugin.root}/.claude-plugin/plugin.json`),
  ) as { version?: unknown }
  if (typeof manifest.version !== 'string') return

  version = manifest.version
  $.ui.invalidate('ui.render')
}
