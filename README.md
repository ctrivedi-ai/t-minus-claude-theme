# T-Minus

A launch-themed look for the Claude desktop app.

- **Night Launch and Stainless Day.** Deep-space navy with ignition orange by night, brushed steel and morning sky by day. The look follows the app's light or dark mode, or you can pin one variant.
- **Rocket backdrop.** A steel two-stage rocket waits on the pad beside its tower, venting. When Claude starts working, it lifts off: the pad drops away, the engines burn and stars (or clouds, by day) stream past. When the turn ends, it's back on the pad.
- **T-minus status line.** While Claude works, mission elapsed time counts up: `T+01:42`. Otherwise it counts down the tokens left in the context window: `T-142k tokens`.
- **Flight-stage tracker.** A row above the prompt follows each turn: `COUNTDOWN → LIFTOFF → MAX-Q → STAGE SEP → LANDED`. Liftoff is a turn starting, Max-Q is tools running, Stage Sep is a subagent splitting off, and Landed is the turn ending.

## Install

```
/plugin install t-minus --marketplace ctrivedi-ai/t-minus-claude-theme
```

Answer `y` to add the marketplace, then pick a scope.

## Use

- `/t-minus night` pins Night Launch.
- `/t-minus day` pins Stainless Day.
- `/t-minus auto` follows the app's light or dark mode (the default).
- `/t-minus` says which one is on.

Your choice is kept across sessions.

## What it can't change

A mod themes the conversation, not the app's frame. The sidebar, title bar, message box and send button keep the app's own look. The status line is plain text. Permission prompts always use the app's own colors. The terminal and editors draw no backdrop or colors, but they still show the status line and the stage tracker.

## Motion

When your system asks for reduced motion, the backdrop holds still: the rocket on the pad, or mid-climb with the ground gone while Claude works.

## License

Apache-2.0
