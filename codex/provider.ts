import { homedir } from 'node:os'

import { type Facts, isContextFull, shortPath } from '../shared/items'
import { tintFor } from '../shared/tint'
import { readConfig, readConfigFile } from './config'
import { createGit } from './git'
import { createFire, createLight, createMeter } from './motion'
import type { Node } from './node'
import { render } from './render'
import { type State, createdAt, readLimits, readUsage } from './state'

export function createProvider(clock: () => number = Date.now) {
  const measure = createMeter()
  const light = createLight()
  const fire = createFire()
  // Codex passes this on only when the server's `env_vars` names it.
  const isColorless = Boolean(process.env.NO_COLOR)
  const git = createGit()

  return (state: State): Node => {
    const now = clock()
    // Read every time, so that a change shows within a second.
    const read = readConfig(readConfigFile())
    const config = isColorless ? { ...read, colors: undefined } : read
    const { id = '', agent, model, workspace, usage } = state.thread ?? {}
    const cwd = workspace?.cwd
    const tokens = readUsage(state)
    const isBusy = agent?.state === 'working' || agent?.state === 'thinking'
    const wantsGit = config.lines.flat().some(one => one === 'branch' || one === 'diff')
    const rate = measure(id, tokens, now, isBusy)
    const isActive = isBusy || rate > 0
    const { context_window_size: window, used_tokens, used_percentage } =
      usage?.context ?? {}

    const facts: Facts = {
      now,
      model: model?.display_name,
      effort: model?.reasoning_level,
      context: window
        ? { tokens: used_tokens, window, percent: used_percentage }
        : undefined,
      limits: readLimits(state),
      ...(cwd && wantsGit ? git(cwd, now) : {}),
      cwd: cwd && shortPath(cwd, homedir()),
      tokens: tokens ?? {},
      startedAt: createdAt(id),
      version: state.app?.cli_version,
    }

    // Codex tells no point where it compacts, so a full context is 85%.
    const isFull = isContextFull(facts)
    facts.state = isFull ? 'context' : isBusy ? 'working' : 'idle'

    return render(
      facts,
      {
        rate: isActive ? rate : undefined,
        lit: light(isActive, now),
        fire: fire(isActive, rate, now),
        isColorless,
        costUsd: usage?.cost?.total_cost_usd,
        tint: isFull ? tintFor('context', now) : undefined,
      },
      config,
    )
  }
}
