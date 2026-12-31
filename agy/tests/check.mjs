// Runs the command as agy does. Usage: node --test agy/tests/check.mjs
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, beforeEach, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { stripVTControlCharacters as strip } from 'node:util'

import '../../codex/resolve.mjs'

const { DEFAULTS, readConfig, runCommand } = await import('../config.ts')
const { draw } = await import('../draw.ts')
const { LIGHTS } = await import('../../shared/layout.ts')
const root = fileURLToPath(new URL('../..', import.meta.url))
const cache = mkdtempSync(join(tmpdir(), 'zcar-agy-'))
process.env.ZCAR_AGY_CACHE = cache
// Never the person's own settings or skills.
process.env.ZCAR_AGY_CONFIG = join(cache, 'config', 'zcar.json')
process.env.ZCAR_AGY_SKILLS = join(cache, 'skills')
process.env.ZCAR_AGY_SETTINGS = join(cache, 'settings.json')
delete process.env.NO_COLOR

beforeEach(() => readdirSync(cache).forEach(name => rmSync(join(cache, name), { recursive: true })))
after(() => rmSync(cache, { recursive: true }))

const NOW = Date.parse('2026-07-01T00:00:00Z')
// agy's documented example, in short.
const payload = (more = {}, output = 1000) => ({
  cwd: root,
  conversation_id: '12345678-abcd',
  model: { id: 'gemini-4-neon-medium', display_name: 'Gemini Neon (Medium)', effort: 'medium' },
  context_window: {
    total_input_tokens: 88244,
    total_output_tokens: output,
    context_window_size: 1048576,
    used_percentage: (88244 / 512000) * 100,
    current_usage: { input_tokens: 63382, output_tokens: 346, cache_read_input_tokens: 20857 },
  },
  quota: { 'gemini-weekly': { remaining_fraction: 0.9378, reset_time: '2026-07-06T07:50:32Z' } },
  agent_state: 'working',
  email: 'developer@example.com',
  terminal_width: 160,
  cost: { total_usd: 0.4213 },
  ...more,
})
const plain = async (...args) => (await draw(...args)).map(strip)

test('the command prints the cat and four rows', () => {
  const run = spawnSync(process.execPath, [join(root, 'agy/statusline.mjs')], {
    input: JSON.stringify(payload()),
    encoding: 'utf8',
  })
  assert.equal(run.stderr, '')
  assert.equal(run.status, 0)
  const rows = strip(run.stdout).trimEnd().split('\n')
  assert.equal(rows.length, 4)
  assert.match(rows[0], /[▀▄█].*Gemini Neon \(Medium\).*effort medium.*git /)
  assert.match(rows[1], /ctx 88\.2k\/512k 17%.*week 6%/)
  assert.match(rows[3], /working.*total 89\.2k tok.*~\$0\.42/)
})

test('speed comes from the output between runs, and is 0 at rest', async () => {
  await draw(payload(), NOW)
  assert.match((await plain(payload({}, 1500), NOW + 1000)).at(-1), / 100 tok\/s/)
  assert.match((await plain(payload({ agent_state: 'idle' }, 1500), NOW + 1300)).at(-1), /idle.* 0 tok\/s/)
})

for (const name of ['cat', 'owl']) {
  const config = { ...DEFAULTS, light: name }
  test(`the ${name} takes a new pose at each run, and sleeps at rest`, async () => {
    const frames = []
    for (let i = 0; i < 5; i++) frames.push((await draw(payload(), NOW + i, config)).join('\n'))
    for (let i = 1; i < 5; i++) assert.notEqual(frames[i], frames[i - 1])
    assert.ok(frames.every(frame => !frame.includes('ZZZ')))
    const rest = await draw(payload({ agent_state: 'idle' }), NOW + 2000, config)
    assert.match(strip(rest[0]), /ZZZ/)
    assert.deepEqual(await draw(payload({ agent_state: 'idle' }), NOW + 3000, config), rest)
  })

  test(`no pose of the ${name} has its eyes shut`, async () => {
    process.env.NO_COLOR = '1'
    const frames = []
    for (let i = 0; i < 4; i++) frames.push((await plain(payload({ terminal_width: 60 }), NOW + i, config)).join(''))
    delete process.env.NO_COLOR
    assert.ok(frames.every(frame => /o\.o|O,O/.test(frame)))
  })
}

test('every figure moves at each run, stands still at rest, and fits', async () => {
  for (const light of LIGHTS) {
    const config = { ...DEFAULTS, light }
    const at = (i, more) => draw(payload(more), NOW + i, config)
    let last = (await at(0)).join('\n')
    for (let i = 1; i < 12; i++) {
      const next = (await at(i)).join('\n')
      // The sign's words stand still, not to stop half out of sight.
      if (light !== 'sign') assert.notEqual(next, last, `${light} ${i}`)
      last = next
    }
    const idle = { agent_state: 'idle' }
    assert.deepEqual(await at(20, idle), await at(30, idle), light)
    for (const terminal_width of [45, 60, 75]) {
      const rows = (await at(40, { terminal_width })).map(strip)
      // Without a figure, or beside the scanner, the empty third line has no row.
      assert.ok(rows.length === 3 || rows.length === 4)
      assert.ok(rows.every(row => row.length <= terminal_width), `${light} ${terminal_width}`)
    }
  }
})

test('the scanner takes the last row alone, and the sign shows its words', async () => {
  const scanner = await plain(payload(), NOW, { ...DEFAULTS, light: 'scanner' })
  assert.match(scanner[0], /^ Gemini/)
  assert.match(scanner[2], /^\[[·░▒▓█]{24}\]  working/)
  const rest = await plain(payload({ agent_state: 'idle' }), NOW, { ...DEFAULTS, light: 'scanner' })
  assert.match(rest[2], /^\[·{24}\]/)
  assert.ok(runCommand('sign 안녕하세요 / hello').isOk)
  runCommand('model / context / cwd / version')
  const sign = await plain(payload(), NOW, readConfig())
  assert.match(sign[1], /^ 안녕하세요 .*ctx/)
  assert.match(sign[2], /^ {3}hello /)
  assert.match(sign[3], /total/)
  assert.equal(runCommand(`sign ${'x'.repeat(31)}`).isOk, false)
})

test('it is awake while a prompt waits', async () => {
  const rows = await plain(payload({ agent_state: 'idle', tool_confirmation_pending: true }), NOW)
  assert.doesNotMatch(rows[0], /ZZZ/)
})

test('/zcar changes one setting at a time, and keeps the others', () => {
  assert.deepEqual(readConfig(), DEFAULTS)
  for (const typed of ['car', 'owl', 'color teal pink', 'model / / week / version']) assert.ok(runCommand(typed).isOk, typed)
  assert.deepEqual(readConfig(), { light: 'owl', colors: ['teal', 'pink'], lines: [['model'], [], ['week'], ['version']] })
  runCommand('off')
  runCommand('color off')
  assert.deepEqual(readConfig(), { light: 'owl', colors: undefined, lines: [] })
  runCommand('default')
  assert.deepEqual(readConfig().lines.slice(0, 2), DEFAULTS.lines)
  assert.equal(readConfig().light, 'cat')
})

test('/zcar saves nothing it cannot use', () => {
  for (const typed of ['dog', '5h', 'turns', 'color red', 'color', 'model model']) {
    assert.equal(runCommand(typed).isOk, false, typed)
  }
  assert.deepEqual(readConfig(), DEFAULTS)
  assert.match(runCommand('').text, /Figure: cat[^]*Items: model effort[^]*Colors: amber blue/)
})

test('the chosen items and figure are drawn by the command', async () => {
  const zcar = (...args) => spawnSync(process.execPath, [join(root, 'agy/zcar.mjs'), ...args], { encoding: 'utf8' })
  assert.equal(zcar('version / effort / cwd / model').status, 0)
  assert.equal(zcar('owl').status, 0)
  assert.equal(zcar('nope').status, 1)
  const rows = await plain(payload({ version: '1.6.4' }), NOW, readConfig())
  assert.match(rows[0], /v1\.6\.4/)
  assert.match(rows[1], /effort medium/)
  assert.match(rows[3], /~\$0\.42.*Gemini Neon/)
  assert.doesNotMatch(rows.join(''), /ctx |git /)
})

test('install writes a skill that names this script', () => {
  const run = spawnSync(process.execPath, [join(root, 'agy/zcar.mjs'), 'install'], { encoding: 'utf8' })
  assert.equal(run.status, 0)
  const skill = readFileSync(join(cache, 'skills/zcar/SKILL.md'), 'utf8')
  assert.match(skill, /^---\nname: zcar\ndescription: /)
  assert.ok(skill.includes(`node "${join(root, 'agy/zcar.mjs').replaceAll('\\', '/')}"`))
})

const settings = process.env.ZCAR_AGY_SETTINGS
const zcar = (...args) =>
  spawnSync(process.execPath, [join(root, 'agy', 'zcar.mjs'), ...args], { encoding: 'utf8' })
const saved = () => JSON.parse(readFileSync(settings, 'utf8'))

test('on puts the command in the settings, and remove takes it out', () => {
  rmSync(settings, { force: true })
  assert.equal(zcar('on').status, 0)
  const { type, command } = saved().statusLine
  assert.equal(type, 'command')
  assert.equal(readFileSync(/"(.+)"/.exec(command)[1], 'utf8').includes('stdin'), true)

  // Another copy of this status line gives way; every other setting stays.
  const kept = { trustedWorkspaces: ['C:\\a'], theme: 'dark' }
  writeFileSync(
    settings,
    `\uFEFF${JSON.stringify({ ...kept, statusLine: { type: 'command', command: 'node "D:\\old\\agy\\statusline.mjs"' } })}`,
  )
  assert.equal(zcar('on').status, 0)
  assert.deepEqual(saved(), { ...kept, statusLine: { type, command } })
  assert.match(zcar('on').stdout, /already on/)
  assert.equal(zcar('remove').status, 0)
  assert.deepEqual(saved(), kept)
})

test("another status line, or settings that cannot be read, are not written over", () => {
  const other = JSON.stringify({ statusLine: { type: 'command', command: '~/mine.sh' } })
  writeFileSync(settings, other)
  const refused = zcar('on')
  assert.equal(refused.status, 1)
  assert.match(refused.stdout, /~\/mine\.sh/)
  assert.equal(zcar('remove').status, 0)
  assert.equal(readFileSync(settings, 'utf8'), other)
  assert.equal(zcar('on', 'replace').status, 0)
  assert.match(saved().statusLine.command, /agy\/statusline\.mjs/)

  for (const broken of ['{ // mine\n}', '[]']) {
    writeFileSync(settings, broken)
    assert.equal(zcar('on', 'replace').status, 1)
    assert.equal(zcar('remove').status, 1)
    assert.equal(readFileSync(settings, 'utf8'), broken)
  }
})

test('the plugin has the skill, and its skill finds the script', () => {
  const manifest = JSON.parse(readFileSync(join(root, '.antigravity-plugin', 'plugin.json'), 'utf8'))
  const folder = join(root, manifest.skills, 'zcar')
  const skill = readFileSync(join(folder, 'SKILL.md'), 'utf8')
  assert.match(skill, /^---\r?\nname: zcar\r?\n/)
  assert.ok(skill.includes('../../../agy/zcar.mjs'))
  // agy closes a window whose command has ended.
  assert.ok(skill.includes('`ui wait`'))
  assert.ok(readFileSync(join(folder, '../../../agy/zcar.mjs')))
  // Claude Code takes every folder right below skills/ for a skill of its own.
  assert.ok(readdirSync(join(root, 'skills')).every(name => !existsSync(join(root, 'skills', name, 'SKILL.md'))))
})

test('tells a tool and a waiting prompt', async () => {
  assert.match((await plain(payload({ agent_state: 'tool_use' }), NOW)).at(-1), /tool /)
  assert.match((await plain(payload({ tool_confirmation_pending: true }), NOW)).at(-1), /waiting/)
})

test('draws before a model or conversation is there', async () => {
  const bare = { conversation_id: '', model: null, context_window: { context_window_size: 0, current_usage: null } }
  assert.equal((await plain(bare, NOW)).length, 4)
  assert.equal((await plain({}, NOW)).length, 4)
})

test('the context is shown against the limit its share is of', async () => {
  // As agy 1.6.4 sent it after one short answer.
  const context_window = {
    total_input_tokens: 18522,
    total_output_tokens: 37,
    context_window_size: 1048576,
    used_percentage: 3.6175781249999996,
    current_usage: { input_tokens: 13423, output_tokens: 37 },
  }
  assert.match((await plain(payload({ context_window }), NOW)).join('\n'), /ctx 18\.5k\/512k\s+4%/i)
  const unused = { ...context_window, total_input_tokens: 0, used_percentage: 0 }
  assert.match((await plain(payload({ context_window: unused }), NOW)).join('\n'), /ctx 0\/1\.05M\s+0%/)
})

test('no row is wider than the terminal, and a narrow one has no figure', async () => {
  for (const terminal_width of [20, 50, 70, 100]) {
    const rows = await plain(payload({ terminal_width }), NOW)
    assert.ok(rows.every(row => row.length <= terminal_width), String(terminal_width))
  }
  assert.doesNotMatch((await plain(payload({ terminal_width: 50 }), NOW)).join(''), /[▀▄█]/)
})

test('without color no color is written', async () => {
  process.env.NO_COLOR = '1'
  const rows = await draw(payload(), NOW)
  delete process.env.NO_COLOR
  assert.doesNotMatch(rows.join(''), /\x1b\[(?!0m)/)
  assert.match(rows.join(''), /o\.o/)
})

test('a folder cannot send the terminal commands, and no email is kept', async () => {
  const rows = await draw(payload({ cwd: '/x\x1b]0;hi\x07' }), NOW)
  assert.doesNotMatch(rows.join(''), /\x1b\]|\x07/)
  const kept = readdirSync(cache).filter(name => name.endsWith('.json')).map(name => readFileSync(join(cache, name), 'utf8')).join('')
  assert.doesNotMatch(kept, /example\.com/)
})

test('the compiled modules are kept, and the line is drawn where they cannot be', () => {
  const show = () => {
    const { status, stdout, stderr } = spawnSync(process.execPath, [join(root, 'agy/statusline.mjs')], {
      input: JSON.stringify(payload()),
      encoding: 'utf8',
    })
    assert.equal(status, 0, stderr)
    assert.equal(stderr, '')
    assert.match(strip(stdout), /Gemini/)
  }
  const compiled = join(cache, 'compiled')
  show()
  assert.ok(readdirSync(compiled).length > 0)
  show()

  // A file stands where the folder would go.
  rmSync(compiled, { recursive: true })
  writeFileSync(compiled, '')
  show()
})
