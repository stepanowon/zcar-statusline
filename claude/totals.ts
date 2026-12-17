import type { EngineInterface } from 'claude-code'

import { type Usage, addUsage, noteUsage } from '../shared/usage'

/** One read may answer 4 MiB at most. */
const READ_BYTES = 2 * 1024 * 1024

/** The transcript `usage` was counted from; another means a new session. */
let countedPath: string | undefined
let usage: Usage = {}
let costUsd: number | undefined

async function countFile(
  $: EngineInterface,
  path: string,
  byResponse: Map<string, Usage>,
  until: number,
) {
  const { size } = await $.fs.stat(path)
  let rest = ''

  for (let offset = 0; offset < size; offset += READ_BYTES) {
    const lines = (
      rest + (await $.fs.read(path, { offset, length: READ_BYTES }))
    ).split('\n')
    rest = lines.pop() ?? ''
    for (const line of lines) noteUsage(line, byResponse, until)
  }
  noteUsage(rest, byResponse, until)
}

/** What the session used before `until`, its subagents included. */
async function countTranscripts(
  $: EngineInterface,
  path: string,
  until: number,
) {
  const byResponse = new Map<string, Usage>()

  if (path !== '' && (await $.fs.exists(path))) {
    await countFile($, path, byResponse, until)

    // A subagent's file that cannot be read is left out alone.
    const folder = `${path.replace(/\.jsonl$/, '')}/subagents`
    const files = (await $.fs.exists(folder).catch(() => false))
      ? await $.fs.list(folder).catch(() => [])
      : []
    for (const { name } of files) {
      if (name.endsWith('.jsonl')) {
        await countFile($, `${folder}/${name}`, byResponse, until).catch(
          () => undefined,
        )
      }
    }
  }

  return [...byResponse.values()].reduce(addUsage, {})
}

/** Counts what the session used before this module loaded, once a session. */
export async function countSession($: EngineInterface) {
  // What is recorded from here on is counted as it streams, not from the file.
  const now = await $.clock.now()
  const { transcriptPath } = await $.session.info()
  if (transcriptPath === countedPath) return

  countedPath = transcriptPath
  usage = {}
  const earlier = await countTranscripts($, transcriptPath, now).catch(
    () => undefined,
  )
  // Another session may have begun while the files were read.
  if (transcriptPath !== countedPath) return
  if (!earlier) {
    // Counted anew at the next refresh.
    countedPath = undefined
    return
  }
  // Added, not assigned: a response may finish while the files are read.
  usage = addUsage(usage, earlier)
}

/** Adds what one response used. */
export function addResponse(used: Usage) {
  usage = addUsage(usage, used)
}

export function setCost(usd: number | undefined) {
  costUsd = usd
}

/** What the session has used and cost so far. */
export const readTotals = () => ({ usage, costUsd })
