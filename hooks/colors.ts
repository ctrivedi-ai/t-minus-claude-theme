import { makeColors } from './make-colors.js'

// Night Launch (dark) and Stainless Day (light), from the POC's palettes.
export const { theme: COLORS, problems: COLOR_PROBLEMS } = makeColors({
  label: 'T-Minus',
  roles: { accent: '#ff6a1a', danger: '#e5484d', success: '#4ce0b3', warning: '#ffb347', pro: '#8b7cf6' },
  light: {
    roles: { accent: '#e8550f', success: '#0f8f6e', warning: '#b7700a' },
    gray: {
      anchors: {
        'surface-0': '#e3e8ee',
        'surface-1': '#eef1f4',
        'surface-2': '#f7f9fb',
        'surface-3': '#f7f9fb',
        'text-primary': '#141a22',
        'text-secondary': '#3a4450',
        'text-muted': '#56616f',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#070b14',
        'surface-1': '#0b1220',
        'surface-2': '#0f1727',
        'surface-3': '#141e31',
        'text-primary': '#e6ebf2',
        'text-secondary': '#b4becc',
        'text-muted': '#8a96a8',
      },
    },
  },
})
