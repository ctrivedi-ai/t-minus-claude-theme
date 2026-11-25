// The flight profile, driven by real events: idle, a turn starts, tools run, a subagent splits off, the turn ends.
export const STAGES = ['COUNTDOWN', 'LIFTOFF', 'MAX-Q', 'STAGE SEP', 'LANDED'] as const
export const COUNTDOWN = 0
export const LIFTOFF = 1
export const MAX_Q = 2
export const STAGE_SEP = 3
export const LANDED = 4

/** The stage a tool call moves the flight to; a flight never goes back a stage. */
export const stageAfterTool = (tool: string, current: number): number =>
  Math.max(current, tool === 'Agent' || tool === 'Task' ? STAGE_SEP : MAX_Q)

/** Mission elapsed time while Claude works: T+mm:ss. */
export const elapsed = (seconds: number): string =>
  `T+${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`

/** Tokens left before the window is full, as a countdown: T-142k tokens. */
export const tokensLeft = ({ tokens = 0, window }: { tokens?: number; window: number }): string => {
  const left = Math.max(0, window - tokens)
  return `T-${left >= 10_000 ? `${Math.round(left / 1000)}k` : left.toLocaleString('en-US')} tokens`
}
