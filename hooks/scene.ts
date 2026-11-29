// The T-Minus backdrop: a steel two-stage rocket beside its tower, drawn as pure SVG.
// 'pad' waits on the ground, venting; 'flight' lifts off and climbs through streaming stars (night) or clouds (day).
// Each moving part's plain markup is its resting place, so reduced motion shows a finished picture.

export type SceneId = 'pad' | 'flight'
export const SCENES: readonly SceneId[] = ['pad', 'flight']

const W = 1600
const H = 1000

const rnd = (s: number) => {
  const x = Math.sin(s * 12.9898) * 43758.5453
  return x - Math.floor(x)
}
const n = (v: number) => v.toFixed(1)

const STARS = Array.from({ length: 170 }, (_, i) =>
  `<circle cx="${n(rnd(i + 1) * W)}" cy="${n(rnd(i + 101) * H)}" r="${n(rnd(i + 201) * 1.5 + 0.4)}" opacity="${(rnd(i + 301) * 0.6 + 0.3).toFixed(2)}"/>`,
).join('')

const CLOUDS = Array.from({ length: 9 }, (_, i) => {
  const x = rnd(i + 401) * W
  const y = rnd(i + 501) * H
  const w = 120 + rnd(i + 601) * 200
  return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(w)}" ry="${n(w * 0.16)}"/><ellipse cx="${n(x + w * 0.3)}" cy="${n(y - w * 0.08)}" rx="${n(w * 0.5)}" ry="${n(w * 0.14)}"/>`
}).join('')

// One sky layer, repeated a screen above itself so it can stream down without a seam.
const looped = (cls: string, body: string) =>
  `<g class="${cls}"><g>${body}</g><g transform="translate(0 -${H})">${body}</g></g>`

// Rocket parts, in a 400 x 1000 frame. Booster foot at y 810, centre x 250. The frame sits at the window's left, scaled to .75 and centred,
// so the rocket clears the side panes and survives the top and bottom crop of a short, wide window.
const TOWER = (() => {
  let d = 'M170 810V420M200 810V420'
  for (let y = 810; y > 430; y -= 30) d += `M170 ${y}L200 ${y - 30}M200 ${y}L170 ${y - 30}`
  return `<path d="${d}M200 470H232M200 480H232" class="t-tower" fill="none" stroke-width="2.2"/><circle cx="185" cy="414" r="3.5" class="t-beacon"/>`
})()

const FINS = [-1, 1].map(s => {
  const x = s > 0 ? 274 : 212
  return `<rect x="${x}" y="524" width="14" height="12" class="t-dark"/><path d="M${x + 4.7} 524V536M${x + 9.3} 524V536M${x} 530H${x + 14}" class="t-grid" stroke-width="1"/>`
}).join('')

const FLAME = `<g class="t-flame">
<path d="M228 812Q222 880 250 990Q278 880 272 812Z" fill="url(#t-flame-a)"/>
<path d="M234 812Q230 862 250 940Q270 862 266 812Z" fill="url(#t-flame-b)"/>
<path d="M241 812Q239 846 250 892Q261 846 259 812Z" fill="url(#t-flame-c)"/>
</g>`

const ROCKET = `
<path d="M236 810h8l2 9h-12zM246 810h8l2 9h-12zM256 810h8l2 9h-12z" class="t-dark"/>
<rect x="226" y="510" width="48" height="300" fill="url(#t-steel)"/>
<rect x="226" y="640" width="48" height="3" class="t-seam"/><rect x="226" y="750" width="48" height="2" class="t-seam"/>
${FINS}
<path d="M226 510V392Q226 336 250 320Q274 336 274 392V510Z" fill="url(#t-steel)"/>
<rect x="226" y="430" width="48" height="4" class="t-accent"/>
<path d="M226 506L208 512V484L226 466ZM274 506L292 512V484L274 466Z" class="t-dark"/>
<path d="M226 392L214 396L216 374L226 366ZM274 392L286 396L284 374L274 366Z" class="t-dark"/>`

const PUFFS = [0, 1, 2, 3, 4, 5]
  .map(i => `<circle cx="${i % 2 ? 272 : 228}" cy="806" r="10" class="t-puff" style="animation-delay:-${(i * 0.9).toFixed(1)}s"/>`)
  .join('')

/** One palette's backdrop colors. A night sky shows stars and a glow; a day sky shows clouds and the sun. */
export type Ink = {
  sky: 'night' | 'day'
  skyTop: string; skyLow: string; stars: string
  ground: string; pad: string; tower: string
  steel: [string, string, string]; dark: string; grid: string
  accent: string; puff: string
  /** Outer, middle and core flame colors. */
  flame: [string, string, string]
  /** The soft disc at the top right: the sun by day, a nebula or aurora glow by night. */
  glow: string; glowOpacity: number
}

export const NIGHT: Ink = {
  sky: 'night', skyTop: '#03050c', skyLow: '#0c1426', stars: '#ffffff',
  ground: '#0a0f18', pad: '#1a2233', tower: '#2c3648',
  steel: ['#5b6574', '#d9dee5', '#9aa3af'], dark: '#4a525e', grid: '#2e343c',
  accent: '#ff6a1a', puff: '#dfe6ee', flame: ['#ff5a14', '#ff9632', '#fff0c8'], glow: '#fff0d2', glowOpacity: 0,
}

export const DAY: Ink = {
  ...NIGHT, sky: 'day', skyTop: '#bfd9f2', skyLow: '#f7efe6',
  ground: '#c9cfd6', pad: '#9aa3ae', tower: '#8d96a2',
  steel: ['#6e7784', '#f4f6f8', '#aeb6c0'], dark: '#5f6772', accent: '#e8550f', glowOpacity: 1,
}

const inkCss = (k: Ink) => `
.t-sky-top{stop-color:${k.skyTop}}.t-sky-low{stop-color:${k.skyLow}}
.t-stars{fill:${k.stars};opacity:${k.sky === 'night' ? 1 : 0}}.t-clouds{fill:#ffffff;opacity:${k.sky === 'day' ? 0.75 : 0}}
.t-ground{fill:${k.ground}}.t-pad{fill:${k.pad}}.t-tower{stroke:${k.tower}}
.t-steel-a{stop-color:${k.steel[0]}}.t-steel-b{stop-color:${k.steel[1]}}.t-steel-c{stop-color:${k.steel[2]}}
.t-dark{fill:${k.dark}}.t-grid{stroke:${k.grid}}
.t-accent,.t-beacon{fill:${k.accent}}.t-puff{fill:${k.puff}}
.t-fa{stop-color:${k.flame[0]}}.t-fb{stop-color:${k.flame[1]}}.t-fc{stop-color:${k.flame[2]}}
.t-glow{stop-color:${k.glow}}.t-sun{opacity:${k.glowOpacity}}
`

const STYLE = `
.t-seam{fill:#000000;opacity:.18}.t-puff{opacity:0}
.t-beacon{animation:t-blink 2.4s ease-in-out infinite}
@keyframes t-blink{50%{opacity:.25}}
.t-twinkle{animation:t-twinkle 5s ease-in-out infinite}
@keyframes t-twinkle{50%{opacity:.55}}
.t-drift{animation:t-drift 400s linear infinite}
@keyframes t-drift{to{transform:translateX(-${W}px)}}
.t-puff{transform-box:fill-box;transform-origin:center;animation:t-puff 5.4s ease-out infinite}
@keyframes t-puff{0%{opacity:.35;transform:translate(0,0) scale(1)}100%{opacity:0;transform:translate(0,-40px) scale(2.6)}}
.t-flame{transform-origin:250px 812px;animation:t-flicker .9s ease-in-out infinite alternate}
@keyframes t-flicker{to{transform:scaleY(.9)}}
.t-climb{transform:translateY(-200px);animation:t-climb 4s ease-in}
@keyframes t-climb{from{transform:translateY(0)}}
.t-away{transform:translateY(760px);animation:t-away 7s ease-in}
@keyframes t-away{0%,30%{transform:translateY(0)}}
.t-stream{animation:t-stream 14s linear infinite}
@keyframes t-stream{from{transform:translateY(0)}to{transform:translateY(${H}px)}}
.t-stream-fast{animation:t-stream 7s linear infinite}
`

const DEFS = `<defs>
<linearGradient id="t-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="t-sky-top"/><stop offset="1" class="t-sky-low"/></linearGradient>
<linearGradient id="t-steel" x1="226" y1="0" x2="274" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" class="t-steel-a"/><stop offset=".35" class="t-steel-b"/><stop offset=".6" class="t-steel-c"/><stop offset="1" class="t-steel-a"/></linearGradient>
<linearGradient id="t-flame-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="t-fa" stop-opacity=".45"/><stop offset="1" class="t-fa" stop-opacity="0"/></linearGradient>
<linearGradient id="t-flame-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="t-fb" stop-opacity=".8"/><stop offset="1" class="t-fa" stop-opacity="0"/></linearGradient>
<linearGradient id="t-flame-c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="t-fc"/><stop offset="1" class="t-fb" stop-opacity="0"/></linearGradient>
<radialGradient id="t-sun-glow"><stop offset="0" class="t-glow" stop-opacity=".95"/><stop offset="1" class="t-glow" stop-opacity="0"/></radialGradient>
</defs>`

/** The scene in one palette, or, given a light one too, switching between them with the app's light or dark mode. */
export function sceneSvg(id: SceneId, ink: Ink = NIGHT, light: Ink | undefined = ink === NIGHT ? DAY : undefined): string {
  const flying = id === 'flight'
  const sky = flying
    ? looped('t-stars t-stream', STARS) + looped('t-clouds t-stream-fast', CLOUDS)
    : `<g class="t-stars t-twinkle">${STARS}</g><g class="t-clouds"><g class="t-drift">${CLOUDS}${CLOUDS.replace(/cx="([\d.]+)"/g, (_, x) => `cx="${n(Number(x) + W)}"`)}</g></g>`
  const ground = `<rect x="-4000" y="810" width="8000" height="1000" class="t-ground"/><rect x="204" y="804" width="92" height="6" class="t-pad"/>${TOWER}`
  const rocket = flying ? `<g class="t-climb">${FLAME}${ROCKET}</g>` : `${PUFFS}${ROCKET}`

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
<style>${inkCss(ink)}${light ? `@media (prefers-color-scheme: light){${inkCss(light)}}` : ''}${STYLE}</style>${DEFS}
<rect width="${W}" height="${H}" fill="url(#t-sky)"/>
<circle cx="1380" cy="170" r="170" fill="url(#t-sun-glow)" class="t-sun"/>
${sky}
<svg x="0" y="0" width="${W}" height="${H}" viewBox="-20 -80 533 1333" preserveAspectRatio="xMinYMid meet" overflow="visible">
<g${flying ? ' class="t-away"' : ''}>${ground}</g>
${rocket}
</svg>
</svg>`
}
