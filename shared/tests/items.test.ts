import { expect, test } from 'claude-code/testing'

import {
  COLORS,
  type ColorPair,
  nextPair,
  paint,
  parseColors,
} from '../colors'
import {
  GIT_OPTIONS,
  blankFilters,
  parseShortstat,
  readBranch,
  readDiff,
} from '../git'
import {
  type Facts,
  ITEM_IDS,
  type ItemId,
  drawItem,
  formatDuration,
  modelName,
  plain,
  shortPath,
} from '../items'
import { EMPTY, LIGHTS, cycle, parseLines, readLayout, readLight, reorder } from '../layout'

const NONE: Facts = { now: 1, limits: [], tokens: {} }

test('an item keeps its place before its value is known', () => {
  expect(ITEM_IDS.map(id => plain(drawItem(id, NONE))).join(' | ')).toBe(
    'model -- | effort -- | ctx 0/-- 0% | git -- | +0 -0 | 5h -- | ' +
      '5h reset -- | 5h pace -- | week -- | week reset -- | week pace -- | ' +
      'week opus -- | ' +
      'week sonnet -- | week fable -- | cwd -- | in 0 out 0 cached 0 | ' +
      'cache hit 0% | session 0m | prompts 0 | version --',
  )
  const fresh = { ...NONE, context: { window: 200_000 } }
  expect(plain(drawItem('context', fresh))).toBe('ctx 0/200k 0%')
})

test('context shows tokens and percent, and warns as it fills', () => {
  const at = (percent: number) =>
    drawItem('context', {
      ...NONE,
      context: { tokens: 46_000, window: 200_000, percent },
    })
  expect(plain(at(23))).toBe('ctx 46.0k/200k 23%')
  const uneven = { tokens: 5000, window: 1_047_576, percent: 1 }
  expect(plain(drawItem('context', { ...NONE, context: uneven }))).toBe(
    'ctx 5.0k/1.05M 1%',
  )
  expect([23, 60, 85].map(used => String(at(used)[1]?.tone)).join()).toBe(
    'undefined,warning,error',
  )
})

test('names, durations, paths and diffs are short', () => {
  expect(modelName('claude-opus-5-5')).toBe('Opus 5.5')
  expect(modelName('claude-haiku-4-5-20251001')).toBe('Haiku 4.5')
  expect(modelName('Opus 5.5')).toBe('Opus 5.5')
  expect([300, 5280, 273_600].map(s => formatDuration(s * 1000)).join()).toBe(
    '5m,1h 28m,3d 4h',
  )
  expect(shortPath('C:\\Users\\me\\app', 'C:\\Users\\me')).toBe('~\\app')
  expect(shortPath(`/${'deep/'.repeat(9)}my/app`, undefined)).toBe('…/my/app')
  expect(shortPath('/home/meg', '/home/me')).toBe('/home/meg')
  // Too few folders to leave any out.
  const long = 'x'.repeat(45)
  expect(shortPath(`/home/me/${long}`, '/home/me')).toBe(`~/${long}`)
  expect(shortPath(`/${long}`, '/home/me')).toBe(`/${long}`)
  expect(shortPath(`/a/${long}`, '/home/me')).toBe(`/a/${long}`)
  expect(parseShortstat('').added).toBe(0)
  expect(parseShortstat(' 1 file changed, 1 insertion(+)').added).toBe(1)
})

test('every git command turns off the repository\'s fsmonitor', async () => {
  const asked: string[][] = []
  const run = async (args: string[]) => {
    asked.push(args)
    return args.includes('config') ? '' : undefined
  }
  await readBranch(run)
  await readDiff(run)
  // The branch, the detached head, the config and the diff.
  expect(asked.length).toBe(4)
  for (const args of asked) {
    expect(args.slice(0, GIT_OPTIONS.length)).toEqual([...GIT_OPTIONS])
  }
})

test("the diff blanks the repository's filters, not the person's own", async () => {
  const listed = [
    'system\tfilter.lfs.clean',
    'global\tfilter.mine.process',
    'local\tfilter.probe.clean',
    'local\tfilter.pro.be.process',
    'worktree\tfilter.Odd.CLEAN',
    'local\tfilter.probe.smudge',
    'local\tcore.fsmonitor',
  ].join('\n')
  expect(blankFilters(listed)).toEqual([
    '-c',
    'filter.probe.clean=',
    '-c',
    'filter.probe.required=false',
    '-c',
    'filter.pro.be.process=',
    '-c',
    'filter.pro.be.required=false',
    '-c',
    'filter.Odd.CLEAN=',
    '-c',
    'filter.Odd.required=false',
  ])
  expect(blankFilters('')).toEqual([])
  // Such a key would be read as another setting, so nothing is run.
  expect(blankFilters('local\tfilter.a=b.clean')).toBe(undefined)

  const asked: string[][] = []
  const diff = await readDiff(async args => {
    asked.push(args)
    return args.includes('config') ? listed : ' 1 file changed, 2 insertions(+)'
  })
  expect(diff).toEqual({ added: 2, removed: 0 })
  expect(asked[1]).toContain('filter.probe.clean=')
  expect(asked[1]!.indexOf('filter.probe.clean=')).toBeLessThan(asked[1]!.indexOf('diff'))

  // Without the config read, the diff is not asked for at all.
  const unread: string[][] = []
  expect(await readDiff(async args => (unread.push(args), undefined))).toBe(undefined)
  expect(unread.length).toBe(1)
})

test('an item moves within its line and stops at its ends', () => {
  const lines = parseLines('model effort branch / context') as ItemId[][]
  const moved = reorder(lines, 'model', 1)
  expect(moved).toEqual([['effort', 'model', 'branch'], ['context'], [], []])
  expect(reorder(moved, 'model', -1)).toEqual(lines)

  // At an end, alone on its line or off, it stays where it is.
  expect(reorder(lines, 'model', -1)).toBe(lines)
  expect(reorder(lines, 'branch', 1)).toBe(lines)
  expect(reorder(lines, 'context', 1)).toBe(lines)
  expect(reorder(lines, 'cwd', 1)).toBe(lines)
})

test('an item cycles through the lines and off', () => {
  let lines = EMPTY.lines
  const seen: number[] = []
  for (let i = 0; i < 5; i++) {
    lines = cycle(lines, 'model')
    seen.push(lines.findIndex(line => line.includes('model')))
  }
  expect(seen.join()).toBe('0,1,2,3,-1')
})

test('lines are read from words and from what was stored', () => {
  expect(JSON.stringify(parseLines('model, effort / 5h'))).toBe(
    '[["model","effort"],["5h"],[],[]]',
  )
  // Once an item, the state may still be in what was typed or saved.
  expect(parseLines('state model / state')).toEqual([['model'], [], [], []])
  expect(readLayout({ lines: [['state', 'model']] }).lines[0]).toEqual(['model'])
  expect('error' in parseLines('model model')).toBe(true)
  expect('error' in parseLines('model/effort/5h/week/cwd')).toBe(true)
  expect(JSON.stringify(readLayout({ lines: [['gone', 'model'], 7] }))).toBe(
    '{"lines":[["model"],[],[],[]],"isOwnHidden":false,"light":"scanner"}',
  )
  expect(readLayout(undefined).lines.length).toBe(4)
})

test('two colors are chosen, kept and taken in turn', () => {
  expect(JSON.stringify(parseColors('teal pink'))).toBe(
    '{"colors":["teal","pink"]}',
  )
  expect('error' in parseColors('off')).toBe(false)
  for (const bad of ['', 'teal', 'teal teal', 'teal nope', 'teal toString']) {
    expect('error' in parseColors(bad)).toBe(true)
  }
  expect(readLayout({ colors: ['teal', 'gone'] }).colors).toBeUndefined()
  expect(readLayout({ colors: ['teal', 'pink'] }).colors?.join()).toBe(
    'teal,pink',
  )

  let pair: ColorPair | undefined
  const seen = new Set<string>()
  while ((pair = nextPair(pair))) {
    expect(seen.has(pair.join())).toBe(false)
    seen.add(pair.join())
  }
  expect(seen.size).toBe(6)
  expect(nextPair(['pink', 'teal'])?.join()).toBe('amber,blue')

  expect(paint(['teal', 'pink'], 0, 0)).toBe(COLORS.teal)
  expect(paint(['teal', 'pink'], 0, 1)).toBe(COLORS.pink)
  expect(paint(['teal', 'pink'], 1, 1)).toBe(COLORS.teal)
  expect(paint(undefined, 0, 0)).toBeUndefined()
})

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map(at => {
    const part = parseInt(hex.slice(at, at + 2), 16) / 255

    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4
  })

  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}

const contrast = (one: string, other: string) => {
  const [a, b] = [luminance(one), luminance(other)]

  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

test('text and warnings read on every background', () => {
  for (const { back, text, tones } of Object.values(COLORS)) {
    // What WCAG asks of small text.
    expect(contrast(text, back) >= 7).toBe(true)
    for (const tone of Object.values(tones)) {
      expect(contrast(tone, back) >= 4.5).toBe(true)
    }
  }
})

test('the backgrounds of every offered pair stand apart', () => {
  let pair: ColorPair | undefined
  while ((pair = nextPair(pair))) {
    const [one, other] = pair
    expect(contrast(COLORS[one].back, COLORS[other].back) >= 4.5).toBe(true)
  }
})

test('the fish tank takes the place of the emoji fish, which settings may still name', () => {
  expect(LIGHTS.some(light => String(light) === 'emoji-fish')).toBe(false)
  expect(readLayout({ light: 'emoji-fish' }).light).toBe('fish')
  for (const none of ['constructor', 'tostring', '__proto__']) expect(readLight(none)).toBeUndefined()
})

test('the car answers to its other names, and names to capitals', () => {
  expect(readLight('kitt')).toBe('kitt')
  expect(readLight('KITT')).toBe('kitt')
  expect(readLight('car')).toBe('kitt')
  expect(readLight('scanner2')).toBe('kitt')
  expect(readLayout({ light: 'scanner2' }).light).toBe('kitt')
  expect(readLayout({}).light).toBe('scanner')
  for (const none of ['', 'gone', undefined, 3]) expect(readLight(none)).toBeUndefined()
})
