const symbols = ['◆', '●', '▲']
type State = {
  round: number
  target: number
  armed: boolean
  misses: number
  hint: string
}
const byId = (id: string) => document.getElementById(id)!
const pads = () =>
  symbols
    .map(
      (s, i) =>
        '<button data-pad="' +
        i +
        '" aria-label="Channel ' +
        (i + 1) +
        '">' +
        (i + 1) +
        '  ' +
        s +
        '</button>',
    )
    .join('')
function status(s: State) {
  return s.round === 3
    ? 'Link restored'
    : s.armed
      ? 'Signal armed · fire in the arena'
      : 'Match ' + symbols[s.target] + ' · seal ' + (s.round + 1) + ' of 3'
}
export function consoleWindow(key: string) {
  document.body.className = 'receiver'
  document.querySelector('main')!.innerHTML =
    '<small>OUTSIDE.EXE / ECHO</small><h2 id="readout">Connecting…</h2><div class="pads">' +
    pads() +
    '</div><p id="feed"></p>'
  const send = (pad: number) =>
    window.opener?.postMessage({ key, pad }, location.origin)
  window.onmessage = (e) => {
    if (
      e.origin !== location.origin ||
      e.source !== window.opener ||
      e.data?.key !== key
    )
      return
    const s: State = e.data.state
    byId('readout').textContent = status(s)
    byId('feed').textContent = s.hint
    document
      .querySelectorAll('button')
      .forEach((b) => (b.disabled = s.armed || s.round === 3))
  }
  document
    .querySelectorAll('button')
    .forEach((b) => (b.onclick = () => send(Number(b.dataset.pad))))
  window.onkeydown = (e) => {
    if (/^[123]$/.test(e.key)) send(+e.key - 1)
  }
  send(-1)
}

export class Warden {
  active = false
  private clock = 0
  private cycle = 0
  private dx = 320
  private dy = 262
  private dragging = false
  private link: Window | null = null
  private key = ''
  private root = byId('battle')
  private canvas = byId('arena') as HTMLCanvasElement
  private ctx = this.canvas.getContext('2d')!
  private state: State = {
    round: 0,
    target: 0,
    armed: false,
    misses: 0,
    hint: '',
  }
  private cat!: CanvasImageSource
  private sky!: CanvasImageSource
  private phase: 'error' | 'fight' | 'end' = 'error'
  private get open() {
    return this.cycle < 1 - this.state.round * 0.16
  }
  private get lane() {
    return [145, 320, 495][this.state.target]
  }
  constructor(
    private done: (secret: boolean) => void,
    private sound: (a: number, b: number) => void,
    private reduced: boolean,
  ) {
    byId('pads').innerHTML = pads()
    byId('pads')
      .querySelectorAll('button')
      .forEach((b) => (b.onclick = () => this.arm(Number(b.dataset.pad))))
    byId('restore').onclick = () => this.restore()
    byId('exitBoss').onclick = () => this.complete(false)
    byId('detach').onclick = () => {
      if (this.link && !this.link.closed) {
        this.disconnect()
        return
      }
      this.key = crypto.randomUUID()
      this.link = window.open(
        location.pathname + '?receiver=' + this.key,
        '_blank',
        'popup,width=440,height=350',
      )
      if (!this.link) {
        this.state.hint = 'Window blocked. Use the buttons here.'
        this.sync()
      }
    }
    window.addEventListener('message', (e) => {
      if (
        !this.active ||
        !this.link ||
        e.source !== this.link ||
        e.origin !== location.origin ||
        e.data?.key !== this.key
      )
        return
      if (e.data.pad === -1) {
        byId('pads').hidden = true
        byId('detach').textContent = 'Dock echo'
        this.sync()
      } else if (!document.querySelector('dialog')!.open) this.arm(e.data.pad)
    })
    const position = (e: PointerEvent) => {
      const r = this.canvas.getBoundingClientRect()
      this.dx = (640 * (e.clientX - r.left)) / r.width
      this.dy = (320 * (e.clientY - r.top)) / r.height
    }
    this.canvas.onpointerdown = (e) => {
      if (this.dragging) return
      position(e)
      if (
        this.phase === 'end' &&
        !this.state.misses &&
        Math.hypot(this.dx - 320, this.dy - 82) < 48
      ) {
        this.complete(true)
        return
      }
      if (!this.state.armed || Math.hypot(this.dx - 320, this.dy - 262) > 42)
        return
      this.dragging = true
      this.canvas.setPointerCapture(e.pointerId)
      this.canvas.style.cursor = 'none'
    }
    this.canvas.onpointermove = (e) => {
      if (this.dragging && this.canvas.hasPointerCapture(e.pointerId))
        position(e)
    }
    this.canvas.onpointerup = (e) => {
      if (!this.dragging || !this.canvas.hasPointerCapture(e.pointerId)) return
      position(e)
      this.release()
      if (Math.hypot(this.dx - this.lane, this.dy - 163) < 49) this.fire()
    }
    this.canvas.onlostpointercapture = () => this.release()
  }
  private release() {
    this.dragging = false
    this.canvas.style.cursor = 'grab'
  }
  start(cat: CanvasImageSource, sky: CanvasImageSource) {
    this.disconnect()
    this.cat = cat
    this.sky = sky
    this.active = true
    this.phase = 'error'
    this.clock = this.cycle = 0
    this.state = {
      round: 0,
      armed: false,
      misses: 0,
      target: 2,
      hint: 'Match the symbol to override the lock.',
    }
    this.root.hidden = false
    document.body.classList.add('boss')
    this.sync()
  }
  private restore() {
    this.phase = 'fight'
    this.sound(130, 590)
    this.sync()
  }
  private disconnect() {
    this.link?.close()
    this.link = null
    this.key = ''
    byId('pads').hidden = false
    byId('detach').textContent = '↗ Split echo'
    this.release()
  }
  leave() {
    this.disconnect()
    this.active = false
    this.root.hidden = true
    document.body.classList.remove('boss')
  }
  private complete(secret: boolean) {
    this.disconnect()
    this.active = false
    this.root.hidden = true
    document.body.classList.remove('boss')
    this.done(secret)
  }
  private sync() {
    const s = this.state
    byId('fault').hidden = this.phase !== 'error'
    byId('controls').hidden = this.phase !== 'fight'
    byId('exitBoss').hidden = this.phase !== 'end'
    byId('order').textContent = status(s)
    byId('tip').textContent = s.hint
    this.link?.postMessage({ key: this.key, state: s }, location.origin)
  }
  private fail() {
    this.state.misses++
    this.sound(210, 55)
    this.state.hint = this.state.armed
      ? 'Shield closed. Try again on green.'
      : 'Wrong channel. Match the symbol.'
    this.sync()
  }
  private arm(i: number) {
    if (this.phase !== 'fight' || this.state.armed) return
    if (i !== this.state.target) {
      this.fail()
      return
    }
    this.cycle = 1.2
    this.state.armed = true
    this.state.hint =
      'Drag the cat to the marked seal. Release on green or press Space.'
    this.sound(320, 800)
    this.sync()
  }
  private fire() {
    const s = this.state
    if (!s.armed) return
    if (!this.open) {
      this.fail()
      return
    }
    this.release()
    s.round++
    s.armed = false
    this.sound(490, 1300)
    if (s.round === 3) {
      this.phase = 'end'
      s.hint = s.misses
        ? 'The Warden has fallen. The exit is yours.'
        : '“Wait. There’s someone inside that eye.”'
    } else {
      s.target = (s.target + (Math.random() < 0.5 ? 1 : 2)) % 3
      s.hint = [
        '',
        '“You broke my first lock.”',
        '“One more and the window goes dark.”',
      ][s.round]
    }
    this.sync()
  }
  input(code: string) {
    if (this.phase === 'error' && (code === 'Enter' || code === 'Space'))
      this.restore()
    else if (this.phase === 'end' && code === 'KeyE' && !this.state.misses)
      this.complete(true)
    else if (code === 'Space') this.fire()
    else if (/^Digit[123]$/.test(code)) this.arm(Number(code.at(-1)) - 1)
  }
  tick(ms: number) {
    if (this.link?.closed) {
      this.disconnect()
      this.sync()
    }
    this.clock += Math.min(ms, 60)
    const c = this.ctx,
      t = this.clock / 1000,
      s = this.state
    this.cycle = (this.cycle + Math.min(ms, 60) / 1000) % 2.1
    c.imageSmoothingEnabled = false
    c.drawImage(this.sky, 0, 0)
    c.fillStyle = '#100521bf'
    c.fillRect(0, 0, 640, 320)
    const pink = '#ff5382',
      mint = '#81ffdc',
      end = this.phase === 'end'
    const box = (x: number, y: number, w: number, h: number, col: string) => {
      c.fillStyle = col
      c.fillRect(Math.round(x), Math.round(y), w, h)
    }
    const label = (a: string, x: number, y: number, col: string, size = 13) => {
      c.font = 'bold ' + size + 'px "IBM Plex Mono", monospace'
      c.textAlign = 'center'
      c.fillStyle = col
      c.fillText(a, x, y)
    }
    const ring = (x: number, y: number, r: number, col: string, width = 2) => {
      c.strokeStyle = col
      c.lineWidth = width
      c.beginPath()
      c.arc(x, y, r, 0, Math.PI * 2)
      c.stroke()
    }
    const pulse = this.reduced ? 0 : Math.sin(t * 3) * 3
    for (let i = 0; i < 32; i++) {
      const x = i * 21,
        y = 285 + Math.sin(i * 11 + (this.reduced ? 0 : t * 2)) * 9
      box(x, y, 20, 45, '#130c27')
      box(x, y, 20, 2, '#8151a9')
    }
    for (let i = -1; i <= 1; i += 2)
      for (let j = 0; j < 9; j++) {
        const x = 320 + i * (51 + 12 * j),
          y = 64 - j * 4 + pulse
        box(x - 6, y, 12, Math.max(4, 40 - j * 4), '#291332')
        box(x - 6, y, 12, 3, end ? mint : pink)
      }
    c.save()
    c.translate(320, 82)
    c.rotate(this.reduced ? 0 : t * 0.22)
    c.setLineDash([12, 7])
    ring(0, 0, 51, end ? mint : pink, 3)
    c.restore()
    for (let i = -10; i <= 10; i++) {
      const w = 48 - Math.abs(i) * 3
      box(320 - w, 82 + i * 3, w * 2, 3, Math.abs(i) >= 9 ? pink : '#150c23')
    }
    const iris = end ? mint : pink
    ring(320, 82, 18 + pulse, iris, 5)
    box(317, 70, 6, 24, iris)
    label('THE WARDEN', 92, 32, '#ffe6fc', 16)
    label('LOCKS  ' + (3 - s.round) + ' / 3', 553, 32, iris, 15)
    if (end) {
      label(
        s.misses ? 'SIGNAL RESTORED' : 'ECHO DETECTED  [E]',
        320,
        165,
        mint,
        18,
      )
      c.drawImage(this.cat, 305, 239, 30, 36)
      return
    }
    for (let i = 0; i < 3; i++) {
      const x = 145 + i * 175,
        active = i === s.target,
        col = !active
          ? '#9b82ad'
          : !s.armed
            ? '#ffda93'
            : this.open
              ? mint
              : pink
      ring(x, 163, 28, col, active ? 4 : 1)
      if (active) {
        ring(x, 163, 34 + pulse, col, 1)
        if (s.armed) label(this.open ? 'OPEN' : 'WAIT', x, 121, col, 14)
      }
      label(symbols[i], x, 171, col, 26)
    }
    if (s.armed) {
      const col = this.open ? mint : pink
      box(0, 208, 640, 3, col)
      if (this.open) box(this.lane - 36, 208, 72, 3, '#26142c')
      for (let i = 0; i < 8; i++)
        box((i * 87 + (this.reduced ? 0 : t * 90)) % 640, 205, 16, 2, col)
      ring(320, 262, 27 + pulse, mint)
      if (this.dragging) {
        c.strokeStyle = mint
        c.beginPath()
        c.moveTo(320, 262)
        c.lineTo(this.dx, this.dy)
        c.stroke()
        c.drawImage(this.cat, this.dx - 15, this.dy - 18, 30, 36)
        label('➤', this.dx + 15, this.dy + 5, '#fff', 15)
      } else c.drawImage(this.cat, 305, 244, 30, 36)
    } else c.drawImage(this.cat, 305, 244, 30, 36)
  }
}
