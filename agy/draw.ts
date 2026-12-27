import { createRate } from '../shared/rate'
import { tintFor } from '../shared/tint'
import { type Config, DEFAULTS } from './config'
import { readGit } from './git'
import { recall, remember } from './memory'
import { type Payload, folderOf, isBusy, readFacts } from './payload'
import { ROWS, render } from './render'

/** The status line for what agy sent, moved on from the last run. */
export async function draw(
  payload: Payload,
  now: number,
  config: Config = DEFAULTS,
): Promise<string[]> {
  const id = payload.conversation_id ?? ''
  const before = recall(id)
  const context = payload.context_window
  const output = context?.total_output_tokens ?? 0
  const isActive = isBusy(payload)

  // Only output counts: whether agy's input total holds cache reads is not told.
  const samples = before?.samples ?? []
  if (before && output > before.output) {
    samples.push({ at: now, tokens: output - before.output })
  }
  const recent = createRate()
  for (const { at, tokens } of samples) recent.add(at, tokens)
  const rate = recent.read(now) ?? 0

  const isWaiting = payload.tool_confirmation_pending === true
  // The next pose at each run, however long ago the last was.
  const pose = (before?.pose ?? 0) + (isActive && !isWaiting ? 1 : 0)
  const cwd = config.lines.flat().some(id => id === 'branch' || id === 'diff')
    ? folderOf(payload)
    : undefined
  const git = cwd ? await readGit(cwd, before?.git, now) : undefined
  remember(
    id,
    { at: now, pose, output, samples: samples.filter(({ at }) => now - at < 5000), git },
    !before,
  )

  const { facts, signal } = readFacts(payload, { branch: git?.branch, diff: git?.diff }, now)

  return render(
    {
      facts,
      rate: isActive ? rate : undefined,
      // Awake too while it waits for an answer.
      isAwake: isActive || isWaiting,
      pose,
      // No pulse: it would stop at whatever brightness it had.
      tint: tintFor(signal, now, false),
      total: (context?.total_input_tokens ?? 0) + output,
      costUsd: payload.cost?.total_usd,
      columns: payload.terminal_width || 80,
      rows: ROWS,
    },
    config,
    Boolean(process.env.NO_COLOR),
  )
}
