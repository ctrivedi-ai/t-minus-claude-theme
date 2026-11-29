import { expect, test } from 'claude-code/testing'
import type { TestBody } from 'claude-code/testing'

import { LANDED, MAX_Q, STAGE_SEP, elapsed, stageAfterTool, tokensLeft } from './flight'
import { PALETTES, PALETTE_IDS } from './palettes'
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

test('every palette paints and fits', async () => {
  for (const id of PALETTE_IDS) {
    const p = PALETTES[id]
    expect([id, p.problems.filter(line => line.startsWith("Desktop won't paint"))]).toEqual([id, []])
    for (const scene of ['pad', 'flight'] as const) {
      const svg = sceneSvg(scene, p.ink, p.light)
      expect(svg.length < 131_072).toBe(true)
      expect(svg.includes(p.ink.accent)).toBe(true)
    }
  }
})

// Opens a session that records what the mod asks of the theme and the settings.
async function session($: Parameters<TestBody>[0], on: Parameters<TestBody>[1], oldVariant?: string) {
  const looks: { scene?: string; mode?: string }[] = []
  const saved: unknown[] = []
  let kept = oldVariant
  on('store.get', () => ({ value: kept }))
  on('store.delete', () => {
    kept = undefined
    return { value: undefined }
  })
  on('command.register', () => ({ value: { command: 't-minus' } }))
  on('theme.set', (_, e) => {
    looks.push({ scene: (e.backdrop as { scene?: string } | undefined)?.scene, mode: e.overrideColorScheme })
    return { value: { isDrawn: true, requestId: 'r1' } }
  })
  on('config.set', (_, e) => {
    saved.push([e.key, e.value])
    return { value: e.value }
  })
  on('session.usage', () => ({ value: { startedAt: 0, context: { tokens: 1000, window: 200_000 }, rateLimits: [] } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  return { looks, saved }
}

test('/t-minus mars switches the look and saves the setting', async ($, on) => {
  const { looks, saved } = await session($, on)
  expect(looks.at(-1)).toEqual({ scene: 'pad', mode: undefined })
  const reply = await $.command.run({ command: 't-minus', args: 'Mars' } as never)
  expect((reply as { text: string }).text).toBe('T-Minus: Mars.')
  expect(looks.at(-1)).toEqual({ scene: 'mars-pad', mode: 'dark' })
  expect(saved).toEqual([['t-minus.palette', 'mars']])
  expect(((await $.command.run({ command: 't-minus', args: 'pluto' } as never)) as { text: string }).text).toContain('T-Minus is on mars')
})

test('the setting picks the palette at start', { options: { palette: 'nebula' } }, async ($, on) => {
  const { looks } = await session($, on)
  expect(looks.at(-1)).toEqual({ scene: 'nebula-pad', mode: 'dark' })
})

test('a 0.1 pick of /t-minus night moves to the setting', async ($, on) => {
  const { looks, saved } = await session($, on, 'night')
  expect(saved).toEqual([['t-minus.palette', 'night']])
  expect(looks.at(-1)).toEqual({ scene: 'pad', mode: 'dark' })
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
