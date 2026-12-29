# OUTSIDE.exe

[Play OUTSIDE.exe](https://outside-exe.vercel.app/) · Version 1.0.0

A little cat trapped inside your browser can see your cursor. Help it escape by changing the size of its world, recording an echo of its past movements and breaking the Warden's locks. Twelve chapters lead to three endings.

## Playing

Use A/D or the arrow keys to move. Press Space, W or Up to jump. Touch controls appear on phones. Audio starts muted. Use the speaker button to enable the synth score and effects.

| Control | Action |
| --- | --- |
| P | Pause or resume |
| M | Open chapters, best times and awards |
| R | Retry the current room |
| ? button | Show the current puzzle's instructions |
| E | Shrink a gap in a resize room |
| Q | Record or rewind an echo |
| F | Activate the beacon on the moving island |
| X | Dash in midair when available |
| 1, 2, 3 and Space | Arm and fire at the Warden |

Play in one tab or choose Split echo for a second control window. The last room can open in another window too. Closing it before the ending returns the room to the original tab. Both features are optional.

The game saves unlocked chapters, awards, sparks, endings and best room times in this browser. New game starts at First Light and keeps your discoveries. Find all twelve sparks to unlock the aurora scarf. The Warden awards its spark upon defeat.

## Chapter guide

| # | Chapter | Hint |
| --- | --- | --- |
| 01 | First Light | Jump near each edge. |
| 02 | Narrow Escape | Drag the right edge inward, resize your window or press E. |
| 03 | Second Wind | Jump again near the top of each arc. |
| 04 | Afterimage | Record yourself standing on the switch, then rewind. |
| 05 | Backscatter | Visit the middle rune, return left, then head right. |
| 06 | Double Bind | Shrink the gap before recording a jump onto the switch. |
| 07 | Green Line | The small bar above each laser shows time remaining. |
| 08 | Fault Line | Stop on the island and shift it before it crumbles. |
| 09 | Slipstream | Trigger the dash near the peak of a jump. |
| 10 | Last Transmission | Use two jumps to climb and time the dash with the beam. |
| 11 | The Warden | Match the symbol and release on green. Watch the eye after a flawless fight. |
| 12 | The Other Side | Grab the crystal. Decide who crosses the threshold. |

## Development

Use Node.js 22.12+ and npm. Run `npm ci` and `npm run dev`. Run `npm run build` to type-check and build the static site in dist, then `npm run preview` to serve it.

The game uses Phaser Arcade Physics, TypeScript, Vite, GSAP and Web Audio. Pixel artwork is drawn in code. Space Grotesk and IBM Plex Mono are bundled through Fontsource. Original music plays from public/signal.mp3. No application server or account is required.

## Campaign regression test

In one terminal run `npm run dev -- --host 127.0.0.1 --port 5190`. In another, with Python 3.10+ and a virtual environment active, run the following commands.

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/campaign.py
```

The test exposes scene state only to the test page, drives movement through keyboard events, and checks all three endings, chapter access and second-window controls. It uses Chromium's Canvas renderer. Set CHROMIUM to use a local Chromium executable. A failed platforming run writes failed.png for diagnosis.

## Publishing

Vercel builds production from main. Verify chapter progress, the boss, window recovery and mobile controls before publishing. Check the live bundle against the release build.
