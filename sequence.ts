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
    const t = reduced ? 1 : Math.min(1, (now - start) / 4900)
    const ease = (x: number) =>
      0.5 - 0.5 * Math.cos(Math.max(0, Math.min(1, x)) * Math.PI)
    // Pull away from the collapsing gate into a wider view of the valley.
    const reveal = ease(t * 1.25)
    const width = 360 + 240 * reveal
    c.drawImage(
      sky,
      320 - width / 2,
      81 - 62 * reveal,
      width,
      width * 0.4375,
      0,
      0,
      320,
      140,
    )
    c.fillStyle = 'rgba(30,4,68,' + (1 - reveal) * 0.7 + ')'
    c.fillRect(0, 0, 320, 140)
    for (let n = 0; n < 64; n++) {
      c.fillStyle = n % 3 ? '#fff9bb' : '#aaffee'
      c.fillRect((n * 73 + t * 28) % 320, 112 - ((n * 31 + t * 61) % 109), 1, 1)
    }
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
      for (let n = 0; n < 26; n++) {
        const a = n * 0.242 + t * 3
        c.fillStyle = n % 2 ? '#79ffef' : '#fff6cb'
        c.fillRect(146 + Math.cos(a) * 22 * gate, 84 + Math.sin(a) * 36, 2, 2)
      }
    }
    if (!together) {
      c.fillStyle = 'rgba(16,5,36,' + 0.54 * (1 - gate) + ')'
      c.fillRect(0, 0, 146, 140)
    }
    if (t > 0.61) {
      const force = ease((t - 0.61) * 3)
      c.globalAlpha = 1 - force
      for (let i = 0; i < 44; i++) {
        const a = i * 2.4,
          r = force * (43 + i * 2)
        c.fillStyle = i % 2 ? '#a2fff7' : '#ffe7b9'
        c.fillRect(
          146 + Math.cos(a) * r,
          84 + Math.sin(a) * r + 25 * force * force,
          2 + (i % 3),
          2,
        )
      }
      c.globalAlpha = 1
    }
    if (t > 0.76) {
      c.globalAlpha = ease((t - 0.76) * 5)
      c.fillStyle = '#180e35cc'
      c.fillRect(0, 0, 320, 21)
      c.fillStyle = '#edebff'
      c.textAlign = 'center'
      c.font = 'bold 10px monospace'
      c.fillText(
        secret
          ? '03  /  ALL SIGNALS FREE'
          : together
            ? '02  /  HOME TOGETHER'
            : '01  /  ONE LIGHT REMAINS',
        160,
        14,
      )
      c.globalAlpha = 1
    }
    if (t < 1) id = requestAnimationFrame(draw)
  }
  draw(start)
  return () => cancelAnimationFrame(id)
}
