// The settings screen of agy and Codex. Usage: node --test pane/tests/check.mjs
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { PassThrough } from 'node:stream'
import { after, beforeEach, test } from 'node:test'
import { stripVTControlCharacters as strip } from 'node:util'

import '../../codex/resolve.mjs'

const home = mkdtempSync(join(tmpdir(), 'zcar-pane-'))
process.env.ZCAR_AGY_CONFIG = join(home, 'agy.json')
process.env.CODEX_HOME = home
delete process.env.NO_COLOR
const agy = await import('../../agy/config.ts')
const codex = await import('../../codex/command.ts')
const { readConfig, readConfigFile } = await import('../../codex/config.ts')
const { drawPane, readKeys, takeKey } = await import('../pane.ts')
const { macCommand, open, openOnMac, show } = await import('../run.ts')
const { LANGUAGES, MESSAGES } = await import('../../shared/messages.ts')
const { SUGGESTED } = await import('../../shared/layout.ts')

const HOSTS = {
  agy: { name: 'Antigravity CLI', rows: 4, items: agy.ITEMS, suggested: agy.DEFAULTS.lines, read: agy.readConfig, save: agy.applyChange },
  codex: { name: 'Codex', rows: 3, items: codex.ITEMS, suggested: SUGGESTED, read: () => readConfig(readConfigFile()), save: codex.applyChange },
}
const FILES = { agy: join(home, 'agy.json'), codex: join(home, 'zcar.json') }
const say = MESSAGES.en
const screen = { columns: 120, rows: 40, pose: 1, now: Date.now(), isColorless: false }
const press = (host, state, ...keys) => keys.reduce((now, key) => now && takeKey(host, now, key, say), state)

beforeEach(() => Object.values(FILES).forEach(file => rmSync(file, { force: true })))
after(() => rmSync(home, { recursive: true }))

test('reads the keys a terminal sends, several at once', () => {
  assert.deepEqual(readKeys('\x1b[A\x1b[B\x1bOC\x1b[D \t\r\x1b'), ['up', 'down', 'right', 'left', 'space', 'tab', 'enter', 'escape'])
  assert.deepEqual(readKeys('가a\x7f\x03\x1b[3~'), ['가', 'a', 'erase', 'quit', 'other'])
})

for (const [name, host] of Object.entries(HOSTS)) {
  const saved = () => JSON.parse(readFileSync(FILES[name], 'utf8'))

  test(`${name}: the light and the colors step both ways, and are saved at once`, () => {
    const light = host.read().light
    press(host, { focus: 'light' }, 'space')
    assert.notEqual(saved().light, light)
    press(host, { focus: 'light' }, 'left')
    assert.equal(saved().light, light)
    const seen = []
    for (let i = 0; i < 7; i++) {
      press(host, { focus: 'colors' }, 'right')
      seen.push(saved().colors)
    }
    assert.equal(new Set(seen).size, 7)
    assert.ok(seen.includes('off'))
    for (let i = 5; i >= 0; i--) {
      press(host, { focus: 'colors' }, 'left')
      assert.equal(saved().colors, seen[i])
    }
  })

  test(`${name}: an item goes through the lines and is reordered in its own`, () => {
    press(host, { focus: 'clear' }, 'space')
    assert.equal(saved().items, 'off')
    press(host, { focus: 'model' }, 'space')
    press(host, { focus: 'version' }, 'space')
    assert.equal(saved().items, 'model version')
    press(host, { focus: 'version' }, 'left')
    assert.equal(saved().items, 'version model')
    for (const line of [2, 3, 4]) {
      press(host, { focus: 'version' }, 'space')
      assert.equal(host.read().lines[line - 1][0], 'version')
    }
    press(host, { focus: 'version' }, 'space')
    assert.equal(saved().items, 'model')
    press(host, { focus: 'suggested' }, 'enter')
    assert.deepEqual(host.read().lines.slice(0, 2), host.suggested.slice(0, 2))
  })

  test(`${name}: the sign's words are typed in place`, () => {
    host.save({ light: 'sign' })
    let state = press(host, { focus: 'light' }, 'down')
    assert.equal(state.focus, 'sign')
    state = press(host, state, 'space', ...'안녕 q / hix', 'erase', 'left', 'enter')
    assert.deepEqual(state, { focus: 'sign', problem: undefined })
    assert.deepEqual(saved().sign, ['안녕 q', 'hi'])
    state = press(host, state, 'enter', ...'x'.repeat(40), 'enter')
    assert.ok(state.problem)
    assert.deepEqual(saved().sign, ['안녕 q', 'hi'])
    assert.equal(press(host, state, 'escape').typing, undefined)
  })

  test(`${name}: a broken file is told of and left alone`, () => {
    writeFileSync(FILES[name], '{ "light": ')
    const state = press(host, { focus: 'light' }, 'space')
    assert.match(state.problem, /not valid JSON/)
    assert.equal(readFileSync(FILES[name], 'utf8'), '{ "light": ')
    assert.match(strip(drawPane(host, state, say, screen).join('\n')), /not valid JSON/)
  })

  test(`${name}: every language fits, and the chosen stop is always seen`, () => {
    for (const language of Object.keys(LANGUAGES)) {
      for (const rows of [12, 24, 40]) {
        let state = { focus: 'light' }
        for (let i = 0; i < host.items.length + 4; i++) {
          const drawn = drawPane(host, state, MESSAGES[language], { ...screen, columns: 60, rows }).map(strip)
          assert.ok(drawn.length <= rows)
          assert.ok(drawn.some(row => row.startsWith('› ')), `${language} ${rows} ${state.focus}`)
          assert.doesNotMatch(drawn.join('\n'), /Claude Code/)
          state = press(host, state, 'down')
        }
        assert.equal(state.focus, 'light')
      }
    }
  })
}

test('the preview has the rows of its own status line', () => {
  for (const [name, order] of [['agy', '[3] → [4] tok/s'], ['codex', '[3] tok/s → [4]']]) {
    const drawn = drawPane(HOSTS[name], { focus: 'light' }, say, screen).map(strip)
    assert.ok(drawn[2].includes(order), drawn[2])
    assert.equal(drawn.findIndex(row => row.includes('tok/s ') && row.includes('total')), 3 + HOSTS[name].rows)
  }
})

test('runs on a terminal, and gives it back when closed', async () => {
  const input = new PassThrough()
  const output = new PassThrough()
  const raw = []
  input.setRawMode = isRaw => raw.push(isRaw)
  let shown = ''
  output.on('data', data => (shown += data))
  const closed = show(HOSTS.agy, input, output, say)
  input.write('\x1b[C\x1b[B\x1b[C')
  await new Promise(resolve => setTimeout(resolve, 50))
  assert.match(strip(shown), /puppy/)
  input.write('\x1b')
  await closed
  assert.deepEqual(raw, [true, false])
  assert.ok(shown.startsWith('\x1b[?1049h') && shown.endsWith('\x1b[?25h\x1b[?1049l'))
  assert.equal(HOSTS.agy.read().light, 'puppy')
  assert.deepEqual(HOSTS.agy.read().colors, ['cyan', 'pink'])
})

test('without a window it names the command to run by hand', { skip: process.platform === 'darwin' || (process.stdin.isTTY && process.stdout.isTTY) }, async () => {
  const { ComSpec } = process.env
  // Takes the place of cmd, and ends with an error.
  process.env.ComSpec = process.execPath
  try {
    for (const isWaiting of [false, true]) {
      const { text, isOk } = await open({ name: 'x' }, 'C:/a b/zcar.mjs', isWaiting)
      assert.equal(isOk, false)
      assert.match(text, /node "C:\/a b\/zcar\.mjs" ui/)
    }
  } finally {
    if (ComSpec === undefined) delete process.env.ComSpec
    else process.env.ComSpec = ComSpec
  }
})

test('the file for a Mac passes on where the settings are, whatever the path holds', () => {
  const text = macCommand("/Users/a b/it's $HOME/zcar.mjs", { CODEX_HOME: "/x y/it's", NO_COLOR: '1' })
  assert.match(text, /^#!\/bin\/sh\n/)
  assert.ok(text.includes("export CODEX_HOME='/x y/it'\\''s'\n"))
  assert.ok(text.endsWith(" '/Users/a b/it'\\''s $HOME/zcar.mjs' ui\n"))
  assert.doesNotMatch(text, /NO_COLOR|ZCAR_AGY_CONFIG/)
})

test('a Mac opens the file in the terminal in use, and nothing is left if it cannot', () => {
  const { TERM_PROGRAM } = process.env
  try {
    process.env.TERM_PROGRAM = 'iTerm.app'
    const tried = []
    const file = args => args[2]
    assert.equal(openOnMac('/z.mjs', args => { tried.push(args); return false }), false)
    assert.deepEqual(tried.map(args => args[1]), ['iTerm', 'Terminal'])
    assert.equal(existsSync(dirname(file(tried[0]))), false)

    process.env.TERM_PROGRAM = 'Apple_Terminal'
    let opened
    assert.equal(openOnMac('/z.mjs', args => { opened = args; return true }), true)
    assert.deepEqual(opened.slice(0, 2), ['-a', 'Terminal'])
    assert.equal(readFileSync(file(opened), 'utf8'), macCommand('/z.mjs'))
    rmSync(dirname(file(opened)), { recursive: true })
  } finally {
    if (TERM_PROGRAM === undefined) delete process.env.TERM_PROGRAM
    else process.env.TERM_PROGRAM = TERM_PROGRAM
  }
})
