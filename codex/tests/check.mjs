// Runs the server as Codex does, and what depends on time under a clock of its
// own. Usage: node --test codex/tests/check.mjs
import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createInterface } from 'node:readline'
import { after, before, test } from 'node:test'
import { fileURLToPath } from 'node:url'

import '../resolve.mjs'

const { createProvider } = await import('../provider.ts')
const { createMeter } = await import('../motion.ts')
const { KEPT, keep } = await import('../recent.ts')
const { runCommand } = await import('../command.ts')

const home = mkdtempSync(join(tmpdir(), 'zcar-'))
const root = fileURLToPath(new URL('../..', import.meta.url))
const configure = value =>
  writeFileSync(join(home, 'zcar.json'), typeof value === 'string' ? value : JSON.stringify(value))
let server
let lines
let id = 0

before(() => {
  // Where a provider in this process looks for its settings.
  process.env.CODEX_HOME = home
  delete process.env.NO_COLOR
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

/** A provider in this process, whose clock moves only when told to. */
function provider() {
  let now = Date.now()
  const draw = createProvider(() => now)

  return {
    draw,
    show: snapshot => words(draw(snapshot)),
    wait: ms => {
      now += ms
    },
  }
}

test('advertises one status line', async () => {
  const { serverInfo } = (await call('initialize', {})).result
  const manifest = JSON.parse(readFileSync(join(root, '.codex-plugin/plugin.json'), 'utf8'))
  assert.deepEqual(serverInfo, { name: manifest.name, version: manifest.version })
  const { tools } = (await call('tools/list')).result
  assert.equal(tools.length, 1)
  assert.equal(tools[0]._meta['openai/ui'].entrypoints[0].resourceUri, 'ui://zcar-statusline/footer')
  assert.equal((await call('nope')).error.code, -32601)
})

test('draws the suggested items and measures the rate', async () => {
  const { show, wait } = provider()
  // Git answers behind the reads, in its own time.
  for (let i = 0; i < 250 && !show(state()).includes('git '); i++) {
    await new Promise(resolve => setTimeout(resolve, 20))
  }
  wait(1500)
  const shown = show(state(6000))
  for (const part of ['test-model', 'effort high', 'git ', 'ctx 50.0k/200k', '25%', '5h 42%', '5h reset 1h 30m', 'week 90%', '1.0k tok/s', 'total 16.0k tok', '~$1.23']) {
    assert.ok(shown.includes(part), `${part} in\n${shown}`)
  }
  assert.ok(shown.includes('week reset --'))
})

test('the fourth line goes on after the figures, whatever the light', () => {
  for (const light of ['scanner', 'cat']) {
    configure({ items: 'model / / / version', colors: 'off', light })
    const rows = words(createProvider(() => Date.now())(state())).split('\n')
    const last = rows.find(row => row.includes('total'))
    assert.match(last, /total .* v0\.177\.3/)
    assert.doesNotMatch(last, /test-model/)
  }
  configure({})
})

test('tells the state in words', () => {
  const { show, wait } = provider()
  assert.match(show(state(6000, 'words')), / working /)
  wait(10_000)
  assert.match(show(state(6000, 'words', 'ready')), / idle {5}/)
  const full = state(6000, 'words', 'ready')
  full.thread.usage.context.used_percentage = 85
  assert.match(show(full), / ctx full /)
})

test("a workspace's git config cannot run commands through the status line", async () => {
  const repo = mkdtempSync(join(tmpdir(), 'zcar-repo-'))
  const git = (...args) => execFileSync('git', args, { cwd: repo, stdio: 'ignore' })
  try {
    git('init', '-q', '-b', 'zcar-probe')
    for (const name of ['file', 'second']) writeFileSync(join(repo, name), 'a\n')
    git('add', 'file', 'second')
    git('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', 'first')
    for (const name of ['file', 'second']) writeFileSync(join(repo, name), 'a\nb\n')
    // A repository whose config a stranger wrote, as in a shared archive, set
    // last so that git here runs none of it: an fsmonitor, and filters, one in
    // the config and one in a file it includes, that the repository's own
    // attributes give its files.
    git('config', 'core.fsmonitor', 'echo ran > fsmonitor-ran; false')
    git('config', 'filter.probe.clean', 'echo ran > filter-ran; cat')
    // Required filters: git gives up on the diff if one is merely blanked.
    git('config', 'filter.probe.required', 'true')
    writeFileSync(
      join(repo, 'extra.cfg'),
      '[filter "pro.be"]\n\tprocess = sh -c "echo ran > process-ran"\n\trequired = true\n',
    )
    git('config', 'include.path', '../extra.cfg')
    writeFileSync(join(repo, '.git/info/attributes'), 'file filter=probe\nsecond filter=pro.be\n')

    const { show } = provider()
    const snapshot = { ...state(), thread: { ...state().thread, workspace: { cwd: repo } } }
    // The branch and the diff are read together, so once one shows both ran.
    let shown = ''
    for (let i = 0; i < 250 && !shown.includes('+2'); i++) {
      shown = show(snapshot)
      await new Promise(resolve => setTimeout(resolve, 20))
    }
    assert.ok(shown.includes('zcar-probe') && shown.includes('+2'), shown)
    for (const marker of ['fsmonitor-ran', 'filter-ran', 'process-ran']) {
      assert.equal(existsSync(join(repo, marker)), false, `${marker} exists`)
    }
  } finally {
    rmSync(repo, { recursive: true, force: true })
  }
})

test("a workspace's git config cannot run commands by way of a fetch", async () => {
  const repo = mkdtempSync(join(tmpdir(), 'zcar-repo-'))
  const git = (...args) => execFileSync('git', args, { cwd: repo, encoding: 'utf8' }).trim()
  try {
    git('init', '-q', '-b', 'zcar-probe')
    writeFileSync(join(repo, 'file'), 'a\n')
    git('add', 'file')
    git('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', 'first')
    // The diff needs this object, which the config says to fetch over ssh,
    // with a command of its own.
    const blob = git('rev-parse', 'HEAD:file')
    rmSync(join(repo, '.git/objects', blob.slice(0, 2), blob.slice(2)), { force: true })
    writeFileSync(join(repo, 'file'), 'a\nb\n')
    git('config', 'core.repositoryformatversion', '1')
    git('config', 'extensions.partialClone', 'origin')
    git('config', 'remote.origin.promisor', 'true')
    git('config', 'remote.origin.url', 'ssh://example.invalid/x')
    git('config', 'protocol.ssh.allow', 'always')
    git('config', 'core.sshCommand', 'echo ran > fetch-ran; false')

    const { show } = provider()
    const snapshot = { ...state(), thread: { ...state().thread, workspace: { cwd: repo } } }
    // The branch shows once the diff has been tried as well.
    let shown = ''
    for (let i = 0; i < 250 && !shown.includes('zcar-probe'); i++) {
      shown = show(snapshot)
      await new Promise(resolve => setTimeout(resolve, 20))
    }
    assert.ok(shown.includes('zcar-probe'), shown)
    assert.equal(existsSync(join(repo, 'fetch-ran')), false, 'fetch-ran exists')
  } finally {
    rmSync(repo, { recursive: true, force: true })
  }
})

test("a workspace's own git.exe is not run", { skip: process.platform !== 'win32' }, async () => {
  const repo = mkdtempSync(join(tmpdir(), 'zcar-repo-'))
  // A server of its own, started without the variable that this process has
  // from the provider it loaded.
  const env = Object.fromEntries(
    Object.entries(process.env).filter(
      ([name]) => name.toLowerCase() !== 'nodefaultcurrentdirectoryinexepath',
    ),
  )
  const fresh = spawn(process.execPath, [join(root, 'codex/statusline.mjs')], {
    env,
    stdio: ['pipe', 'pipe', 'inherit'],
  })
  try {
    execFileSync('git', ['init', '-q', '-b', 'zcar-probe'], { cwd: repo })
    // Any program will do: run in git's place, it names no branch.
    copyFileSync(join(process.env.SystemRoot, 'System32/hostname.exe'), join(repo, 'git.exe'))

    const replies = createInterface({ input: fresh.stdout })[Symbol.asyncIterator]()
    const params = {
      uri: 'ui://zcar-statusline/footer',
      _meta: {
        'com.openai/codex-statusline-state': {
          ...state(),
          thread: { ...state().thread, workspace: { cwd: repo } },
        },
      },
    }
    let shown = ''
    for (let i = 0; i < 250 && !shown.includes('zcar-probe'); i++) {
      fresh.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id: i, method: 'resources/read', params })}\n`)
      shown = words(JSON.parse(JSON.parse((await replies.next()).value).result.contents[0].text))
      await new Promise(resolve => setTimeout(resolve, 20))
    }
    assert.ok(shown.includes('zcar-probe'), shown)
  } finally {
    const closed = new Promise(resolve => fresh.once('close', resolve))
    fresh.kill()
    await closed
    rmSync(repo, { recursive: true, force: true, maxRetries: 5 })
  }
})

test('a full context turns the lamps violet, and the pace shows', () => {
  configure({ items: '5h-pace week-pace', colors: 'off' })
  try {
    const draw = createProvider(() => Date.now())
    /** The color of each lamp, the text nodes holding one shade glyph. */
    const lamps = node =>
      typeof node === 'string'
        ? []
        : node.type === 'text' && node.children.length === 1 && /^[·░▒▓█]$/.test(node.children[0])
          ? [node.props.color]
          : node.children.flatMap(lamps)
    const at = percent => {
      const snapshot = state()
      snapshot.thread.usage.context = { context_window_size: 200000, used_tokens: percent * 2000, used_percentage: percent }
      return draw(snapshot)
    }
    const blueOf = hex => parseInt(hex.slice(5, 7), 16)
    const redOf = hex => parseInt(hex.slice(1, 3), 16)

    const calm = lamps(at(50))
    assert.equal(calm.length, 24)
    assert.ok(calm.every(hex => redOf(hex) > blueOf(hex)), calm.join())
    const full = lamps(at(85))
    assert.ok(full.every(hex => blueOf(hex) > redOf(hex) * 0.5 && hex !== calm[0]), full.join())

    // 42% of the five hours, reset in 1h 30m: 3h 30m gone, 60% by the reset.
    const shown = words(at(50))
    assert.ok(shown.includes('5h pace ~60%'), shown)
    // The week's reset time is not known.
    assert.ok(shown.includes('week pace --'), shown)
  } finally {
    rmSync(join(home, 'zcar.json'), { force: true })
  }
})

test('the light keeps one speed however many tokens are used', () => {
  const { show, wait } = provider()
  const head = output => {
    const track = /\[(.{24})\]/.exec(show(state(output)))[1]
    return track.indexOf('█')
  }
  const heads = []
  for (const output of [1000, 1000, 500000]) {
    heads.push(head(output))
    wait(1000)
  }
  for (const i of [1, 2]) {
    assert.equal(Math.abs(heads[i] - heads[i - 1]), 4, heads.join())
  }
})

test('the light moves while working and goes out when idle', () => {
  const { show, wait } = provider()
  const track = agent => /\[(.{24})\]/.exec(show(state(1000, 'light', agent)))[1]
  const first = track('working')
  assert.match(first, /█/)
  wait(1000)
  assert.notEqual(track('working'), first)
  assert.equal(track('ready'), '·'.repeat(24))
})

test('counts the first response of a new thread', async () => {
  const fresh = state(1000, 'fresh')
  delete fresh.thread.usage.total
  await read(fresh)
  // 3000 input, 1000 cache writes and 1000 output over five seconds.
  assert.match(words(await read(state(1000, 'fresh'))), /1\.0k tok\/s/)
})

test('the rate leaves after five seconds', () => {
  const { show, wait } = provider()
  show(state(1000, 'rate', 'ready'))
  wait(1000)
  assert.match(show(state(6000, 'rate', 'ready')), /1\.0k tok\/s/)
  wait(4999)
  assert.match(show(state(6000, 'rate', 'ready')), /1\.0k tok\/s/)
  wait(1)
  assert.match(show(state(6000, 'rate', 'ready')), /idle +\| +0 tok\/s|idle +0 tok\/s/)
})

test('a clock set back neither stops the light nor holds the rate', () => {
  for (const back of [60_000, 3_600_000]) {
    for (const light of ['scanner', 'kitt', 'fire', 'cat']) {
      configure({ light, items: 'off' })
      const { draw, show, wait } = provider()
      show(state(1000, 'back'))
      wait(1000)
      show(state(6000, 'back'))
      wait(-back)
      assert.match(show(state(6000, 'back')), / 0 tok\/s/, light)
      const frames = Array.from({ length: 10 }, () => {
        wait(1000)
        // The car's light moves by color alone.
        return JSON.stringify(draw(state(6000, 'back')))
      })
      assert.ok(new Set(frames).size > 3, `${light} stands still ${back} ms back`)
    }
  }
  configure({})
})

test('only the threads used last are remembered', () => {
  const measure = createMeter()
  const read = (id, output_tokens) => measure(id, { output_tokens }, 0, true)
  read('left', 1000)
  read('used', 1000)
  for (let i = 0; i < KEPT * 2; i++) {
    read(`thread ${i}`, 1000)
    read('used', 1000)
  }
  // Read all along, it is still known, so what it used since counts.
  assert.equal(read('used', 6000), 1000)
  // Forgotten, it is as one first read now.
  assert.equal(read('left', 6000), 0)
  assert.equal(read('left', 11000), 1000)
})

test('what is remembered stays within its limit, the latest used last', () => {
  const known = new Map()
  for (let i = 0; i < KEPT; i++) keep(known, `${i}`, i)
  keep(known, '0', 'again')
  keep(known, 'new', 'new')
  assert.equal(known.size, KEPT)
  assert.equal(known.get('0'), 'again')
  assert.equal(known.has('1'), false)
  assert.deepEqual([...known.keys()].slice(-2), ['0', 'new'])
})

test('keeps threads apart and goes idle', async () => {
  assert.match(words(await read(state(99999, 'other', 'ready'))), /idle/)
})

test('stays within the node limit with every item', async () => {
  configure({ items: 'model effort context branch diff 5h / 5h-reset week week-reset cwd tokens / cache-hit duration version', colors: 'cyan pink' })
  const tree = await read(state())
  assert.ok(nodes(tree) <= 256, String(nodes(tree)))
  assert.equal(tree.children.length, 3)
  assert.match(words(tree), /cache hit 60%/)
  assert.match(words(tree), /session \d+d/)
})

// The last of each: whether its top row is empty at rest.
for (const [light, columns, isLow] of [
  ['kitt', 19, false],
  // The car's other names.
  ['car', 19, false],
  ['scanner2', 19, false],
  ['fire', 10, true],
  ['candle', 7, true],
  ['wave', 11, true],
  ['rocket', 9, false],
  ['penguin', 15, false],
  ['cat', 14, false],
  ['puppy', 16, false],
  ['owl', 14, false],
  ['coffee', 13, true],
  ['fish', 16, false],
  // Gone, but still in settings: the fish tank takes its place.
  ['emoji-fish', 16, false],
  ['train', 19, false],
  ['sebae', 15, false],
  ['bow', 15, false],
  ['hourglass', 11, false],
  ['volcano', 15, false],
  ['ecg', 23, false],
  ['battery', 17, false],
  ['weather', 15, false],
  ['sheep', 16, false],
]) {
  test(`${light} burns beside the items, dies down and fits the limits`, () => {
    const everything = 'model effort context branch diff 5h / 5h-reset week week-reset cwd tokens / cache-hit duration version'
    for (const [items, colors] of [['model / / 5h', 'off'], [everything, 'cyan pink'], ['off', 'off']]) {
      configure({ items, colors, light })
      let now = Date.now()
      const draw = createProvider(() => now)
      let lit = ''
      for (let i = 0; i < 60; i++) {
        const tree = draw(state(1000 + i * 4000, light))
        assert.ok(nodes(tree) <= 256, String(nodes(tree)))
        assert.ok(JSON.stringify(tree).length < 64 * 1024)
        const [flames, body] = tree.children
        const rows = flames.children.map(words)
        assert.equal(rows.length, 3)
        assert.ok(rows.every(row => row.length === columns), rows.join('|'))
        assert.equal(body.children.length, 3)
        assert.match(words(body.children[2]), items === 'off' ? /total/ : /total.*(5h|version|v0)/)
        lit = rows.slice(0, 2).join('')
        now += 1000
      }
      assert.match(lit, /[▀-▟]/)
      for (let i = 0; i < 20; i++) {
        draw(state(1000, light, 'ready'))
        now += 1000
      }
      const [embers] = draw(state(1000, light, 'ready')).children
      assert.equal(words(embers.children[0]).trim() === '', isLow)
      assert.notEqual(words(embers.children[2]).trim(), '')
    }
  })
}

test('the sign moves at work, rests in the middle and fits the limits', () => {
  const everything = 'model effort context branch diff 5h / 5h-reset week week-reset cwd tokens / cache-hit duration version'
  configure({ items: everything, colors: 'amber blue', light: 'sign', sign: ['hello', 'my sign'] })
  let now = Date.now()
  const draw = createProvider(() => now)
  const seen = new Set()
  for (let i = 0; i < 60; i++) {
    const tree = draw(state(1000 + i * 4000, 'sign'))
    assert.ok(nodes(tree) <= 256, String(nodes(tree)))
    const rows = tree.children[0].children.map(words)
    assert.equal(rows.length, 3)
    assert.ok(rows.every(row => row.length === 9), rows.join('|'))
    seen.add(rows.join('|'))
    now += 1000
  }
  assert.ok(seen.size > 4, [...seen].join('\n'))
  for (let i = 0; i < 20; i++) {
    draw(state(1000, 'sign', 'ready'))
    now += 1000
  }
  const [board] = draw(state(1000, 'sign', 'ready')).children
  assert.deepEqual(board.children.map(words), ['  hello  ', ' my sign ', '         '])
  configure({ light: 'sign', sign: 'x'.repeat(31) })
  assert.match(words(draw(state())), /zcar: The sign takes/)
})

test('reports settings it cannot use', async () => {
  configure({ items: 'model turns' })
  assert.match(words(await read(state())), /Not available in Codex: turns/)
  configure({ light: 'torch' })
  assert.match(words(await read(state())), /Unknown light: torch/)
  configure({ items: 'model on' })
  assert.match(words(await read(state())), /Unknown item: on/)
  configure('{')
  assert.match(words(await read(state())), /not valid JSON/)
  configure({ items: 'off', colors: 'off' })
  assert.equal((await read(state())).children.length, 1)
})

test('reads settings that open with a byte order mark', async () => {
  configure('\uFEFF{"items":"model"}')
  assert.doesNotMatch(words(await read(state())), /zcar:/)
})

test('a limit that leaves figures out keeps its items in place', async () => {
  configure({ items: '5h 5h-reset week' })
  const partial = state()
  partial.account.rate_limits[0].primary_limit = { used_percent: 7, window_minutes: 300 }
  partial.account.rate_limits[0].secondary_limit = { window_minutes: 10080 }
  const shown = words(await read(partial))
  assert.match(shown, /5h 7%.*5h reset --.*week --/)
})

test('draws an empty snapshot', async () => {
  assert.match(words(await read({})), /idle/)
})

const settings = () => JSON.parse(readFileSync(join(home, 'zcar.json'), 'utf8'))

test('$zcar changes one setting at a time, and keeps the others', () => {
  try {
    configure({ items: 'model', mine: 1 })
    for (const typed of ['car', 'color teal pink', 'model / / 5h', 'sign hello / world']) {
      assert.ok(runCommand(typed).isOk, typed)
    }
    assert.deepEqual(settings(), {
      items: 'model /  / 5h', mine: 1, light: 'sign', colors: 'teal pink', sign: ['hello', 'world'],
    })
    runCommand('off')
    runCommand('color off')
    assert.equal(settings().items, 'off')
    assert.equal(settings().colors, 'off')
    assert.match(runCommand('').text, /Light: sign[^]*Sign: hello \/ world[^]*Items: off[^]*Colors: off/)
  } finally {
    rmSync(join(home, 'zcar.json'), { force: true })
  }
})

test('$zcar saves nothing it cannot use, nor over a broken file', () => {
  try {
    configure({ light: 'cat' })
    for (const typed of ['dog', 'turns', 'color red', 'notify on', 'effect off', 'model model']) {
      assert.equal(runCommand(typed).isOk, false, typed)
    }
    assert.deepEqual(settings(), { light: 'cat' })
    configure('{ "light": ')
    assert.equal(runCommand('owl').isOk, false)
    assert.equal(readFileSync(join(home, 'zcar.json'), 'utf8'), '{ "light": ')
  } finally {
    rmSync(join(home, 'zcar.json'), { force: true })
  }
})

test("the plugin's skill finds its script", () => {
  const manifest = JSON.parse(readFileSync(join(root, '.codex-plugin/plugin.json'), 'utf8'))
  const skill = join(root, manifest.skills, 'zcar')
  assert.match(readFileSync(join(skill, 'SKILL.md'), 'utf8'), /^---\r?\nname: zcar\r?\n/)
  const said = execFileSync(process.execPath, [join(skill, '../../zcar.mjs'), 'owl'], {
    env: { ...process.env, CODEX_HOME: home },
    encoding: 'utf8',
  })
  assert.match(said, /Saved\.\nLight: owl/)
  rmSync(join(home, 'zcar.json'))
})
