import { Warden, consoleWindow } from './warden'
import { sequence } from './sequence'
import Phaser from 'phaser'
import { gsap } from 'gsap'
import '@fontsource/space-grotesk/latin-700.css'
import '@fontsource/space-grotesk/latin-500.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import './style.css'
import { landscape, island } from './art'

const $ = (s: string) => document.querySelector<HTMLElement>(s)!
const modal = document.querySelector('dialog')!
const levels = [
  ['First Light', 'Jump across the islands to reach the portal.'],
  ['Narrow Escape', 'Pull the right edge left to bring the island closer.'],
  ['Afterimage', 'Record yourself standing on the pink switch.'],
  ['Double Bind', 'Shrink the gap. Record an echo on the middle switch.'],
  ['Fault Line', 'Land on the island, then tap the beacon or press F.'],
  ['The Warden', 'Repair your link.'],
  [
    'The Other Side',
    'Take the crystal. Return left for your echo or escape right.',
  ],
]
let level = 0,
  elapsed = 0,
  started = false,
  won = false,
  muted = true
try {
  level = Math.max(
    0,
    Math.min(
      6,
      (localStorage.outsideLevel === '4' && !localStorage.outsideV3) ||
        (localStorage.outsideLevel === '5' && !localStorage.outsideV4)
        ? 6
        : parseInt(localStorage.outsideLevel) || 0,
    ),
  )
} catch {}
const params = new URLSearchParams(location.search)
const rift = params.get('rift')
let intro = !rift,
  transfer = false,
  away = false,
  shard = false,
  falls = 0
let child: Window | null = null,
  token = ''
const echoRoom = () => level === 2 || level === 3
const narrow = () => level === 1 || level === 3
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
function tear() {
  if (reduced) return
  const frame = $('#frame')
  frame.classList.remove('tear')
  void frame.offsetWidth
  frame.classList.add('tear')
}
if (rift) {
  level = 6
  elapsed = Number(params.get('time')) || 0
  document.body.classList.remove('intro')
} else {
  try {
    const found =
      Number(!!localStorage.outsideTogether) +
      Number(!!localStorage.outsideAlone) +
      Number(!!localStorage.outsideFree)
    if (found || localStorage.outsideBoss) $('#rematch').hidden = false
    if (found)
      $('#cover small').textContent = '◆  ENDINGS FOUND  ' + found + ' / 3'
  } catch {}
  if (level > 0) {
    $('#start').textContent = 'Continue · 0' + (level + 1) + ' →'
    $('#fresh').hidden = false
    $('#line').textContent = 'You came back. I kept the window open.'
  }
  if (!reduced)
    gsap.from('#cover > *', {
      opacity: 0,
      y: 14,
      stagger: 0.13,
      duration: 0.55,
    })
}
function begin(fresh = false) {
  if (!intro) return
  if (fresh) {
    level = 0
    elapsed = 0
  }
  document.body.classList.remove('intro')
  intro = false
  playerScene?.loadRoom()
  tear()
  message(
    level
      ? '“I remember this place.”'
      : '“That light on the right? I think it’s a door.”',
  )
}
$('#start').onclick = () => begin()
$('#rematch').onclick = () => {
  level = 5
  begin()
}
$('#fresh').onclick = () => begin(true)
const music = new Audio('/signal.mp3')
music.loop = true
music.preload = 'none'
music.volume = 0.38
function syncMusic() {
  if (muted || document.hidden || away) music.pause()
  else music.play().catch(() => message('Tap sound again to enable music.'))
}
document.addEventListener('visibilitychange', syncMusic)
let stopSequence = () => {}
const film = $('#film') as HTMLCanvasElement
let audio: AudioContext | undefined
function beep(freq: number, end: number) {
  if (muted || !audio) return
  const o = audio.createOscillator(),
    g = audio.createGain(),
    t = audio.currentTime
  o.frequency.value = freq
  o.frequency.exponentialRampToValueAtTime(end, t + 0.17)
  g.gain.setValueAtTime(0.055, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24)
  o.connect(g).connect(audio.destination)
  o.start()
  o.stop(t + 0.25)
}
function soundIcon() {
  $('#sound').innerHTML =
    '<svg viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3Z ' +
    (muted ? 'M16 9l6 6m0-6-6 6' : 'M16 8q4 4 0 8m3-11q7 7 0 14') +
    '"/></svg>'
}
soundIcon()
$('#sound').onclick = () => {
  audio ??= new AudioContext()
  audio.resume()
  muted = !muted
  syncMusic()
  $('#sound').setAttribute('aria-pressed', String(!muted))
  soundIcon()
  beep(330, 650)
}
let timer = 0
function message(s: string) {
  clearTimeout(timer)
  $('#msg').textContent = s
  timer = window.setTimeout(() => ($('#msg').textContent = ''), 2400)
}
const keys = new Set<string>()
let jump = false,
  shrink = 0,
  baseline = innerWidth
let playerScene: Escape
const beacon = $('#beacon')
beacon.onclick = () => press('KeyF')
let cursorX = 0,
  cursorY = 0,
  watch = false
$('#frame').addEventListener('pointermove', (e) => {
  const b = $('#frame').getBoundingClientRect()
  cursorX = ((e.clientX - b.left) * 640) / b.width
  cursorY = ((e.clientY - b.top) * 320) / b.height
  watch = true
})
$('#frame').onpointerleave = () => (watch = false)
function press(code: string) {
  if (intro) {
    if (code === 'Enter' || code === 'Space') begin()
    return
  }
  if (modal.open || away || !playerScene) return
  if (boss.active) {
    if (code === 'KeyR') playerScene.loadRoom()
    else boss.input(code)
    return
  }
  keys.add(code)
  started = true
  if (['Space', 'ArrowUp', 'KeyW'].includes(code)) jump = true
  if (code === 'KeyF' && level === 4) playerScene.shiftBridge()
  if (code === 'KeyR') playerScene.loadRoom()
  if (code === 'KeyQ' && echoRoom()) playerScene.record()
  if (code === 'KeyE' && narrow()) shrink = 1
}
window.addEventListener('keydown', (e) => {
  if (e.target instanceof HTMLButtonElement && e.code === 'Enter') return
  if (
    !modal.open &&
    ['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp'].includes(e.code)
  )
    e.preventDefault()
  if (!e.repeat) press(e.code)
})
window.addEventListener('keyup', (e) => keys.delete(e.code))
window.addEventListener('blur', () => {
  keys.clear()
  jump = false
})
document.querySelectorAll<HTMLElement>('[data-k]').forEach((b) => {
  b.onpointerdown = (e) => {
    b.setPointerCapture(e.pointerId)
    press(b.dataset.k!)
  }
  b.onlostpointercapture = () => keys.delete(b.dataset.k!)
})
const grip = $('#grip')
grip.onpointerdown = (e) => grip.setPointerCapture(e.pointerId)
grip.onpointermove = (e) => {
  if (!grip.hasPointerCapture(e.pointerId)) return
  const box = $('#frame').getBoundingClientRect()
  shrink = Phaser.Math.Clamp(((box.right - e.clientX) / box.width) * 4, 0, 1)
  started = true
}
window.addEventListener('resize', () => {
  if (narrow())
    shrink = Math.max(
      shrink,
      Phaser.Math.Clamp(((baseline - innerWidth) / baseline) * 4, 0, 1),
    )
})
$('#reset').onclick = () => (away ? returnHere() : playerScene?.loadRoom())
$('#echo').onclick = () => press('KeyQ')
function panel(title: string, body: string, label: string) {
  keys.clear()
  jump = false
  $('h2').textContent = title
  $('#details').textContent = body
  $('#resume').textContent = label
  modal.showModal()
}
$('#help').onclick = () =>
  boss.active
    ? panel(
        'Break the locks',
        'Repair the link. Match the highlighted symbol with buttons 1–3 here or in the echo window. Drag from the cat to that symbol and release while OPEN, or press Space on green. Wrong choices and mistimed releases count as misses. R retries the battle. A flawless run reveals a hidden choice.',
        'Resume',
      )
    : panel(
        'How to escape',
        'Move with A / D or the arrows. Jump with Space or W. On touch screens use the buttons below the world.\n\n' +
          [
            'Run right and jump near each edge. The glowing arch is the way out.',
            'Shrink your browser width, pull the purple handle left or press E. Then jump across.',
            'Press Q, walk to the pink switch and stop. Press Q again to rewind. Your echo repeats the walk and stays there. Reach the arch while it holds the switch. Link window lets you control the recording from another window.',
            'Shrink the gap first. Press Q before jumping onto the middle island. Stop on the switch and press Q again. Follow the echo across both gaps.',
            'Jump onto the middle island. Tap the beacon or press F to slide the island to the right. Stay still during the ride, then jump from the far edge before the island breaks.',
            'Match the seal, then drag the cat and release when the shield opens.',
            'Jump onto the middle island to pick up the crystal. Jump back left to rescue your echo, or continue right to leave alone. Either choice ends the game.',
          ][level] +
          '\n\nR resets this room. Progress saves on this device.',
        'Resume',
      )
$('#resume').onclick = () => modal.close()
modal.onclose = () => {
  stopSequence()
  film.hidden = true
  if (transfer) {
    transfer = false
    $('#cross').hidden = true
    if (!away) playerScene.loadRoom()
  } else if (won) {
    if (rift && window.opener && !window.opener.closed) {
      window.close()
      return
    }
    level = 0
    elapsed = 0
    won = false
    started = false
    falls = 0
    playerScene.loadRoom()
  }
}
function finish(together: boolean, secret = false) {
  if (won) return
  won = true
  film.hidden = false
  stopSequence = sequence(
    film,
    playerScene.textures.get('sky').getSourceImage() as HTMLCanvasElement,
    playerScene.textures.get('cat').getSourceImage() as HTMLCanvasElement,
    together,
    reduced,
    secret,
  )
  tear()
  beep(390, 1200)
  try {
    localStorage.removeItem('outsideLevel')
    localStorage.setItem(
      secret ? 'outsideFree' : together ? 'outsideTogether' : 'outsideAlone',
      '1',
    )
  } catch {}
  if (rift)
    window.opener?.postMessage(
      { token: rift, kind: 'finish', together, elapsed },
      location.origin,
    )
  panel(
    secret
      ? 'The third signal'
      : together
        ? 'Two signals outside'
        : 'A quiet escape',
    secret
      ? 'Under the armor you find the first cat to try escaping. You take its paw. For the first time, all three of you can see the sky.'
      : together
        ? 'You turn back. Two pairs of paws land on the other side. “You knew I was more than a recording.”'
        : 'The window closes behind you. From the other side of the glass, your echo waves. “I’ll keep the light on.”',
    rift && window.opener && !window.opener.closed
      ? 'Return to first window'
      : 'Play again',
  )
}
function returnHere() {
  if (!away) return
  away = false
  syncMusic()
  child?.close()
  child = null
  playerScene.loadRoom()
  message('“The last room is here now.”')
}
$('#cross').onclick = () => {
  token = crypto.randomUUID()
  child = window.open(
    location.pathname + '?rift=' + token + '&time=' + Math.round(elapsed),
    '_blank',
    'popup,width=960,height=640',
  )
  if (child) {
    clearTimeout(timer)
    away = true
    syncMusic()
    playerScene.hero.setVisible(false)
    playerScene.fx.clear()
    $('#goal').textContent =
      'Playing in another window. Press restart to return.'
    $('#actions').hidden = grip.hidden = true
    $('#help').hidden = true
    $('#info').hidden = true
    $('#msg').textContent =
      'Playing in another window · Restart here to bring me back'
    const watch = setInterval(() => {
      if (!away || child?.closed) {
        clearInterval(watch)
        returnHere()
      }
    }, 400)
  } else message('Opening the final room here.')
  modal.close()
}
window.addEventListener('message', (e) => {
  if (
    !away ||
    e.origin !== location.origin ||
    e.source !== child ||
    e.data?.token !== token
  )
    return
  if (e.data.kind === 'finish') {
    away = false
    syncMusic()
    elapsed = e.data.elapsed
    $('#msg').textContent = ''
    $('#help').hidden = false
    finish(e.data.together)
  }
})
let channel: BroadcastChannel | undefined,
  remote: Window | null = null
$('#link').onclick = () => {
  if (!('BroadcastChannel' in window)) {
    message('Use Q or Record echo here instead.')
    return
  }
  const id = 'echo-' + Date.now()
  remote = window.open(
    location.pathname + '?remote=' + id,
    'echo',
    'popup,width=390,height=340',
  )
  if (!remote) {
    message('Pop-up blocked. Use Record echo here.')
    return
  }
  channel?.close()
  channel = new BroadcastChannel(id)
  channel.onmessage = (e) => {
    if (e.data === 'toggle' && echoRoom() && !modal.open) press('KeyQ')
    channel?.postMessage($('#echo').textContent)
  }
}
type Sample = { x: number; y: number; t: number }
class Escape extends Phaser.Scene {
  platforms: Phaser.Physics.Arcade.StaticGroup
  hero!: Phaser.Physics.Arcade.Sprite
  ghost!: Phaser.GameObjects.Image
  fx!: Phaser.GameObjects.Graphics
  star!: Phaser.GameObjects.Graphics
  tiles: Phaser.Physics.Arcade.Image[] = []
  recording = false
  track: Sample[] = []
  clock = 0
  idx = 0
  originX = 0
  originY = 0
  ready = false
  lastGround = -1000
  queued = -1000
  constructor() {
    super('escape')
    this.platforms = null!
  }
  create() {
    playerScene = this
    const bg = this.textures.createCanvas('sky', 640, 320)!
    landscape(bg.context)
    bg.refresh()
    this.add.image(0, 0, 'sky').setOrigin(0)
    const avatar = this.textures.createCanvas('cat', 20, 24)!
    const ctx = avatar.context
    const block = (
      x: number,
      y: number,
      w: number,
      h: number,
      color = '#fff9ff',
    ) => {
      ctx.fillStyle = color
      ctx.fillRect(x, y, w, h)
    }
    block(2, 2, 4, 6)
    block(14, 2, 4, 6)
    block(4, 4, 3, 3)
    block(12, 4, 3, 3)
    block(1, 6, 18, 10)
    block(3, 5, 14, 12)
    block(5, 8, 13, 7, '#201431')
    block(8, 9, 2, 4, '#88ffff')
    block(15, 9, 2, 4, '#88ffff')
    block(5, 16, 10, 6)
    block(4, 21, 4, 3)
    block(12, 21, 4, 3)
    block(3, 16, 14, 2, '#ff557f')
    avatar.refresh()
    this.platforms = this.physics.add.staticGroup()
    this.star = this.add.graphics()
    this.fx = this.add.graphics().setDepth(3)
    this.hero = this.physics.add.sprite(68, 214, 'cat').setDepth(4)
    this.hero.setSize(16, 22).setOffset(2, 2)
    this.ghost = this.add
      .image(0, 0, 'cat')
      .setAlpha(0.6)
      .setTint(0xff80e0)
      .setDepth(4)
    this.physics.add.collider(this.hero, this.platforms)
    this.loadRoom()
    if (intro) {
      this.fx.fillStyle(0x91ffeb, 0.15).fillEllipse(557, 165, 55, 72)
      this.fx.lineStyle(3, 0x91ffeb).strokeEllipse(557, 165, 32, 50)
    }
  }
  bridgeTime = -1
  moving = false
  broken = false
  shiftBridge() {
    if (this.bridgeTime < 0 || this.broken) {
      message('Stand on the middle island first.')
      return
    }
    this.moving = true
    beep(330, 740)
  }
  bridge(dt: number, g: Phaser.GameObjects.Graphics) {
    const tile = this.tiles[1],
      h = this.hero
    const aboard =
      h.body!.blocked.down &&
      Math.abs(h.y - 196) < 3 &&
      h.x > tile.x - 8 &&
      h.x < tile.x + tile.width + 8
    if (aboard && this.bridgeTime < 0) {
      this.bridgeTime = 0
      beacon.textContent = '◆  F · Shift →'
      $('#goal').textContent = 'Activate the beacon before the island breaks!'
    }
    if (this.bridgeTime < 0) return
    this.bridgeTime += dt
    const life = 1 - this.bridgeTime / 3600
    if (life <= 0) {
      if (!this.broken) {
        this.broken = true
        tile.disableBody(true, true)
        beacon.hidden = true
        beep(166, 45)
        tear()
        $('#goal').textContent = 'The bridge is gone. Reach the portal.'
      }
      const age = (this.bridgeTime - 3600) / 1000
      if (age < 1)
        for (let i = 0; i < 30; i++) {
          g.fillStyle(i % 3 ? 0x603774 : 0xff8db7, 1 - age).fillRect(
            tile.x + (i % 10) * 9 + Math.sin(i) * age * 44,
            208 + Math.floor(i / 10) * 9 + 270 * age * age - age * (i % 6) * 13,
            8,
            8,
          )
        }
      return
    }
    if (this.moving && tile.x < 344) {
      const dx = Math.min(344 - tile.x, dt * 0.19)
      tile.x += dx
      const body = tile.body as Phaser.Physics.Arcade.StaticBody
      body.setOffset(0, 0)
      tile.refreshBody()
      body.setSize(tile.width, 110, false).setOffset(0, 22)
      if (aboard) h.x += dx
      if (tile.x >= 344) {
        beacon.hidden = true
        $('#goal').textContent = 'Jump from the right edge. Hurry!'
      }
    }
    g.fillStyle(0x180c2a).fillRect(tile.x, 218, 92, 5)
    g.fillStyle(life < 0.4 ? 0xff5566 : 0xffd28d).fillRect(
      tile.x,
      218,
      92 * life,
      5,
    )
    for (let i = 0; i < Math.floor((1 - life) * 11); i++) {
      const x = tile.x + 4 + i * 8
      g.lineStyle(1, 0xff9271)
        .beginPath()
        .moveTo(x, 208)
        .lineTo(x + 4, 214)
        .lineTo(x, 218)
        .strokePath()
      g.fillStyle(0xffab85).fillRect(
        x,
        227 + ((this.bridgeTime * 0.05 + i * 37) % 60),
        3,
        4,
      )
    }
  }
  loadRoom() {
    this.bridgeTime = -1
    this.moving = this.broken = false
    beacon.hidden = intro || level !== 4
    beacon.textContent = '◆  Beacon · F'
    shard = false
    this.hero.setVisible(true)
    $('#info').hidden = false
    $('#help').hidden = false
    $('#frame').dataset.room = String(level)
    this.platforms.clear(true, true)
    this.tiles = []
    this.recording = false
    this.track = []
    this.ghost.setVisible(false)
    this.ready = false
    baseline = innerWidth
    shrink = 0
    jump = false
    this.lastGround = this.queued = -1000
    this.hero.body!.reset(68, 218)
    this.hero.setFlipX(false)
    const layout =
      !intro && level === 4
        ? [
            [0, 230, 185],
            [252, 208, 92],
            [510, 190, 130],
          ]
        : !intro && narrow()
          ? [
              [0, 230, 164],
              [356, 215, 122],
              [495, 198, 265],
            ]
          : [
              [0, 230, 185],
              [265, 208, 111],
              [458, 190, 182],
            ]
    for (const [x, y, w] of layout) {
      let key = 'island' + w
      if (!this.textures.exists(key)) {
        const t = this.textures.createCanvas(key, w, 160)!
        island(t.context, w)
        t.refresh()
      }
      const tile = this.platforms.create(
        x,
        y - 22,
        key,
      ) as Phaser.Physics.Arcade.Image
      tile.setOrigin(0).refreshBody()
      const body = tile.body as Phaser.Physics.Arcade.StaticBody
      body.setSize(w, 110, false).setOffset(0, 22)
      this.tiles.push(tile)
    }
    $('#level').textContent = 'LEVEL 0' + (level + 1) + ' / 07'
    $('h1').textContent = levels[level][0]
    $('#goal').textContent = levels[level][1]
    $('#steps').innerHTML = levels
      .map((_, i) => '<i class="' + (i <= level ? 'on' : '') + '"></i>')
      .join('')
    grip.hidden = !narrow()
    grip.style.right = '0'
    $('#actions').hidden = !echoRoom()
    $('#echo').textContent = 'Q · Record echo'
    message('')
    try {
      if (!intro) {
        localStorage.outsideLevel = level
        localStorage.outsideV3 = '1'
        localStorage.outsideV4 = '1'
        if (level === 5) localStorage.outsideBoss = '1'
      }
    } catch {}
    if (level === 5 && !intro) {
      keys.clear()
      this.physics.pause()
      boss.start(
        this.textures.get('cat').getSourceImage() as HTMLCanvasElement,
        this.textures.get('sky').getSourceImage() as HTMLCanvasElement,
      )
      return
    }
    if (!reduced)
      gsap.fromTo(
        '#info',
        { opacity: 0, x: -10 },
        { opacity: 1, x: 0, duration: 0.45 },
      )
    if (!intro) {
      tear()
      if (level)
        message(
          [
            '',
            '“The walls move when you touch them.”',
            '“Can you leave a copy of me here?”',
            '“This time, I need to jump too.”',
            '“The floor is coming apart. Pull me across!”',
            '',
            '“Will you come back for me?”',
          ][level],
        )
    }
  }
  record() {
    if (!this.recording) {
      if (!this.hero.body!.blocked.down) {
        message('Land before recording.')
        return
      }
      this.track = []
      this.ghost.setVisible(false)
      this.clock = 0
      this.originX = this.hero.x
      this.originY = this.hero.y
      this.recording = true
      $('#echo').textContent = 'Q · Stop & rewind'
      $('#goal').textContent = 'Stand on the pink switch and stop recording.'
    } else {
      this.recording = false
      this.idx = 0
      this.clock = 0
      this.track.push({
        x: this.hero.x,
        y: this.hero.y,
        t: this.track.at(-1)?.t || 0,
      })
      this.hero.body!.reset(this.originX, this.originY)
      this.ghost.setVisible(true)
      $('#echo').textContent = 'Q · Record again'
      $('#goal').textContent =
        'Let your echo hold the switch. Reach the portal.'
      tear()
    }
    channel?.postMessage($('#echo').textContent)
    beep(670, 220)
  }
  update(t: number, dt: number) {
    if (intro) {
      if (watch) this.hero.setFlipX(cursorX < this.hero.x)
      this.physics.pause()
      if (!reduced) {
        const sparks = this.star.clear()
        for (let i = 0; i < 45; i++)
          sparks
            .fillStyle(0xffe1b0, 0.6 + 0.3 * Math.sin(t * 0.002 + i))
            .fillRect(
              (i * 91 + t * 0.005) % 640,
              280 - ((i * 71 + t * 0.016) % 186),
              2,
              2,
            )
      }
      return
    }
    if (modal.open || away) {
      this.physics.pause()
      return
    }
    if (boss.active) {
      boss.tick(dt)
      elapsed += dt
      return
    }
    this.physics.resume()
    if (started) elapsed += dt
    $('time').textContent = [
      Math.floor(elapsed / 60000),
      Math.floor(elapsed / 1000) % 60,
    ]
      .map((v) => String(v).padStart(2, '0'))
      .join(':')
    const h = this.hero
    if (narrow()) {
      grip.style.right = shrink * 25 + '%'
      for (let i = 1; i <= 2; i++) {
        const tile = this.tiles[i],
          dest = (i === 1 ? 356 : 495) - 120 * shrink
        const delta = dest - tile.x
        if (delta) {
          if (
            h.body!.blocked.down &&
            Math.abs(h.y + 12 - tile.y - 22) < 2 &&
            h.x > tile.x - 8
          )
            h.x += delta
          tile.x = dest
          ;(tile.body as Phaser.Physics.Arcade.StaticBody).setOffset(0, 0)
          tile.refreshBody()
          ;(tile.body as Phaser.Physics.Arcade.StaticBody)
            .setSize(tile.width, 110, false)
            .setOffset(0, 22)
        }
      }
      if (level === 1) {
        const goal =
          shrink <= 0.86 ? levels[1][1] : 'The gap is small enough. Jump!'
        if ($('#goal').textContent !== goal) $('#goal').textContent = goal
      }
    }
    const d =
      Number(keys.has('ArrowRight') || keys.has('KeyD')) -
      Number(keys.has('ArrowLeft') || keys.has('KeyA'))
    h.setVelocityX(d * 156)
    if (d) h.setFlipX(d < 0)
    else if (watch && Math.abs(cursorX - h.x) > 5) h.setFlipX(cursorX < h.x)
    if (h.body!.blocked.down) this.lastGround = t
    if (jump) {
      this.queued = t
      jump = false
    }
    if (t - this.queued < 140 && t - this.lastGround < 90) {
      h.setVelocityY(-305)
      this.queued = this.lastGround = -1000
      beep(290, 830)
    }
    h.x = Phaser.Math.Clamp(h.x, 10, 630)
    if (h.y > 340) {
      if (this.recording || level === 4) this.loadRoom()
      h.body!.reset(shard ? 320 : 68, shard ? 196 : 218)
      beep(240, 60)
      falls++
      message(
        narrow() && shrink < 0.8
          ? '“Try pulling the right edge, or press E.”'
          : falls % 3 === 0
            ? '“I counted ' + falls + ' falls. Try jumping a step later.”'
            : '“A little closer to the edge this time.”',
      )
      return
    }
    this.clock += dt
    if (this.recording) {
      this.track.push({ x: h.x, y: h.y, t: this.clock })
      if (this.clock >= 8000) this.record()
    }
    if (this.ghost.visible && echoRoom()) {
      while (this.track[this.idx + 1]?.t <= this.clock) this.idx++
      let s = this.track[this.idx]
      this.ghost.setPosition(s.x, s.y)
    }
    const g = this.fx.clear(),
      stars = this.star.clear()
    for (let i = 0; i < 65; i++) {
      let x = (i * 131 + t * 0.005) % 640,
        y = 290 - ((i * 73 + t * 0.011) % 165)
      stars
        .fillStyle(0xffd892, 0.55 + 0.4 * Math.sin(i + t * 0.004))
        .fillRect(x, y, i % 5 ? 1 : 2, 2)
    }
    if (level === 4) this.bridge(dt, g)
    if (watch && Math.hypot(h.x - cursorX, h.y - cursorY) < 34) {
      const y = h.y - 25 + (reduced ? 0 : Math.sin(t * 0.005) * 2)
      g.fillStyle(0xff669c)
        .fillRect(h.x - 4, y, 3, 3)
        .fillRect(h.x + 1, y, 3, 3)
        .fillRect(h.x - 3, y + 2, 6, 2)
        .fillRect(h.x - 1, y + 4, 2, 2)
    }
    const pad = level === 3 ? this.tiles[1].x + 61 : 145
    const py = level === 3 ? 215 : 230
    if (level === 6) {
      if (!shard && Math.abs(h.x - 320) < 20 && Math.abs(h.y - 188) < 34) {
        shard = true
        tear()
        beep(400, 990)
        $('#goal').textContent = '← Save your echo   /   Leave alone →'
        message('“You could still come back for me.”')
      }
      if (!shard) {
        const cy = 183 + Math.sin(t * 0.004) * 4
        g.fillStyle(0xffea91, 0.18).fillCircle(320, cy, 19)
        g.fillStyle(0xffdf71)
          .fillTriangle(310, cy, 320, cy - 14, 330, cy)
          .fillTriangle(310, cy, 320, cy + 14, 330, cy)
        g.fillStyle(0xffffff).fillTriangle(315, cy, 320, cy - 10, 320, cy + 5)
      }
      this.ghost.setPosition(40, 218).setVisible(true)
      if (shard) {
        g.lineStyle(2, 0xff92de).strokeEllipse(40, 206, 38, 48)
        if (Math.abs(h.x - 40) < 16 && Math.abs(h.y - 218) < 20) {
          finish(true)
          return
        }
      }
    }
    const open =
      level === 6
        ? shard
        : !echoRoom() ||
          (this.ghost.visible &&
            Math.abs(this.ghost.x - pad) < 19 &&
            Math.abs(this.ghost.y - (py - 12)) < 4)
    if (echoRoom()) {
      g.fillStyle(open ? 0x98ffeb : 0xff65ab).fillRect(pad - 19, py - 4, 38, 5)
      if (this.recording)
        g.fillStyle(0xff659e).fillRect(0, 318, (640 * this.clock) / 8000, 2)
    }
    const x = this.tiles[2].x + 99,
      y = this.tiles[2].y + 22
    const color = open ? 0x75fff2 : 0xff518e
    if (open && !this.ready && level === 2) beep(400, 1040)
    this.ready = open
    for (let j = 9; j > 0; j--)
      g.fillStyle(color, 0.045).fillEllipse(x, y - 24, 30 + j * 5, 46 + j * 5)
    g.fillStyle(0x1b163e, 0.97).fillEllipse(x, y - 25, 32, 50)
    g.lineStyle(3, color).strokeEllipse(
      x,
      y - 25,
      34 + Math.sin(t * 0.004) * 2,
      50,
    )
    g.lineStyle(1, 0xffffff, 0.85).strokeEllipse(x, y - 25, 29, 46)
    for (let j = 0; j < 14; j++)
      g.fillStyle(color, 0.8).fillRect(
        x + Math.sin(j * 5 + t * 0.002) * 23,
        y - ((t * 0.025 + j * 13) % 62),
        2,
        2,
      )
    g.fillStyle(color).fillRect(x - 22, y - 2, 44, 3)
    const sign = h.flipX ? 1 : -1
    for (let i = 0; i < 14; i++)
      g.fillStyle(0xff527c).fillRect(
        h.x + sign * (6 + i),
        h.y + 4 + Math.sin(i * 0.4 + t * 0.01) * 2,
        2,
        3,
      )
    if (Math.abs(h.x - x) < 17 && Math.abs(h.y - (y - 18)) < 25) {
      if (!open) {
        message(
          level === 6
            ? 'Collect the crystal first.'
            : 'Your echo needs to hold the switch.',
        )
        return
      }
      beep(420, 1400)
      if (level < 5) {
        if (level === 3) {
          remote?.close()
          channel?.close()
          channel = undefined
        }
        level++
        this.loadRoom()
      } else finish(false)
    }
  }
}
const boss = new Warden(
  (secret) => {
    keys.clear()
    jump = false
    if (secret) {
      finish(true, true)
      return
    }
    transfer = true
    level = 6
    $('#cross').hidden = false
    panel(
      'The window cracked.',
      '“I found a way out. Meet me on the other side.” Open the last room in a second window or stay here.',
      'Stay here',
    )
  },
  beep,
  reduced,
)
const id = params.get('remote')
const receiver = params.get('receiver')
if (receiver) consoleWindow(receiver)
else if (id) {
  document.body.classList.remove('intro')
  $('main').innerHTML =
    '<small>OUTSIDE.EXE / REMOTE</small><h2>Echo control</h2><button id="toggle">Record echo</button>'
  const bus = new BroadcastChannel(id)
  bus.onmessage = (e) =>
    ($('#toggle').textContent = String(e.data).replace('Q · ', ''))
  $('#toggle').onclick = () => bus.postMessage('toggle')
  bus.postMessage('ready')
} else
  new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: 640,
    height: 320,
    pixelArt: true,
    physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 780 } } },
    scene: Escape,
    banner: false,
  })
