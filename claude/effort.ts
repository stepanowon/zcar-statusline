import type { EngineInterface } from 'claude-code'

import { modelName } from '../shared/items'

/**
 * The effort until a request says what it carried: the one set, else the one
 * this model last ran at, since the engine tells a module no model's default.
 */
export async function configuredEffort($: EngineInterface) {
  const level =
    (await $.env.get('CLAUDE_CODE_EFFORT_LEVEL')) ||
    (await $.settings.read({ key: 'effortLevel' })) ||
    (await lastEfforts($))[modelName(await $.session.model())]

  return typeof level === 'string' ? level : undefined
}

async function lastEfforts($: EngineInterface) {
  return ((await $.store.get('efforts')) ?? {}) as Record<string, string>
}

export async function rememberEffort(
  $: EngineInterface,
  model: string,
  level: string,
) {
  const efforts = await lastEfforts($)
  const name = modelName(model)
  if (efforts[name] !== level) {
    await $.store.set('efforts', { ...efforts, [name]: level })
  }
}

/** The level `/effort` was given, or the one its answer names if picked there. */
export function namedEffort(args: string, answer: string | undefined) {
  const level = /\b(low|medium|high|xhigh|max)\b/

  return (level.exec(args) ?? level.exec(answer ?? ''))?.[1]
}
