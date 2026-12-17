import { expect, test } from 'claude-code/testing'

import { modelLimits } from '../limits'

test('a model without a weekly limit is not shown as 0%', () => {
  const limits = modelLimits(
    JSON.stringify({
      seven_day_opus: null,
      seven_day_sonnet: { utilization: 7, resets_at: 'x' },
      limits: [
        { kind: 'weekly_all', percent: 6, scope: null },
        {
          kind: 'weekly_scoped',
          percent: 0,
          scope: { model: { display_name: 'Fable' } },
        },
      ],
    }),
  )
  expect(limits.map(one => `${one.kind} ${one.percentUsed}`).join()).toBe(
    'seven_day_sonnet 7,seven_day_fable 0',
  )
})
