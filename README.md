<h1 align="center">
  <img src="icon.png" width="72" alt=""><br>
  T-Minus
</h1>

<p align="center"><b>A launch-themed look for the Claude desktop app. Every turn is a liftoff.</b></p>

<p align="center">
  <a href="https://github.com/ctrivedi-ai/t-minus-claude-theme/actions/workflows/secret-scan.yml"><img src="https://github.com/ctrivedi-ai/t-minus-claude-theme/actions/workflows/secret-scan.yml/badge.svg?branch=main" alt="Secret scan"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-788c5d" alt="Apache-2.0 license"></a>
  <a href="https://github.com/ctrivedi-ai/t-minus-claude-theme/releases/latest"><img src="https://img.shields.io/badge/release-v0.2.0-ff6a1a" alt="Latest release"></a>
</p>

```
/plugin install t-minus --marketplace ctrivedi-ai/t-minus-claude-theme
```

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/hero-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="docs/hero-light.svg">
    <img src="docs/hero-dark.svg" width="820" alt="T-Minus in the Claude desktop app. While Claude works, the steel rocket behind the chat lifts off and climbs, the flight-stage tracker above the prompt reaches MAX-Q, and the status line counts mission elapsed time.">
  </picture>
  <br>
  <sub>An illustration of a turn in flight: Night Launch in dark mode, Stainless Day in light.</sub>
</p>

If T-Minus makes your sessions a little more fun, star the repo so other Claude users can find it.

## What you get

- **Seven palettes.** Night Launch and Stainless Day follow the app's light or dark mode, or you can pin one. Mars, Aurora, Nebula, Splashdown and Solar Flare are night skies of their own: each recolors the app, the sky, the glow and the engine flame.
- **Rocket backdrop.** A steel two-stage rocket waits on the pad beside its tower, venting. When Claude starts working, it lifts off: the pad drops away, the engines burn and stars (or clouds, by day) stream past. When the turn ends, it's back on the pad.
- **T-minus status line.** While Claude works, mission elapsed time counts up: `T+01:42`. Otherwise it counts down the tokens left in the context window: `T-142k tokens`.
- **Flight-stage tracker.** A row above the prompt follows each turn: `COUNTDOWN → LIFTOFF → MAX-Q → STAGE SEP → LANDED`. Liftoff is a turn starting, Max-Q is tools running, Stage Sep is a subagent splitting off, and Landed is the turn ending.

## A turn, stage by stage

<table>
<tr><td width="480"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/stages/countdown-dark.svg"><source media="(prefers-color-scheme: light)" srcset="docs/stages/countdown-light.svg"><img src="docs/stages/countdown-dark.svg" width="480" alt="Countdown: the rocket waits on the pad and the status line shows T-200k tokens."></picture></td>
<td><b>COUNTDOWN</b><br>Waiting for your prompt. The rocket vents on the pad and the status line counts the tokens left.</td></tr>
<tr><td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/stages/liftoff-dark.svg"><source media="(prefers-color-scheme: light)" srcset="docs/stages/liftoff-light.svg"><img src="docs/stages/liftoff-dark.svg" width="480" alt="Liftoff: the rocket leaves the pad and the status line starts counting mission elapsed time."></picture></td>
<td><b>LIFTOFF</b><br>Claude starts working. The rocket lifts off and the status line counts up from T+00:00.</td></tr>
<tr><td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/stages/max-q-dark.svg"><source media="(prefers-color-scheme: light)" srcset="docs/stages/max-q-light.svg"><img src="docs/stages/max-q-dark.svg" width="480" alt="Max-Q: tools are running and the rocket climbs through the stars."></picture></td>
<td><b>MAX-Q</b><br>Tools are running. The rocket climbs and the sky streams past.</td></tr>
<tr><td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/stages/stage-sep-dark.svg"><source media="(prefers-color-scheme: light)" srcset="docs/stages/stage-sep-light.svg"><img src="docs/stages/stage-sep-dark.svg" width="480" alt="Stage Sep: a subagent splits off to review the work."></picture></td>
<td><b>STAGE SEP</b><br>A subagent splits off to work on its own.</td></tr>
<tr><td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/stages/landed-dark.svg"><source media="(prefers-color-scheme: light)" srcset="docs/stages/landed-light.svg"><img src="docs/stages/landed-dark.svg" width="480" alt="Landed: the turn is done, the rocket is back on the pad and every stage is lit."></picture></td>
<td><b>LANDED</b><br>The turn is done. The rocket is back on the pad, every stage is lit, and the status line counts the tokens left again.</td></tr>
</table>

## Install

```
/plugin install t-minus --marketplace ctrivedi-ai/t-minus-claude-theme
```

Answer `y` to add the marketplace, then pick a scope.

## Use

Pick a palette with `/t-minus <name>`, or in the mod's settings under **Palette**:

<table>
<tr><td align="center"><a href="docs/palettes/night.gif"><img src="docs/palettes/hero-night.svg" width="400" alt="The Night Launch palette in the Claude desktop app: a deep navy night with an orange accent, the rocket climbing behind the chat, and the stage tracker at MAX-Q."></a><br><code>night</code> · Night Launch · <a href="docs/palettes/night.gif">watch liftoff</a></td><td align="center"><a href="docs/palettes/day.gif"><img src="docs/palettes/hero-day.svg" width="400" alt="The Stainless Day palette in the Claude desktop app: a pale blue daytime sky with a light chat and an orange accent, the rocket climbing behind the chat, and the stage tracker at MAX-Q."></a><br><code>day</code> · Stainless Day · <a href="docs/palettes/day.gif">watch liftoff</a></td></tr>
<tr><td align="center"><a href="docs/palettes/mars.gif"><img src="docs/palettes/hero-mars.svg" width="400" alt="The Mars palette in the Claude desktop app: a rust-red sky with warm text and an orange accent, the rocket climbing behind the chat, and the stage tracker at MAX-Q."></a><br><code>mars</code> · Mars · <a href="docs/palettes/mars.gif">watch liftoff</a></td><td align="center"><a href="docs/palettes/aurora.gif"><img src="docs/palettes/hero-aurora.svg" width="400" alt="The Aurora palette in the Claude desktop app: a dark teal sky with a green accent, the rocket climbing behind the chat, and the stage tracker at MAX-Q."></a><br><code>aurora</code> · Aurora · <a href="docs/palettes/aurora.gif">watch liftoff</a></td></tr>
<tr><td align="center"><a href="docs/palettes/nebula.gif"><img src="docs/palettes/hero-nebula.svg" width="400" alt="The Nebula palette in the Claude desktop app: a violet sky with a lilac accent, the rocket climbing behind the chat, and the stage tracker at MAX-Q."></a><br><code>nebula</code> · Nebula · <a href="docs/palettes/nebula.gif">watch liftoff</a></td><td align="center"><a href="docs/palettes/splashdown.gif"><img src="docs/palettes/hero-splashdown.svg" width="400" alt="The Splashdown palette in the Claude desktop app: an ocean-blue sky with a sky-blue accent, the rocket climbing behind the chat, and the stage tracker at MAX-Q."></a><br><code>splashdown</code> · Splashdown · <a href="docs/palettes/splashdown.gif">watch liftoff</a></td></tr>
<tr><td align="center"><a href="docs/palettes/solar.gif"><img src="docs/palettes/hero-solar.svg" width="400" alt="The Solar Flare palette in the Claude desktop app: an amber sky with a gold accent and a hotter flame, the rocket climbing behind the chat, and the stage tracker at MAX-Q."></a><br><code>solar</code> · Solar Flare · <a href="docs/palettes/solar.gif">watch liftoff</a></td></tr>
</table>

- `/t-minus auto` follows the app's light or dark mode with Night Launch and Stainless Day (the default).
- `/t-minus` says which palette is on.

Your choice is kept across sessions in the **Palette** setting.

## What it can't change

A mod themes the conversation, not the app's frame. The sidebar, title bar, message box and send button keep the app's own look. The status line is plain text. Permission prompts always use the app's own colors. The terminal and editors draw no backdrop or colors, but they still show the status line and the stage tracker.

## Motion

When your system asks for reduced motion, the backdrop holds still: the rocket on the pad, or mid-climb with the ground gone while Claude works.

## License

Apache-2.0
