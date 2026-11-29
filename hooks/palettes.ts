import type { ThemeColors } from 'claude-code'

import { COLORS, COLOR_PROBLEMS } from './colors'
import { makeColors } from './make-colors.js'
import { DAY, NIGHT } from './scene'
import type { Ink } from './scene'

// The looks to pick from. 'auto', 'night' and 'day' share one backdrop that follows the app's mode; the rest are night skies of their own.
export const PALETTE_IDS = ['auto', 'night', 'day', 'mars', 'aurora', 'nebula', 'splashdown', 'solar'] as const
export type PaletteId = (typeof PALETTE_IDS)[number]

export type Palette = {
  label: string
  colors: ThemeColors
  problems: string[]
  /** Forces the app's mode; absent, the app's own light or dark mode. */
  mode?: 'dark' | 'light'
  /** The backdrop's scene prefix: '' for the shared Night/Day scenes. */
  scenes: string
  ink: Ink
  light?: Ink
}

type Mission = {
  label: string
  accent: string
  /** surface-0..3, then text primary, secondary, muted. */
  gray: [string, string, string, string, string, string, string]
  ink: Omit<Ink, 'sky' | 'steel' | 'flame' | 'accent'> & Partial<Pick<Ink, 'flame'>>
}

const mission = ({ label, accent, gray, ink }: Mission): Omit<Palette, 'scenes'> => {
  const [s0, s1, s2, s3, t0, t1, t2] = gray
  const { theme, problems } = makeColors({
    label: `T-Minus ${label}`,
    only: 'dark',
    roles: { accent, danger: '#e5484d', success: '#4ce0b3', warning: '#ffb347', pro: '#8b7cf6' },
    dark: { gray: { anchors: { 'surface-0': s0, 'surface-1': s1, 'surface-2': s2, 'surface-3': s3, 'text-primary': t0, 'text-secondary': t1, 'text-muted': t2 } } },
  })
  return { label, colors: theme, problems, mode: 'dark', ink: { ...NIGHT, ...ink, accent } }
}

const MISSIONS = {
  mars: mission({
    label: 'Mars', accent: '#ff7a3d',
    gray: ['#120807', '#1a0c0a', '#22110e', '#2c1713', '#f2e6e1', '#c9b4ab', '#9c857b'],
    ink: { skyTop: '#160605', skyLow: '#4a1a10', stars: '#ffe2d0', ground: '#2a0f0a', pad: '#3d1a12', tower: '#4f2a20', dark: '#4a3e3c', grid: '#2e2420', puff: '#e8cfc2', glow: '#ff8a50', glowOpacity: 0.35 },
  }),
  aurora: mission({
    label: 'Aurora', accent: '#3ee0a8',
    gray: ['#050f0e', '#081715', '#0c1f1c', '#112825', '#e3f2ee', '#b0ccc5', '#829f98'],
    ink: { skyTop: '#020a0c', skyLow: '#06302a', stars: '#e0fff6', ground: '#04100f', pad: '#0e2622', tower: '#1d3a36', dark: '#45524f', grid: '#24302e', puff: '#d2efe6', glow: '#3ee0a8', glowOpacity: 0.3 },
  }),
  nebula: mission({
    label: 'Nebula', accent: '#c58cff',
    gray: ['#0a0612', '#100a1b', '#170f25', '#1e1530', '#ece6f5', '#bfb3d3', '#9488a8'],
    ink: { skyTop: '#07030f', skyLow: '#26093a', stars: '#f3e8ff', ground: '#0b0612', pad: '#1f1430', tower: '#2f2247', dark: '#4a4458', grid: '#2a2236', puff: '#e6dcf5', glow: '#e05ad0', glowOpacity: 0.35 },
  }),
  splashdown: mission({
    label: 'Splashdown', accent: '#3fb6ff',
    gray: ['#050c16', '#08121f', '#0c1a2b', '#112236', '#e3edf7', '#b2c3d4', '#8598ad'],
    ink: { skyTop: '#020814', skyLow: '#0a3358', stars: '#e0f0ff', ground: '#031020', pad: '#0e2238', tower: '#1c3550', dark: '#44505e', grid: '#22303e', puff: '#d6e8f5', glow: '#7fd0ff', glowOpacity: 0.25 },
  }),
  solar: mission({
    label: 'Solar Flare', accent: '#ffc23d',
    gray: ['#0e0a05', '#151008', '#1d160b', '#261d10', '#f4ede0', '#cdbfa6', '#a0927a'],
    ink: { skyTop: '#0a0703', skyLow: '#33200a', stars: '#fff4d6', ground: '#120c04', pad: '#2a1e0c', tower: '#3d2e16', dark: '#4f4636', grid: '#2e2618', puff: '#f0e4c8', glow: '#ffb020', glowOpacity: 0.4, flame: ['#ff7a14', '#ffc040', '#fff6d8'] },
  }),
}

const SHARED = { colors: COLORS, problems: COLOR_PROBLEMS, scenes: '', ink: NIGHT, light: DAY }

export const PALETTES: Record<PaletteId, Palette> = {
  auto: { label: 'following the app’s light or dark mode', ...SHARED },
  night: { label: 'Night Launch', mode: 'dark', ...SHARED },
  day: { label: 'Stainless Day', mode: 'light', ...SHARED },
  ...(Object.fromEntries(Object.entries(MISSIONS).map(([id, p]) => [id, { ...p, scenes: `${id}-` }])) as Record<keyof typeof MISSIONS, Palette>),
}

export const isPalette = (value: unknown): value is PaletteId => PALETTE_IDS.includes(value as PaletteId)
