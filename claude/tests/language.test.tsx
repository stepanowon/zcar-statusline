import { expect, mock, test } from 'claude-code/testing'

import { drawOwn, PANE, PROPS, richSession, run, SITE } from './kit'

for (const [name, env, text] of [
  ['the locale variables', { LANG: 'ko_KR.UTF-8' }, /^모델/],
  ['LC_ALL before LANG', { LC_ALL: 'de_DE', LANG: 'ko_KR' }, /^Modell/],
  ['English for a language not here', { LANG: 'it_IT.UTF-8' }, /^Model /],
  ['English for the C locale', { LANG: 'C.UTF-8' }, /^Model /],
] as const) {
  test(`the pane follows ${name}`, async ($, on) => {
    richSession(on, {}, env)
    mock.store(on)
    await $.command.run(run(''))

    const pane = await $.ui.mount(PANE)
    const model = await pane.find({ type: 'Button', key: 'model' })
    expect(model?.text.slice(4)).toMatch(text)
    await pane.unmount()
  })
}

test('a chosen language is kept, renames the command and leaves the labels', async ($, on) => {
  richSession(on)
  mock.store(on)
  drawOwn(on)
  const described: string[] = []
  on('command.register', (_, e) => {
    described.push(e.description)

    return { value: { command: 'zcar' } }
  })

  const { text } = await $.command.run(run('lang ko'))
  expect(text).toBe('언어: 한국어')
  expect(described.at(-1)).toBe('상태 줄에 표시할 항목을 고릅니다')
  expect((await $.command.run(run('nope'))).text).toMatch(/^알 수 없는 항목: nope/)
  expect((await $.command.run(run('color teal'))).text).toMatch(/^서로 다른/)

  // The words the command takes and the status line's labels stay as they are.
  await $.command.run(run('effort / 5h-reset'))
  const ui = await $.ui.mount({ ...SITE, props: PROPS })
  expect(await ui.find({ type: 'Text', text: /5h reset 1h 28m/ })).toBeDefined()
  await ui.unmount()

  // One not known changes nothing; `auto` goes back to the system's.
  expect((await $.command.run(run('lang xx'))).text).toMatch(/^지원하지 않는 언어: xx/)
  expect((await $.command.run(run('lang'))).text).toMatch(/^언어: 한국어\n/)
  expect((await $.command.run(run('lang auto'))).text).toBe('Language: English (auto)')
})

test('a language that cannot be saved is not kept, and the command says so', async ($, on) => {
  richSession(on)
  on('store.get', () => ({ value: undefined }) as never)
  on('store.set', () => {
    throw new Error('disk full')
  })
  expect((await $.command.run(run('lang ko'))).text).toMatch(/^Your change could not be saved/)
  expect((await $.command.run(run('lang'))).text).toMatch(/^Language: English \(auto\)/)
})

test('the language kept in the store comes before the system one', async ($, on) => {
  richSession(on, {}, { LANG: 'ko_KR.UTF-8' })
  mock.store(on, { language: 'ja' })
  expect((await $.command.run(run('lang'))).text).toMatch(/^言語: 日本語\n/)
  // Read from the store anew, as another session would.
  await $.command.run(run('lang de'))
  expect((await $.command.run(run('off'))).text).toBe('Statuszeile aktualisiert.')
  await $.command.run(run('lang auto'))
  expect((await $.command.run(run('off'))).text).toBe('상태 줄을 바꿨습니다.')
})

for (const [name, env, platform, answer, language, asks] of [
  ['the first language it knows', {}, 'macos', '(\n    "it-IT",\n    "ko-KR",\n    en\n)\n', '한국어', true],
  ['an unquoted language', {}, 'macos', '(\n    ja\n)\n', '日本語', true],
  ['LANG before the settings', { LANG: 'de_DE.UTF-8' }, 'macos', '(\n    "ko-KR"\n)\n', 'Deutsch', false],
  ['the runtime when the settings cannot be read', {}, 'macos', undefined, undefined, true],
  ['no such settings elsewhere', {}, 'windows', undefined, undefined, false],
] as const) {
  test(`macOS: ${name}`, async ($, on) => {
    mock.clock(on)
    mock.env(on, env)
    mock.store(on)
    on('session.info', () => ({ value: { platform } }) as never)
    let asked = false
    on('process.run', (_, e) => {
      if (e.argv[0] !== '/usr/bin/defaults') throw new Error('not found')
      asked = true
      if (answer === undefined) throw new Error('no defaults')

      return { value: { exitCode: 0, stdout: answer, stderr: '' } } as never
    })

    const { text } = await $.command.run(run('lang'))
    expect(asked).toBe(asks)
    // Without an answer it is this machine's own language, whichever that is.
    expect(text).toContain(language === undefined ? '(auto)' : `${language} (auto)`)
  })
}

test("the pane's button steps through the languages and back to the system's", async ($, on) => {
  richSession(on)
  mock.store(on)
  const described: string[] = []
  on('command.register', (_, e) => {
    described.push(e.description)

    return { value: { command: 'zcar' } }
  })
  await $.command.run(run(''))

  const pane = await $.ui.mount(PANE)
  const label = async () =>
    (await pane.find({ type: 'Button', key: 'language' }))?.text
  const seen = [await label()]
  for (let i = 0; i < 10; i++) {
    await pane.press({ key: 'language' })
    seen.push(await label())
    if (i === 1) {
      // The rest of the pane and the command's description change with it.
      expect((await pane.find({ type: 'Button', key: 'clear' }))?.text).toBe('추가 항목 모두 끄기')
      expect(described.at(-1)).toBe('상태 줄에 표시할 항목을 고릅니다')
    }
  }
  await pane.unmount()
  expect(seen).toEqual([
    'Language: English (auto)',
    'Language: English',
    '언어: 한국어',
    '言語: 日本語',
    '语言: 简体中文',
    'Idioma: Español',
    'Idioma: Português',
    'Langue : Français',
    'Sprache: Deutsch',
    'Ngôn ngữ: Tiếng Việt',
    'Language: English (auto)',
  ])
})
