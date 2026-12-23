// What the tests of a whole session share: stand-ins for the engine around it.
import type { On } from 'claude-code'
import { type Engine, mock } from 'claude-code/testing'

import { DEFAULT_COLORS } from '../../shared/colors'
import { SUGGESTED } from '../../shared/layout'

/** The words the tests look for, whatever the machine's language is. */
export const ENGLISH = { LANG: 'en_US.UTF-8' }
export const SITE = {
  plugin: 'zcar-statusline',
  component: 'StatusLine',
  surface: 'terminal',
  requestId: 'status-line',
} as const
export const PROPS = {
  text: 'my own status',
  isManaged: false,
  isWorking: false,
  maxRows: 5,
  columns: 100,
}
export const STEP = { turnId: 't', index: 0, model: 'm', messageCount: 1 }
export const USAGE = {
  model: 'm',
  input_tokens: 1000,
  cache_creation_input_tokens: 2000,
  cache_read_input_tokens: 900000,
  output_tokens: 500,
}

/** The store of one who chose the plain scanner, and nothing else. */
export const SCANNER = {
  layout: { lines: SUGGESTED, light: 'scanner', colors: DEFAULT_COLORS },
}

/** Stands for the engine drawing the person's own status line. */
export const drawOwn = (on: On) =>
  on('ui.render', { component: 'StatusLine' }, ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>{e.props.text}</Text>
  })

const row = (id: string, output_tokens: number) =>
  `${JSON.stringify({ message: { id, usage: { output_tokens } } })}\n`

export const FILES: Record<string, string> = {
  '/p/s.jsonl': row('a', 1) + row('a', 4000) + '{"type":"user"}\n',
  '/p/s/subagents/agent-1.jsonl': row('b', 500),
}

/** Windows hands paths on as `C:\\p\\s.jsonl`. */
const file = (files: Record<string, string>, path: string) =>
  files[path.replace(/^[A-Z]:/, '').replaceAll('\\', '/')] ?? ''

/** Stands for a session with an earlier response and a subagent's. */
export const earlierSession = (
  on: On,
  files = FILES,
  isLocked: (path: string) => boolean = () => false,
) => {
  mock.store(on, SCANNER)
  on('command.register', () => ({ value: { command: 'zcar' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.info', () => ({ value: { transcriptPath: '/p/s.jsonl' } }) as never)
  on('session.usage', () => ({
    value: {
      startedAt: 0,
      context: {},
      rateLimits: [],
      cost: { usd: 1.234 },
    },
  }) as never)
  on('fs.exists', () => ({ value: true }))
  on('fs.stat', (_, e) => {
    if (isLocked(e.path)) throw new Error('locked')

    return {
      value: { kind: 'file', size: file(files, e.path).length },
    } as never
  })
  on('fs.read', (_, e) => ({ value: file(files, e.path) }) as never)
  on('fs.list', () => ({ value: [{ name: 'agent-1.jsonl' }] }) as never)
}

/** Stands for a session whose every figure is known. */
export const richSession = (
  on: On,
  settings: object = {},
  env: object = {},
  isOffline = false,
) => {
  const NOW = 1_800_000_000_000
  const iso = (ms: number) => new Date(NOW + ms).toISOString()
  const ran: string[] = []
  /** What each command was run under. */
  const envs: unknown[] = []
  const session = { model: 'claude-opus-5-5' }

  const clock = mock.clock(on, { now: NOW })
  mock.env(on, { ...ENGLISH, HOME: '/home/me', ...env })
  on('session.model', () => ({ value: session.model }) as never)
  on('session.cwd', () => ({ value: '/home/me/app' }) as never)
  on('session.turns', () => ({ value: 3 }) as never)
  on('session.version', () => ({ value: { version: '2.1.348' } }) as never)
  on('settings.read', () => ({ value: { effortLevel: 'high', ...settings } }) as never)
  on('session.usage', () => ({
    value: {
      startedAt: NOW - 5 * 60_000,
      context: { tokens: 46_000, window: 200_000, percent: 23 },
      rateLimits: [
        { kind: 'five_hour', percentUsed: 86, resetsAt: iso(88 * 60_000) },
        { kind: 'seven_day', percentUsed: 5, resetsAt: iso(76 * 3_600_000) },
      ],
    },
  }) as never)
  on('process.run', (_, e) => {
    ran.push(e.argv.join(' '))
    envs.push(e.init?.env)
    const stdout = e.argv.includes('diff')
      ? ' 2 files changed, 81 insertions(+), 45 deletions(-)\n'
      : e.argv.includes('config')
        ? 'system\tfilter.lfs.clean\nlocal\tfilter.probe.clean\n'
        : 'main\n'

    return { value: { exitCode: 0, stdout, stderr: '' } } as never
  })
  on('session.authorize', () => ({
    value: { handle: 'h', kind: 'bearer' },
  }) as never)
  on('http.fetch', (_, e) => {
    ran.push(e.url)
    if (isOffline) throw new Error('offline')
    const text = JSON.stringify({ seven_day_opus: { utilization: 12 } })

    return { value: { status: 200, ok: true, headers: {}, text } } as never
  })
  on('ui.open', () => ({ value: { isPlaced: true } }) as never)

  return { ran, envs, clock, session }
}

export const run = (args: string) => ({
  command: 'zcar',
  args,
  origin: { kind: 'composer' } as const,
  presentation: { isFullscreen: false, columns: 100 },
})

export const PANE = {
  plugin: 'zcar-statusline',
  component: 'Pane',
  surface: 'terminal',
  requestId: 'zcar-items',
  props: {
    title: 'Status line',
    isFocused: true,
    bodyColumns: 60,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 30 },
    view: {},
  },
} as const
export const BAND = {
  plugin: 'zcar-statusline',
  component: 'AbovePrompt',
  requestId: 'band',
} as const
export const BAND_PROPS = {
  hasSurvey: false,
  isCollapsed: false,
  isWorking: false,
  maxRows: 20,
  bodyColumns: 100,
  scroll: { offset: 0, bodyRows: 20 },
  view: {},
}

/** Stands for the engine, which draws nothing of its own in the band. */
export const emptyBand = (on: On) =>
  on('ui.render', { component: 'AbovePrompt' }, ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>no band</Text>
  })

/** The color of the first lamp, as the status line draws it now. */
export const firstLamp = async ($: Engine) => {
  const ui = await $.ui.mount({ ...SITE, props: PROPS })
  const lamp = (await ui.findAll({ type: 'Text', text: /^▄$/ }))[0]
  await ui.unmount()

  return (lamp?.props as { color?: string } | undefined)?.color
}

export const START = { cwd: '/', surface: 'terminal', isInteractive: true } as const
