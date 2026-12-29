# OUTSIDE.exe

[Play OUTSIDE.exe](https://outside-exe.vercel.app/) · v0.4.0

A short pixel-art puzzle platformer about escaping the browser. The landscape is drawn in code. No account, downloads or external assets required to play.

## Play
- Move with A/D or the arrow keys. Jump with W, Up or Space. R restarts the room. Touch controls appear on small and touch screens.
- **First Light** — Jump near each edge and enter the turquoise portal.
- **Narrow Escape** — Narrow your browser, drag the right handle left or press E to close the gap.
- **Afterimage** — Press Q, walk onto the pink switch and press Q again. Your echo holds the switch while you escape. Optionally open Link window to control recording from a second window.
- **Double Bind** — Pull the handle or press E. Record a jump onto the middle switch and rewind. Follow your echo to the portal.
- **Fault Line** — Land on the floating island. Tap the beacon or press F to ride right, then jump off before the island crumbles.
- **The Warden** — Repair the link, then match each symbol with 1, 2 or 3. Drag the cat to the highlighted seal and release on green, or press Space. Split echo moves the channel buttons to a second window. Close it to return the controls. A flawless fight reveals a third ending. Reload after reaching this room to unlock Boss rematch on the title screen.
- **The Other Side** — Open the final room in a separate window or stay in the same tab. Pick up the crystal on the middle island. Return to your echo or go through the portal to discover two endings. Closing the second window early restores this room in the first one.
- Use the speaker button to hear the original looping synth score and sound effects. Audio starts muted. Room progress is stored locally. Use ? for help.

## Develop
Use Node.js 22.12+ and run `npm ci`, then `npm run dev`. Run `npm run build` to type-check and bundle the game, then `npm run preview` to test the production bundle.

Built with Phaser Arcade Physics, TypeScript, Vite, GSAP and Web Audio. Fonts are Space Grotesk and IBM Plex Mono via Fontsource. The optional remote uses BroadcastChannel.

## Release checks
Verify keyboard and touch play, beacon timing, all three animated endings, window shrinking, echo recording and replay. Push tested changes to main and verify the Vercel production deployment.
