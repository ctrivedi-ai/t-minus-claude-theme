/** Index into STAGES in hooks/flight.ts: 0 countdown .. 4 landed. */
export type Stage = number

declare module 'claude-code' {
  interface PluginState {
    't-minus': { stage: Stage }
  }
}
