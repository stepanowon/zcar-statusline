import { expect, test } from 'claude-code/testing'

import { ITEM_IDS } from '../items'
import { type Language, MESSAGES, columnsOf, readLanguage } from '../messages'

test('a language is read from a tag of any spelling', () => {
  expect(readLanguage('ko')).toBe('ko')
  expect(readLanguage('ja_JP.UTF-8')).toBe('ja')
  expect(readLanguage('pt-BR')).toBe('pt')
  expect(readLanguage('ZH-Hans-CN')).toBe('zh')
  for (const tag of ['C.UTF-8', 'POSIX', 'it_IT', 'korean', '', undefined, 3]) {
    expect(readLanguage(tag)).toBeUndefined()
  }
})

test('East Asian letters count as two columns', () => {
  expect(columnsOf('Git')).toBe(3)
  expect(columnsOf('Git 브랜치')).toBe(10)
  expect(columnsOf('モデル')).toBe(6)
  expect(columnsOf('Tiếng Việt')).toBe(10)
})

for (const language of Object.keys(MESSAGES) as Language[]) {
  test(`the pane's rows stay short in ${language}`, () => {
    const say = MESSAGES[language]
    const names = ITEM_IDS.map(id => say.names[id])
    expect(names.every(name => name !== '' && columnsOf(name) <= 26)).toBe(true)
    expect(new Set(names).size).toBe(names.length)
    expect(columnsOf(say.keys) <= 60).toBe(true)
  })
}
