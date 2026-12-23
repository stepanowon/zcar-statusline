import type { On } from 'claude-code'
import { expect, mock, test } from 'claude-code/testing'

import { earlierSession, ENGLISH, PANE, run } from './kit'

/** Stands for GitHub's CLI: the status it gets for a look and for a star. */
const github = (on: On, look: number | undefined, put = 204) => {
  const asked: string[] = []
  const clock = mock.clock(on)
  mock.env(on, ENGLISH)
  earlierSession(on)
  on('ui.open', () => ({ value: { isPlaced: true } }) as never)
  on('ui.focus', () => ({}) as never)
  on('process.run', (_, e) => {
    if (e.argv[0] !== 'gh') throw new Error('not found: git')
    const method = e.argv[e.argv.indexOf('-X') + 1]!
    asked.push(method)
    if (look === undefined) throw new Error('not found: gh')
    const status = method === 'PUT' ? put : look

    return {
      value: {
        exitCode: status === 204 ? 0 : 1,
        stdout: `HTTP/2.0 ${status} Any\r\n`,
        stderr: '',
      },
    } as never
  })

  return { asked, clock }
}

test('the star is added by its button alone, then thanked for', async ($, on) => {
  const { asked, clock } = github(on, 404)
  await $.command.run(run(''))
  await clock.settle()

  const pane = await $.ui.mount(PANE)
  for (const key of ['suggested', 'light', 'clear']) await pane.press({ key })
  expect(asked.join()).toBe('GET')

  await pane.press({ key: 'star' })
  await clock.settle()
  expect(asked.join()).toBe('GET,PUT')
  expect(await pane.find({ type: 'Text', text: /Starred, thank you!/ })).toBeDefined()
  expect(await pane.find({ type: 'Button', key: 'star' })).toBeUndefined()
  await pane.unmount()
})

for (const [name, look, put, text, presses] of [
  ['one who has starred is thanked', 204, 204, /Starred, thank you!/, false],
  ['without the CLI there is the link', undefined, 204, /Like it\?/, false],
  ['without a login there is the link', 401, 204, /Like it\?/, false],
  ['a refused star leaves the link', 404, 403, /That did not work/, true],
] as const) {
  test(name, async ($, on) => {
    const { clock } = github(on, look, put)
    await $.command.run(run(''))
    await clock.settle()

    const pane = await $.ui.mount(PANE)
    if (presses) {
      await pane.press({ key: 'star' })
      await clock.settle()
    }
    expect(await pane.find({ type: 'Text', text })).toBeDefined()
    expect(await pane.find({ type: 'Button', key: 'star' })).toBeUndefined()
    expect((await pane.find({ type: 'Link' })) !== undefined).toBe(look !== 204)
    await pane.unmount()
  })
}
