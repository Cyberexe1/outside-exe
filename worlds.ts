import { landscape } from './art'
// Foreground contrast stays constant so hazards and landing edges remain readable.
export function world(c: CanvasRenderingContext2D, id: number) {
  if (!id) {
    landscape(c)
    return
  }
  let seed = 123 + id
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const r = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color
    c.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h))
  }
  const circle = (x: number, y: number, radius: number, color: string) => {
    for (let i = -radius; i <= radius; i++) {
      const w = Math.round(Math.sqrt(radius * radius - i * i))
      r(x - w, y + i, 2 * w, 1, color)
    }
  }
  const palettes = [
    [],
    ['#060e2b', '#25538d', '#e7a8ad', '#1d2347', '#0b1128', '#ffbe91'],
    ['#090d2c', '#174764', '#48c8ac', '#174351', '#07162e', '#b0ffe9'],
    ['#12062b', '#602567', '#fc80a7', '#47174a', '#1e0d36', '#ffabb0'],
    ['#1e0c25', '#712137', '#ff882c', '#572033', '#200e24', '#ffd261'],
    ['#0d061a', '#3d1539', '#a92853', '#280e2f', '#0f061c', '#ff4984'],
    ['#08234c', '#4696b0', '#ffdd98', '#345872', '#122a46', '#fff9c3'],
    ['#080f31', '#364c9c', '#b096f4', '#352454', '#100d39', '#e6caff'],
    ['#101335', '#3d4989', '#fca275', '#402856', '#170e2e', '#ffe093'],
    ['#051c24', '#006361', '#86e6b6', '#174742', '#061a24', '#6cffca'],
    ['#131338', '#603ea6', '#e580d8', '#3e215d', '#170a37', '#ffb0f7'],
    ['#13061d', '#631434', '#df4353', '#400e29', '#19091f', '#ff7563'],
  ]
  const [top, mid, light, far, near, glow] = palettes[id]
  const sky = c.createLinearGradient(0, 0, 0, 230)
  ;[top, top, mid, light].forEach((v, i) =>
    sky.addColorStop([0, 0.2, 0.63, 1][i], v),
  )
  c.fillStyle = sky
  c.fillRect(0, 0, 640, 320)
  for (let i = 0; i < 280; i++) {
    const x = rnd() * 640,
      y = rnd() * 170
    r(x, y, 1, 1, '#ffffff88')
    if (i % 31 === 0) {
      r(x - 2, y, 5, 1, glow)
      r(x, y - 2, 1, 5, glow)
    }
  }
  const sx = [0, 475, 380, 505, 360, 320, 410, 435, 436, 480, 400, 320][id],
    sy = id === 7 ? 103 : 132
  const halo = c.createRadialGradient(sx, sy, 28, sx, sy, 125)
  halo.addColorStop(0, glow + '88')
  halo.addColorStop(1, glow + '00')
  c.fillStyle = halo
  c.fillRect(sx - 125, sy - 125, 250, 250)
  circle(sx, sy, id === 6 ? 60 : 39, glow)
  if ([2, 3, 9].includes(id)) circle(sx + 11, sy - 8, 36, mid)
  if ([5, 11].includes(id)) {
    circle(sx, sy, 35, top)
    circle(sx, sy, 6, glow)
  }
  if (id === 7 || id === 10) {
    for (let i = 0; i < 700; i++) {
      let a = i * 0.01
      r(
        sx + Math.cos(a) * 90,
        sy + Math.sin(a) * 14 - Math.cos(a) * 27,
        3,
        3,
        glow + 'aa',
      )
    }
    circle(520, 74, 11, '#ffd5ee')
  }
  if (id === 2 || id === 9) {
    for (let x = 0; x < 640; x += 2) {
      const y = 105 + Math.sin(x * 0.022) * 22 + Math.cos(x * 0.041) * 7
      for (let j = 0; j < 20; j++)
        r(x, y - j * 3, 2, 3, 'rgba(91,255,202,' + (0.2 - j * 0.01) + ')')
    }
  }
  for (let i = 0; i < 50; i++) {
    const x = rnd() * 640,
      y = 95 + rnd() * 103
    for (let j = 0; j < 9; j++)
      r(x + rnd() * 64, y + rnd() * 6, 4 + rnd() * 20, 2, glow + '22')
  }
  for (let layer = 0; layer < 3; layer++) {
    let n = 0
    for (let x = 0; x < 640; x++) {
      n = n * 0.94 + rnd() * 3 - 1.5
      const y =
        190 +
        layer * 23 +
        Math.sin(x / 39 + id + layer * 2) * 17 +
        Math.sin(x / 13) * 4 +
        n
      r(x, y, 1, 320, [far + '77', far, near][layer])
    }
  }
  if ([1, 5, 10, 11].includes(id)) {
    for (let layer = 0; layer < 2; layer++)
      for (let x = -10; x < 640;) {
        const w = 10 + Math.floor(rnd() * 29),
          y = 110 + rnd() * 91 + layer * 40
        const col = layer ? near : far
        r(x, y, w, 300, col)
        r(x + 4, y - 5, w * 0.55, 5, col)
        if (rnd() > 0.45) {
          r(x + 6, y - 24, 1, 25, col)
          r(x + 6, y - 24, 2, 2, glow)
        }
        for (let j = y + 4; j < 250; j += 6)
          for (let k = 3; k < w - 3; k += 5)
            if (rnd() < 0.24) r(x + k, j, 2, 2, glow + 'aa')
        if (id === 10) r(x + 2, y, 2, 23, glow)
        x += w + 2
      }
    if (id === 1)
      for (let x = 0; x < 640; x++) {
        const y = 128 + Math.sin(x * 0.018) * 14
        r(x, y, 1, 3, near)
        if (x % 80 === 0) r(x, y, 4, 180, near)
        if (x % 9 === 0) r(x, y, 3, 1, glow)
      }
  }
  if ([2, 6, 8].includes(id)) {
    r(0, 181, 640, 140, mid)
    for (let i = 0; i < 1300; i++) {
      const x = rnd() * 640,
        y = rnd() * 140
      r(
        x,
        182 + y,
        2 + rnd() * 20,
        1,
        Math.abs(x - sx) < 20 + rnd() * y
          ? glow + '88'
          : (rnd() < 0.6 ? far : light) + '66',
      )
    }
    if (id === 6)
      for (let i = 0; i < 15; i++) {
        const x = 224 + rnd() * 115,
          y = 73 + rnd() * 44
        r(x, y, 3, 1, near)
        r(x + 3, y + 1, 2, 1, near)
        r(x + 5, y, 3, 1, near)
      }
    if (id === 8)
      for (let x of [29, 116, 244, 363, 559, 608]) {
        const y = 104 + rnd() * 58
        r(x, y, 14, 190, far)
        r(x + 10, y, 4, 190, near)
        r(x - 5, y - 4, 24, 6, near)
        r(x + 5, y + 14, 3, 15, glow)
      }
  }
  if (id === 9 || id === 3) {
    for (let x = 0; x < 640; x += 9) {
      const h = rnd() * 65
      r(x, 0, 1, h, near)
      if (rnd() < 0.5) r(x, h, 2, 4, glow)
    }
    for (let i = 0; i < 38; i++) {
      let x = rnd() * 640,
        h = 20 + rnd() * 103
      for (let j = 0; j < h; j++)
        r(x - j * 0.12, 250 - j, (h - j) * 0.24, 1, j % 7 ? far : near)
      r(x - h * 0.12, 250 - h, 2, 5, glow)
    }
  }
  if (id === 4) {
    for (let x = 0; x < 640; x++) {
      const h = Math.max(0, 84 - Math.abs(x - 355) * 0.65) + rnd() * 4
      r(x, 206 - h, 1, 110, far)
      if (h > 70 || rnd() < 0.025) r(x, 206 - h, 1, 8 + rnd() * 30, glow)
    }
    for (let i = 0; i < 280; i++)
      r(305 + rnd() * 100, 88 + rnd() * 58, 2, 2, glow)
  }
  if (id === 7) {
    for (let layer = 0; layer < 3; layer++) {
      const base = 161 + layer * 39,
        col = ['#997ed4', '#6254a7', '#36316d'][layer]
      for (let x = 0; x < 640; x += 2) {
        const y =
          base +
          Math.sin(x * 0.021 + layer) * 20 +
          Math.sin(x * 0.05) * 5 -
          Math.abs(Math.sin(x * 0.081 + layer)) * 7
        r(x, y, 2, 300, col)
        r(x, y, 2, 2, light + '77')
      }
      for (let i = 0; i < 100; i++)
        r(rnd() * 640, base + rnd() * 30, 2 + rnd() * 30, 2, '#d5bcff33')
    }
  }
  for (let x = 0; x < 640; x++)
    r(x, 284 + Math.sin(x * 0.04) * 7 + rnd() * 8, 1, 50, near)
}
