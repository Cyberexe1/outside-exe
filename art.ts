// A seeded, low-resolution landscape. Draw once, then animate the foreground.
export function landscape(c: CanvasRenderingContext2D) {
  let seed = 427
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const rect = (x: number, y: number, w: number, h: number, col: string) => {
    c.fillStyle = col
    c.fillRect(Math.floor(x), Math.floor(y), w, h)
  }
  const sky = c.createLinearGradient(0, 0, 0, 226)
  ;['#110e30', '#322061', '#714495', '#de749e', '#ffab83'].forEach((v, i) =>
    sky.addColorStop(i / 4, v),
  )
  c.fillStyle = sky
  c.fillRect(0, 0, 640, 320)
  for (let i = 0; i < 360; i++) {
    let x = rand() * 640,
      y = rand() * 150
    rect(x, y, 1, 1, '#ffe6ff77')
    if (i % 25 === 0) {
      rect(x - 2, y, 5, 1, '#ffcaff88')
      rect(x, y - 2, 1, 5, '#fff3eb')
    }
  }
  let glow = c.createRadialGradient(366, 141, 42, 366, 141, 150)
  glow.addColorStop(0, '#ff796e99')
  glow.addColorStop(1, '#ff7a6600')
  c.fillStyle = glow
  c.fillRect(200, 0, 350, 300)
  for (let y = -55; y <= 55; y++) {
    let w = Math.round(Math.sqrt(3025 - y * y))
    if (y > 0 && y % 9 < 1 + y / 14) continue
    rect(
      366 - w,
      141 + y,
      2 * w,
      1,
      'hsl(' + (30 - y * 0.28) + ' 100% ' + (78 - y * 0.22) + '%)',
    )
  }
  for (let i = 0; i < 33; i++) {
    let x = rand() * 680 - 60,
      y = 90 + rand() * 94
    for (let j = 0; j < 14; j++)
      rect(
        x + rand() * 62,
        y + Math.floor(rand() * 6) * 2,
        Math.floor(rand() * 42),
        2,
        j < 2 ? '#ffb2a988' : '#9c558434',
      )
  }
  function pine(x: number, y: number, h: number, col: string) {
    rect(x - 1, y - h, 2, h, col)
    for (let j = 2; j < h * 0.9; j += 2) {
      let w = Math.floor(
        ((j % (h * 0.19)) * 0.36 + j * 0.13) * (0.65 + rand() * 0.55),
      )
      rect(x - w, y - h + j, 2 * w + 1, 3, col)
    }
  }
  for (let l = 0; l < 5; l++) {
    let col = ['#945084', '#663774', '#452960', '#291a4a', '#160f30'][l],
      noise = 0
    for (let x = 0; x < 640; x++) {
      noise = noise * 0.94 + (rand() - 0.5) * 4
      let y =
        195 +
        26 * l -
        Math.abs(x - 342) * 0.21 +
        Math.sin(x / 37 + l * 5) * 18 +
        Math.sin(x / 14 + l) * 7 +
        noise
      rect(x, y, 1, 320, col)
      if (l > 1 && rand() < 0.24) pine(x, y + 5, 6 + rand() * (l - 1) * 9, col)
    }
  }
  for (let x of [8, 38, 615, 637]) pine(x, 241, 85 + rand() * 49, '#120d27')
  for (let i = 0; i < 10; i++) {
    let x = 222 + rand() * 69,
      y = 101 + rand() * 25
    rect(x, y, 2, 1, '#442251')
    rect(x + 2, y + 1, 2, 1, '#442251')
    rect(x + 4, y, 2, 1, '#442251')
  }
}
export function island(c: CanvasRenderingContext2D, w: number) {
  let seed = w + 2
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  function r(x: number, y: number, a: number, b: number, col: string) {
    c.fillStyle = col
    c.fillRect(Math.floor(x), Math.floor(y), Math.ceil(a), Math.ceil(b))
  }
  for (let x = 0; x < w; x += 4) {
    let h = 15 + rand() * 24 + Math.sin((x / w) * Math.PI) * 85
    r(x, 22, 4, h, '#0e0a20')
    r(x, 22, 4, rand() * 23, '#241537')
    r(x, 22, 4, rand() * 10, '#51296b')
    if (rand() < 0.3) {
      r(x, 25, 1, rand() * 43, '#8747ad')
      r(x, 35 + rand() * 24, 2, 3, '#af71ec')
    }
  }
  for (let i = 0; i < w * 1.6; i++) {
    let x = rand() * w,
      h = rand() ** 4 * 9
    r(x, 22 - h, 1, 2 + h, '#ac68df')
    if (rand() < 0.05) {
      r(x, 13, 1, 10, '#8943c2')
      r(x - 1, 11, 3, 3, '#ffaadd')
    }
  }
  r(0, 22, w, 2, '#e192ff')
  r(0, 24, w, 2, '#9e50cf')
}
