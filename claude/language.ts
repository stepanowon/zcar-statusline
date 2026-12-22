import type { EngineInterface } from 'claude-code'

import {
  LANGUAGES,
  LANGUAGE_USAGE,
  type Language,
  MESSAGES,
  type Messages,
  readLanguage,
} from '../shared/messages'

/** The language in use, and whether it follows the system's. */
type Choice = { language: Language; isAuto: boolean }

let choice: Choice | undefined
/** Counts the choices made, so a read that one overtook is dropped. */
let edits = 0

const DEFAULTS_MS = 2000

/**
 * The first language here among those macOS is set to, best first. Apps opened
 * from the Dock get no locale variables, so its settings are asked.
 */
async function macLanguage($: EngineInterface): Promise<Language | undefined> {
  const { platform } = await $.session.info()
  if (platform !== 'macos') return undefined
  const ran = await $.process.run(
    ['/usr/bin/defaults', 'read', '-g', 'AppleLanguages'],
    { timeoutMs: DEFAULTS_MS },
  )
  if (ran.exitCode !== 0) return undefined

  // Printed as `(\n    "ko-KR",\n    en\n)`, quoted only where it has to be.
  return ran.stdout
    .split(/[\s(),"]+/)
    .map(readLanguage)
    .find(language => language !== undefined)
}

/**
 * The system's language: the locale variables, then macOS's own settings, then
 * what the runtime tells.
 */
async function systemLanguage($: EngineInterface): Promise<Language> {
  const locale =
    (await $.env.get('LC_ALL')) ||
    (await $.env.get('LC_MESSAGES')) ||
    (await $.env.get('LANG')) ||
    (await macLanguage($).catch(() => undefined)) ||
    // Windows sets none of the variables.
    Intl.DateTimeFormat().resolvedOptions().locale

  return readLanguage(locale) ?? 'en'
}

/** Reads the store, which another session may have written. Never rejects. */
export async function loadLanguage($: EngineInterface): Promise<Messages> {
  const before = edits
  const saved = readLanguage(
    await $.store.get('language').catch(() => undefined),
  )
  const read: Choice = {
    language: saved ?? (await systemLanguage($).catch(() => 'en' as const)),
    isAuto: saved === undefined,
  }
  if (edits === before || choice === undefined) choice = read

  return MESSAGES[choice.language]
}

/** What is known already, to draw without waiting. */
export async function currentMessages($: EngineInterface): Promise<Messages> {
  return choice ? MESSAGES[choice.language] : loadLanguage($)
}

/** The language in use by its own name, and whether it is the system's. */
export const languageName = () =>
  choice ? `${LANGUAGES[choice.language]}${choice.isAuto ? ' (auto)' : ''}` : ''

/** Keeps a language, or follows the system's again without one. */
async function saveLanguage($: EngineInterface, chosen: Language | undefined) {
  const language = chosen ?? (await systemLanguage($))
  edits++
  choice = { language, isAuto: chosen === undefined }
  $.ui.invalidate('ui.render')
  if (chosen === undefined) await $.store.delete('language')
  else await $.store.set('language', chosen)
  edits++
}

/** Moves on to the next language: the system's, each one here, the system's. */
export async function nextLanguage($: EngineInterface) {
  if (choice === undefined) await loadLanguage($)
  const all = Object.keys(LANGUAGES) as Language[]
  const { language, isAuto } = choice!
  await saveLanguage($, isAuto ? all[0] : all[all.indexOf(language) + 1])
}

/** Answers `/zcar lang <typed>`; without a language it tells the one in use. */
export async function chooseLanguage($: EngineInterface, typed: string) {
  const say = await loadLanguage($)
  if (typed === '') return `${say.language(languageName())}\n${LANGUAGE_USAGE}`

  const language = readLanguage(typed)
  if (language === undefined && typed.toLowerCase() !== 'auto') {
    return `${say.unknownLanguage(typed)}\n${LANGUAGE_USAGE}`
  }
  await saveLanguage($, language)

  return (await currentMessages($)).language(languageName())
}
