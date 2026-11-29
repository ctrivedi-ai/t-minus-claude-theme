import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeSetArgs, Timer } from 'claude-code'

import { COUNTDOWN, LANDED, LIFTOFF, STAGES, elapsed, stageAfterTool, tokensLeft } from './flight'
import { PALETTES, PALETTE_IDS, isPalette } from './palettes'
import type { PaletteId } from './palettes'
import { SCENES, sceneSvg } from './scene'
import type { SceneId } from './scene'

const PLUGIN = 't-minus'
const SETTING = `${PLUGIN}.palette`
// Before 0.2.0 `/t-minus night|day` was kept here; it moves to the setting once.
const OLD_VARIANT_KEY = 'variant'

const stage = atom({ plugin: 't-minus', key: 'stage' } as const, COUNTDOWN)
// Every palette's two scenes, by the name the backdrop asks for: 'pad', 'flight', 'mars-pad', 'mars-flight'...
const SVG: Record<string, string> = Object.fromEntries(
  Object.values(PALETTES).flatMap(p => SCENES.map(id => [`${p.scenes}${id}`, sceneSvg(id, p.ink, p.light)])),
)

let chosen: PaletteId = 'auto'

async function setLook($: EngineInterface, scene: SceneId) {
  const { colors, mode, scenes } = PALETTES[chosen]
  const look: ThemeSetArgs = {
    colors,
    backdrop: { scene: `${scenes}${scene}`, glass: { blur: 10, opacity: 0.45 } },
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

export const register: Register = (on, options) => {
  let ticker: Timer | undefined
  chosen = isPalette(options.palette) ? options.palette : 'auto'

  on('session.start', async ($, e, next) => {
    const old = await $.store.get(OLD_VARIANT_KEY)
    if (old !== undefined) {
      await $.store.delete(OLD_VARIANT_KEY)
      // An old pick wins only over the default, and only if the setting takes it.
      if (chosen === 'auto' && isPalette(old) && !(await $.config.set({ key: SETTING, value: old })).deny) chosen = old
    }
    const unpainted = PALETTES[chosen].problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted) $.ui.toast(unpainted)
    await $.command.register({ name: PLUGIN, description: 'T-Minus look: auto, night, day, mars, aurora, nebula, splashdown or solar', argumentHint: PALETTE_IDS.join(' | ') })
    await setLook($, 'pad')
    await showTokens($)
    return next(e)
  })

  on('command.run', { command: PLUGIN }, async ($, e) => {
    const asked = e.args.trim().toLowerCase()
    if (!isPalette(asked)) {
      return { text: `T-Minus is on ${chosen}. Use /t-minus ${PALETTE_IDS.join(', ')}.` }
    }
    chosen = asked
    await setLook($, ticker ? 'flight' : 'pad')
    // The setting keeps the pick for later sessions; this session shows it either way.
    const { deny } = await $.config.set({ key: SETTING, value: asked }).catch((error: unknown) => ({ deny: String(error) }))
    return { text: `T-Minus: ${PALETTES[asked].label}.${deny ? ` (Not saved for later sessions: ${deny})` : ''}` }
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
