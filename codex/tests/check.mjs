// Runs the provider as Codex does. Usage: node --test codex/tests/check.mjs
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createInterface } from 'node:readline'
import { after, before, test } from 'node:test'
import { fileURLToPath } from 'node:url'

const home = mkdtempSync(join(tmpdir(), 'zcar-'))
const root = fileURLToPath(new URL('../..', import.meta.url))
const configure = value =>
  writeFileSync(join(home, 'zcar.json'), typeof value === 'string' ? value : JSON.stringify(value))
let server
let lines
let id = 0

before(() => {
  server = spawn(process.execPath, [join(root, 'codex/statusline.mjs')], {
    env: { ...process.env, CODEX_HOME: home },
    stdio: ['pipe', 'pipe', 'inherit'],
  })
  lines = createInterface({ input: server.stdout })[Symbol.asyncIterator]()
})
after(() => {
  server.kill()
  rmSync(home, { recursive: true })
})

async function call(method, params) {
  server.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id: ++id, method, params })}\n`)
  const reply = JSON.parse((await lines.next()).value)
  assert.equal(reply.id, id)
  return reply
}

const state = (output = 1000, thread = '0197a1b2-c3d4-7000-8000-000000000001', agent = 'working') => ({
  account: {
    rate_limits: [
      {
        limit_id: 'codex',
        limit_name: null,
        primary_limit: { used_percent: 42, window_minutes: 300, resets_at: Date.now() / 1000 + 5430 },
        secondary_limit: { used_percent: 90, window_minutes: 10080, resets_at: null },
      },
    ],
  },
  app: { cli_version: '0.177.3', display_mode: 'standard' },
  thread: {
    id: thread,
    agent: { state: agent },
    model: { display_name: 'test-model', reasoning_level: 'high', provider: 'x' },
    workspace: { cwd: root },
    usage: {
      context: { context_window_size: 200000, used_tokens: 50000, used_percentage: 25 },
      total: {
        total_input_tokens: 10000,
        cache_read_input_tokens: 6000,
        cache_write_input_tokens: 1000,
        other_input_tokens: 3000,
        output_tokens: output,
      },
      cost: { total_cost_usd: 1.234 },
    },
  },
})

async function read(snapshot) {
  const { result, error } = await call('resources/read', {
    uri: 'ui://zcar-statusline/footer',
    _meta: { 'com.openai/codex-statusline-state': snapshot },
  })
  assert.equal(error, undefined)
  return JSON.parse(result.contents[0].text)
}
const words = node =>
  typeof node === 'string' ? node : node.children.map(words).join(node.type === 'col' ? '\n' : '')
const nodes = node => (typeof node === 'string' ? 1 : 1 + node.children.reduce((n, c) => n + nodes(c), 0))

test('advertises one status line', async () => {
  await call('initialize', {})
  const { tools } = (await call('tools/list')).result
  assert.equal(tools.length, 1)
  assert.equal(tools[0]._meta['openai/ui'].entrypoints[0].resourceUri, 'ui://zcar-statusline/footer')
  assert.equal((await call('nope')).error.code, -32601)
})

test('draws the suggested items and measures the rate', async () => {
  await read(state())
  await new Promise(resolve => setTimeout(resolve, 1500))
  const shown = words(await read(state(6000)))
  for (const part of ['test-model', 'effort high', 'git ', 'ctx 50.0k/200k', '25%', '5h 42%', '5h reset 1h 30m', 'week 90%', '1.0k tok/s', 'total 16.0k tok', '~$1.23']) {
    assert.ok(shown.includes(part), `${part} in\n${shown}`)
  }
  assert.ok(!shown.includes('week reset'))
})

test('the light keeps one speed however many tokens are used', async () => {
  const head = async output => {
    const track = /\[(.{24})\]/.exec(words(await read(state(output, 'speed'))))[1]
    return Math.max(...['█', '▓'].map(lamp => track.lastIndexOf(lamp)))
  }
  const heads = []
  for (const output of [1000, 1000, 500000]) {
    heads.push(await head(output))
    await new Promise(resolve => setTimeout(resolve, 1000))
  }
  for (const i of [1, 2]) {
    const step = Math.abs(heads[i] - heads[i - 1])
    assert.ok(step >= 3 && step <= 5, heads.join())
  }
})

test('the light moves while working and goes out when idle', async () => {
  const track = async agent => /\[(.{24})\]/.exec(words(await read(state(1000, 'light', agent))))[1]
  const first = await track('working')
  assert.match(first, /█/)
  await new Promise(resolve => setTimeout(resolve, 1000))
  assert.notEqual(await track('working'), first)
  assert.equal(await track('ready'), '·'.repeat(24))
})

test('counts the first response of a new thread', async () => {
  const fresh = state(1000, 'fresh')
  delete fresh.thread.usage.total
  await read(fresh)
  // 3000 input, 1000 cache writes and 1000 output over five seconds.
  assert.match(words(await read(state(1000, 'fresh'))), /1\.0k tok\/s/)
})

test('keeps threads apart and goes idle', async () => {
  assert.match(words(await read(state(99999, 'other', 'ready'))), /idle/)
})

test('stays within the node limit with every item', async () => {
  configure({ items: 'model effort context branch diff 5h / 5h-reset week week-reset cwd tokens / cache-hit duration version', colors: 'cyan pink' })
  const tree = await read(state())
  assert.ok(nodes(tree) <= 256, String(nodes(tree)))
  assert.match(words(tree), /cache hit 60%/)
  assert.match(words(tree), /session \d+d/)
})

test('reports settings it cannot use', async () => {
  configure({ items: 'model turns' })
  assert.match(words(await read(state())), /Not available in Codex: turns/)
  configure({ items: 'model on' })
  assert.match(words(await read(state())), /Unknown item: on/)
  configure('{')
  assert.match(words(await read(state())), /not valid JSON/)
  configure({ items: 'off', colors: 'off' })
  assert.equal((await read(state())).children.length, 1)
})

test('draws an empty snapshot', async () => {
  assert.match(words(await read({})), /idle/)
})
