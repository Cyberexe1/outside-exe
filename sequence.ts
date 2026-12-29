// Hand-drawn pixel cutscenes share the game's sky and character textures.
export function sequence(
  canvas: HTMLCanvasElement,
  sky: CanvasImageSource,
  cat: CanvasImageSource,
  together: boolean,
  reduced: boolean,
  secret = false,
) {
  const c = canvas.getContext('2d')!
  c.imageSmoothingEnabled = false
  const start = performance.now()
  let id = 0
  function draw(now: number) {
    const t = reduced ? 1 : Math.min(1, (now - start) / 3600)
    const ease = (x: number) =>
      0.5 - 0.5 * Math.cos(Math.max(0, Math.min(1, x)) * Math.PI)
    c.drawImage(sky, 80, 38, 480, 212, 0, 0, 320, 140)
    c.fillStyle = '#211035'
    c.fillRect(0, 115, 320, 25)
    c.fillStyle = '#f497fa'
    c.fillRect(0, 114, 320, 2)
    const progress = ease(t * 1.5)
    for (let j = 0; j < (secret ? 3 : 2); j++) {
      const x = Math.round(
        j === 2
          ? 6 + 147 * ease(t * 1.5 - 0.35)
          : j
            ? together
              ? 33 + 156 * ease(t * 1.5 - 0.18)
              : 36
            : 75 + 148 * progress,
      )
      const y =
        90 -
        (j && !together
          ? 0
          : Math.round(
              12 *
                Math.abs(
                  Math.sin((j ? ease(t * 1.5 - 0.18) : progress) * Math.PI * 4),
                ),
            ))
      c.globalAlpha = j ? 0.7 : 1
      c.drawImage(cat, x, y)
      c.fillStyle = j === 2 ? '#82ffe3' : j ? '#ff87da' : '#ff4679'
      c.fillRect(x - 7, y + 16, 23, 3)
      c.globalAlpha = 1
    }
    const gate = 1 - ease((t - 0.62) * 3)
    if (gate > 0) {
      c.lineWidth = 3
      c.strokeStyle = '#a6fff1'
      c.beginPath()
      c.ellipse(146, 84, 18 * gate, 31, 0, 0, Math.PI * 2)
      c.stroke()
    }
    if (!together) {
      c.fillStyle = 'rgba(16,5,36,' + 0.54 * (1 - gate) + ')'
      c.fillRect(0, 0, 146, 140)
    }
    if (t < 1) id = requestAnimationFrame(draw)
  }
  draw(start)
  return () => cancelAnimationFrame(id)
}
