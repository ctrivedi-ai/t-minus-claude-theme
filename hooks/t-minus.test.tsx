import { expect, test } from 'claude-code/testing'

import { LANDED, MAX_Q, STAGE_SEP, elapsed, stageAfterTool, tokensLeft } from './flight'
import { sceneSvg } from './scene'

const BAND = {
  plugin: 't-minus',
  component: 'AbovePrompt',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 10, bodyColumns: 100, scroll: { offset: 0, bodyRows: 10 }, view: {} },
} as const

test('the countdown formats', async () => {
  expect(elapsed(0)).toBe('T+00:00')
  expect(elapsed(125)).toBe('T+02:05')
  expect(tokensLeft({ tokens: 58_000, window: 200_000 })).toBe('T-142k tokens')
  expect(tokensLeft({ window: 200_000 })).toBe('T-200k tokens')
  expect(tokensLeft({ tokens: 195_500, window: 200_000 })).toBe('T-4,500 tokens')
  expect(tokensLeft({ tokens: 250_000, window: 200_000 })).toBe('T-0 tokens')
})

test('a flight only moves forward', async () => {
  expect(stageAfterTool('Bash', 1)).toBe(MAX_Q)
  expect(stageAfterTool('Agent', MAX_Q)).toBe(STAGE_SEP)
  expect(stageAfterTool('Read', STAGE_SEP)).toBe(STAGE_SEP)
})

test('both scenes stay inside the engine limits', async () => {
  for (const id of ['pad', 'flight'] as const) {
    const svg = sceneSvg(id)
    expect(svg.length < 131_072).toBe(true)
    expect(/<image|href|CDATA|<!--/.test(svg)).toBe(false)
  }
})

test('a turn lifts off, then lands, on every surface', async ($, on) => {
  on('command.register', () => ({ value: { command: 't-minus' } }))
  on('theme.set', () => ({ value: { isDrawn: true, requestId: 'r1' } }))
  on('session.usage', () => ({ value: { startedAt: 0, context: { tokens: 1000, window: 200_000 }, rateLimits: [] } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', () => ({ text: 'done' }))
  on('tool.call', () => ({ result: {} }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.turn.start({ text: 'go', turnId: 't1' })

  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface })
    expect((await ui.find({ type: 'Text', text: /LIFTOFF/ }))?.text).toBe('◉ LIFTOFF  ')
    await ui.unmount()
  }

  // The band redraws on each mount, so each step is read fresh.
  const now = async () => {
    const band = await $.ui.mount({ ...BAND, surface: 'desktop' })
    const text = (await band.find({ type: 'Text', text: /◉/ }))?.text
    await band.unmount()
    return text
  }
  await $.tool.call({ tool: 'Bash', command: 'ls' })
  expect(await now()).toBe('◉ MAX-Q  ')
  await $.tool.call({ tool: 'Agent', prompt: 'look' } as never)
  expect(await now()).toBe('◉ STAGE SEP  ')
  await $.turn.complete({ turnId: 't1', reason: 'completed' } as never)

  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  expect((await ui.find({ type: 'Text', text: /LANDED/ }))?.text).toBe('● LANDED')
  await ui.unmount()
  expect(LANDED).toBe(4)
})
