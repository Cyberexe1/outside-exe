# OUTSIDE.exe

A short pixel-art puzzle platformer about escaping the browser. The landscape is drawn in code. No account, downloads or external assets required to play.

## Play
- Move with A/D or the arrow keys. Jump with W, Up or Space. R restarts the room. Touch controls appear on small and touch screens.
- **First Light** — Jump near each edge and enter the turquoise portal.
- **Narrow Escape** — Narrow your browser, drag the right handle left or press E to close the gap.
- **Afterimage** — Press Q, walk onto the pink switch and press Q again. Your echo holds the switch while you escape. Optionally open Link window to control recording from a second window.
- Sound starts muted. Room progress is stored locally. Use ? for help.

## Develop
Use Node.js 22.12+ and run `npm ci`, then `npm run dev`. Run `npm run build` to type-check and bundle the game, then `npm run preview` to test the production bundle.

Built with Phaser Arcade Physics, TypeScript, Vite, GSAP and Web Audio. Fonts are Space Grotesk and IBM Plex Mono via Fontsource. The optional remote uses BroadcastChannel.

## Release checks
Verify keyboard and touch play, window shrinking, echo recording and replay. Push tested changes to main and verify the Vercel production deployment.
