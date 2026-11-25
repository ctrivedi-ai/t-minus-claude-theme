import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeSetArgs, Timer } from 'claude-code'

import { COLORS, COLOR_PROBLEMS } from './colors'
import { COUNTDOWN, LANDED, LIFTOFF, STAGES, elapsed, stageAfterTool, tokensLeft } from './flight'
import { sceneSvg } from './scene'
import type { SceneId } from './scene'

const PLUGIN = 't-minus'
const VARIANT_KEY = 'variant'
const VARIANTS = { night: 'dark', day: 'light', auto: undefined } as const
type Variant = keyof typeof VARIANTS

const stage = atom({ plugin: 't-minus', key: 'stage' } as const, COUNTDOWN)
const SVG: Record<string, string> = { pad: sceneSvg('pad'), flight: sceneSvg('flight') }

async function variantOf($: EngineInterface): Promise<Variant> {
  const kept = await $.store.get(VARIANT_KEY)
  return kept === 'night' || kept === 'day' ? kept : 'auto'
}

async function setLook($: EngineInterface, scene: SceneId) {
  const mode = VARIANTS[await variantOf($)]
  const look: ThemeSetArgs = {
    colors: COLORS,
    backdrop: { scene, glass: { blur: 10, opacity: 0.45 } },
    ...(mode ? { overrideColorScheme: mode } : {}),
  }
  try {
    const set = await $.theme.set(look)
    if (!set.isDrawn) $.ui.log(`t-minus: ${set.reason}`, { to: 'debug' })
  } catch (error) {
    $.ui.log(`t-minus: ${String(error)}`)
  }
}

async function showTokens($: EngineInterface) {
  const { context } = await $.session.usage()
  $.ui.status(tokensLeft(context))
}

export const register: Register = on => {
  let ticker: Timer | undefined

  on('session.start', async ($, e, next) => {
    const unpainted = COLOR_PROBLEMS.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted) $.ui.toast(unpainted)
    await $.command.register({ name: PLUGIN, description: 'T-Minus look: night, day or auto (follow the app)' })
    await setLook($, 'pad')
    await showTokens($)
    return next(e)
  })

  on('command.run', { command: PLUGIN }, async ($, e) => {
    const asked = e.args.trim().toLowerCase()
    if (!Object.hasOwn(VARIANTS, asked)) {
      return { text: `T-Minus is on ${await variantOf($)}. Use /t-minus night, /t-minus day or /t-minus auto.` }
    }
    await $.store.set(VARIANT_KEY, asked)
    await setLook($, ticker ? 'flight' : 'pad')
    return { text: `T-Minus: ${asked === 'night' ? 'Night Launch' : asked === 'day' ? 'Stainless Day' : 'following the app’s light or dark mode'}.` }
  })

  on('turn.start', async ($, e, next) => {
    if (e.agentId !== undefined) return next(e)
    await update($, stage, () => LIFTOFF)
    let seconds = 0
    ticker?.cancel()
    $.ui.status(elapsed(0))
    ticker = $.clock.every(1000, () => $.ui.status(elapsed(++seconds)))
    await setLook($, 'flight')
    return next(e)
  })

  on('tool.call', async ($, e, next) => {
    // The tracker is decoration: a failed write must never stop the tool.
    await update($, stage, now => (now === LANDED ? now : stageAfterTool(e.tool, now))).catch(() => undefined)
    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    if (e.agentId !== undefined) return next(e)
    ticker?.cancel()
    ticker = undefined
    await update($, stage, () => LANDED)
    await setLook($, 'pad')
    await showTokens($)
    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    const svg = SVG[String(e.props.scene)]
    if (e.props.plugin !== PLUGIN || svg === undefined || (e.surface !== 'desktop' && e.surface !== 'mobile')) {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)
    return <Svg source={svg} alt="A steel rocket beside its launch tower" />
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)
    const now = await read($, stage)
    const { Box, Text } = $.ui.resolve(e)
    return (
      <Box flexDirection="row">
        {STAGES.map((name, i) => (
          <Text mono key={name} color={i < now || now === LANDED ? 'success' : i === now ? 'claude' : undefined} dimColor={i > now} bold={i === now}>
            {i < now || now === LANDED ? '●' : i === now ? '◉' : '○'} {name}{i < STAGES.length - 1 ? '  ' : ''}
          </Text>
        ))}
      </Box>
    )
  })
}
