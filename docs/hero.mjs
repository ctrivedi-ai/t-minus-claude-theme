// Builds docs/hero-dark.svg and docs/hero-light.svg for the T-Minus README.
// Usage: node hero.mjs <plugin dir>. The chat sits right of the rocket, which the scene pins to the left.
import { writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const dir = process.argv[2]
const { sceneSvg } = await import(pathToFileURL(join(dir, 'hooks/scene.ts')).href)

// Night Launch / Stainless Day, from hooks/colors.ts. Frame colors stay neutral: the mod can't theme the app's frame.
const PAL = {
  dark: { frame: '#1f1e1d', frameLine: '#3d3c38', frameText: '#8f8c83', glass: '#0f1727', glassOp: 0.78, line: '#22304a', text: '#e6ebf2', sub: '#b4becc', muted: '#8a96a8', accent: '#ff6a1a', ok: '#4ce0b3', input: '#0b1220', send: '#d97757' },
  light: { frame: '#f5f4ef', frameLine: '#dedcd1', frameText: '#77746c', glass: '#f7f9fb', glassOp: 0.82, line: '#cfd6de', text: '#141a22', sub: '#3a4450', muted: '#56616f', accent: '#e8550f', ok: '#0f8f6e', input: '#eef1f4', send: '#d97757' },
}

const W = 900, H = 600, TOP = 40
const SANS = `-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif`
const MONO = `ui-monospace, 'SF Mono', 'Cascadia Mono', Consolas, Menlo, monospace`

function hero(mode) {
  const p = PAL[mode]
  // Force the scene's own light/dark switch, so each file shows one variant whatever the viewer's system says.
  const scene = sceneSvg('flight')
    .replace('@media (prefers-color-scheme: light)', mode === 'light' ? '@media all' : '@media not all')
    .replace('<svg xmlns="http://www.w3.org/2000/svg" viewBox', `<svg x="0" y="${TOP}" width="${W}" height="${H - TOP}" viewBox`)

  const stages = [['COUNTDOWN', 'done'], ['LIFTOFF', 'done'], ['MAX-Q', 'now'], ['STAGE SEP', 'next'], ['LANDED', 'next']]
  let x = 40
  const tracker = stages.map(([name, s]) => {
    const dot = s === 'done' ? '●' : s === 'now' ? '◉' : '○'
    const cls = s === 'done' ? 'ok' : s === 'now' ? 'ac pulse' : 'mu'
    const t = `<text x="${x}" y="476" class="mono ${cls}"${s === 'now' ? ' font-weight="700"' : ''}>${dot} ${name}</text>`
    x += (name.length + 2) * 8.4 + 18
    return t
  }).join('')

  const ticks = ['01:39', '01:40', '01:41', '01:42']
    .map((t, i) => `<text x="40" y="574" class="mono ac f${i + 1}">T+${t}</text>`).join('')

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t d">
<title id="t">T-Minus in the Claude desktop app, ${mode === 'dark' ? 'Night Launch' : 'Stainless Day'}</title>
<desc id="d">An illustration. While Claude works, the rocket behind the chat lifts off and climbs, the flight-stage tracker above the prompt reaches MAX-Q, and the status line counts mission elapsed time.</desc>
<style>
text{font-family:${SANS};font-size:14px;fill:${p.text}}
.mono{font-family:${MONO};font-size:13px}
.sub{fill:${p.sub}}.mu{fill:${p.muted}}.ac{fill:${p.accent}}.ok{fill:${p.ok}}.fr{fill:${p.frameText};font-size:12.5px}
.glass{fill:${p.glass};fill-opacity:${p.glassOp};stroke:${p.line}}
.pulse{animation:pulse 1.2s ease-in-out infinite}
@keyframes pulse{50%{opacity:.35}}
.f1{animation:k1 4s infinite}.f2{animation:k2 4s infinite;opacity:0}.f3{animation:k3 4s infinite;opacity:0}.f4{animation:k4 4s infinite;opacity:0}
@keyframes k1{0%,24.99%{opacity:1}25%,100%{opacity:0}}
@keyframes k2{0%,24.99%{opacity:0}25%,49.99%{opacity:1}50%,100%{opacity:0}}
@keyframes k3{0%,49.99%{opacity:0}50%,74.99%{opacity:1}75%,100%{opacity:0}}
@keyframes k4{0%,74.99%{opacity:0}75%,100%{opacity:1}}
@media (prefers-reduced-motion: reduce){.pulse{animation:none}.f1,.f2,.f3{animation:none;opacity:0}.f4{animation:none;opacity:1}}
</style>
<defs><clipPath id="win"><rect width="${W}" height="${H}" rx="14"/></clipPath></defs>
<g clip-path="url(#win)">
<rect width="${W}" height="${H}" fill="${p.frame}"/>
${scene}
<rect width="${W}" height="${TOP}" fill="${p.frame}"/>
<line x1="0" y1="${TOP}" x2="${W}" y2="${TOP}" stroke="${p.frameLine}"/>
<circle cx="24" cy="20" r="5" fill="${p.frameLine}"/><circle cx="42" cy="20" r="5" fill="${p.frameLine}"/><circle cx="60" cy="20" r="5" fill="${p.frameLine}"/>
<text x="${W / 2}" y="25" class="fr" text-anchor="middle">Claude</text>

<g transform="translate(260 0)">
<rect x="236" y="68" width="364" height="44" rx="12" class="glass"/>
<text x="254" y="95">Add retries to the upload client, with tests.</text>

<rect x="40" y="132" width="560" height="296" rx="12" class="glass"/>
<text x="60" y="162">I'll read the client first, then add backoff and a test for it.</text>
<text x="60" y="198" class="mono ok">●</text><text x="80" y="198" class="mono">Read</text><text x="130" y="198" class="mono mu">src/upload/client.ts</text>
<text x="60" y="226" class="mono ok">●</text><text x="80" y="226" class="mono">Edit</text><text x="130" y="226" class="mono mu">src/upload/client.ts</text><text x="320" y="226" class="mono ok">+38</text><text x="356" y="226" class="mono ac">−4</text>
<text x="60" y="254" class="mono ok">●</text><text x="80" y="254" class="mono">Write</text><text x="138" y="254" class="mono mu">src/upload/client.test.ts</text>
<text x="60" y="290" class="sub">Retries now back off at 250 ms, 500 ms and 1 s, and give up after</text>
<text x="60" y="312" class="sub">three tries on a network error. Running the tests:</text>
<text x="60" y="348" class="mono ac pulse">◉</text><text x="80" y="348" class="mono">Bash</text><text x="130" y="348" class="mono mu">npm test -- upload</text>
<text x="80" y="376" class="mono mu">✓ retries a dropped connection</text>
<text x="80" y="398" class="mono mu">✓ gives up after three tries</text>

${tracker}

<rect x="40" y="492" width="560" height="56" rx="14" fill="${p.input}" stroke="${p.line}"/>
<text x="60" y="525" class="mu">Reply to Claude…</text>
<circle cx="572" cy="520" r="15" fill="${p.send}"/>
<path d="M572 527V513M566 519L572 513L578 519" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
${ticks}
<text x="112" y="574" class="mono mu">mission elapsed</text>
</g>
</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="${p.frameLine}"/>
</svg>
`
}

mkdirSync(join(dir, 'docs'), { recursive: true })
for (const mode of ['dark', 'light']) writeFileSync(join(dir, `docs/hero-${mode}.svg`), hero(mode))
console.log('wrote docs/hero-dark.svg, docs/hero-light.svg')
