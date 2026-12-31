import { playScreen, toggleScreen } from '../utils/Display'
import { camera, image, vignette } from '../art/Finish'
import { banner } from '../art/World'
import Phaser from 'phaser'
import { gold, cream, bone } from '../config'
import { modes, state, persist, start } from '../state/GameState'
import { label } from '../art/Font'
import { sound, score, volume, unlockAudio } from '../utils/AudioSynth'
import { levels, roman } from '../levels/levelData'
import { camp } from './Camp'
import { serif } from './Story'
export function motes(s: Phaser.Scene, n = 48) {
  if (state.reducedMotion) return
  for (let i = 0; i < n; i++) {
    const x = Math.random() * 345,
      y = Math.random() * 210
    const m = s.add
      .rectangle(x, y, i % 8 ? 1 : 2, 1, i % 3 ? 0xf8a541 : 0xf75b28)
      .setDepth(75)
      .setAlpha(0.4 + Math.random() * 0.55)
      .setScrollFactor(0)
    s.tweens.add({
      targets: m,
      x: x - 45,
      y: y - 65,
      alpha: 0,
      delay: 0,
      duration: 3300 + Math.random() * 5200,
      repeat: -1,
      onRepeat: () => {
        m.setPosition(Math.random() * 350, 30 + Math.random() * 190)
      },
    })
  }
}
export function hotkeys(s: Phaser.Scene, handler: (key: string) => void) {
  const k = s.input.keyboard!
  const seen = new WeakSet<KeyboardEvent>()
  const event = (e: KeyboardEvent) => {
    if (!seen.has(e) && !e.repeat) {
      seen.add(e)
      handler(e.code)
    }
  }
  k.on('keydown', event)
  s.events.once('shutdown', () => k.off('keydown', event))
}
export function mute() {
  state.sound = !state.sound
  persist()
  volume()
  sound('chime')
}
export class TitleScene extends Phaser.Scene {
  constructor() {
    super('title')
  }
  create() {
    score('title')
    camera(this)
    image(this, 0, 0, 'title-art').setOrigin(0)
    vignette(this)
    banner(this, 288, -8, 0).setDepth(0)
    const hero = this.add.image(224, 71, 'hero0').setOrigin(0).setDepth(1)
    this.time.addEvent({
      delay: 130,
      loop: true,
      callback: () => hero.setTexture('hero' + (Math.floor(this.time.now / 130) % 8)),
    })
    motes(this, 72)
    const shimmer = this.add.rectangle(305, 60, 2, 100, 0xff9334, 0.08)
    this.tweens.add({ targets: shimmer, alpha: 0.25, yoyo: true, repeat: -1, duration: 660 })
    const light = this.add.circle(238, 78, 5, 0xffab35, 0.16)
    this.tweens.add({ targets: light, alpha: 0.45, yoyo: true, repeat: -1, duration: 470 })
    const x = 96
    const contents = this.add.container(0, 0).setDepth(100)
    let select = 0,
      mode = 'home'
    let choices: Phaser.GameObjects.Zone[] = []
    const open = (m: string, idx = 0) => {
      mode = m
      select = idx
      choices.forEach((z) => z.destroy())
      choices = []
      const rows =
        m === 'home'
          ? ['New Game', 'Continue', 'Chronicles', 'Level Select']
          : m === 'confirm'
            ? ['Keep save', 'Start over']
            : levels.map((l) => l.name).concat('Back')
      const cy = (i: number) =>
        m === 'home' ? 102 + i * 16 : m === 'confirm' ? 93 + i * 21 : 47 + i * 20
      const disabled = (i: number) => m === 'home' && i === 1 && !state.hasRun
      const draw = () => {
        contents.removeAll(true)
        const add = (obj: Phaser.GameObjects.GameObject) => contents.add(obj)
        if (m === 'home') {
          add(image(this, x, 6, 'seal').setOrigin(0.5, 0))
        } else if (m === 'confirm') {
          add(this.add.rectangle(x, 88, 179, 105, 0x100b14, 0.95))
          add(label(this, x, 49, 'New Game', gold, 2))
          add(label(this, x, 66, 'Replace your checkpoint?', cream))
          add(label(this, x, 77, 'Chronicles will be kept.', bone))
        } else {
          add(this.add.rectangle(x, 87, 174, 155, 0x12101a, 0.87))
          add(label(this, x, 19, 'Level select', gold, 3))
          add(this.add.rectangle(x, 34, 123, 1, 0x80442f))
        }
        rows.forEach((t, i) => {
          const y = cy(i),
            on = i === select
          const txt = label(
            this,
            x,
            y,
            m !== 'select' || i === 5 ? t : roman[i] + '   ' + t,
            on ? '#ffc65f' : bone,
            m === 'home' ? 2 : 1,
          )
          if (disabled(i)) txt.setAlpha(0.42)
          add(txt)
          if (on) {
            for (const dir of [-1, 1]) {
              const a = x + dir * (Math.ceil(txt.displayWidth / 2) + 8)
              add(this.add.rectangle(a, y + 3, 5, 1, 0xffb746))
              add(this.add.rectangle(a - dir, y + 3, 3, 3, 0xffb746))
              add(this.add.rectangle(a - dir * 2, y + 3, 1, 5, 0xffb746))
              add(this.add.rectangle(a + dir * 10, y + 3, 10, 1, 0x97502f))
            }
          } else if (m === 'select' && state.cleared.includes(i))
            add(this.add.rectangle(24, y + 3, 3, 3, 0xfeb347))
        })
      }
      draw()
      rows.forEach((_, i) => {
        const z = this.add.zone(x, cy(i) + 4, 150, 15).setDepth(119)
        choices.push(z)
        if (disabled(i)) return
        z.setInteractive({ useHandCursor: true })
        z.on('pointerover', () => {
          if (i !== select) {
            select = i
            draw()
          }
        })
        z.on('pointerdown', () => {
          select = i
          choose()
        })
      })
      redraw = draw
    }
    let redraw: () => void
    const choose = () => {
      if (mode === 'home' && select === 1 && !state.hasRun) return
      unlockAudio()
      sound('chime')
      const play = (chapter?: number) => {
        if (chapter !== undefined) start(chapter)
        playScreen()
        this.scene.start('game', {})
      }
      if (mode === 'home') {
        if (select === 0) {
          if (state.hasRun && (state.chapter !== 0 || state.checkpoint > 0 || !state.approach))
            open('confirm')
          else play(0)
        } else if (select === 1) play()
        else if (select === 2) this.scene.start('chronicles')
        else open('select', state.chapter)
      } else if (mode === 'confirm') {
        if (select === 0) open('home', 1)
        else play(0)
      } else if (select === 5) open('home', 3)
      else play(select)
    }
    open('home')
    if (document.fullscreenEnabled)
      this.add
        .image(261, 165, 'fullscreen')
        .setDepth(140)
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', toggleScreen)
    const audio = this.add
      .image(303, 165, state.sound ? 'on' : 'off')
      .setInteractive({ useHandCursor: true })
      .setDepth(140)
    const toggle = () => {
      mute()
      audio.setTexture(state.sound ? 'on' : 'off')
    }
    audio.on('pointerdown', toggle)
    const help = this.add
      .image(282, 165, 'help')
      .setDepth(140)
      .setInteractive({ useHandCursor: true })
    help.on('pointerdown', () => this.scene.start('controls'))
    let settings: ReturnType<typeof camp> | undefined
    const summary = () => `[T]  ${modes[state.difficulty]}  ·  Relics ${state.equipped.length}/2`
    const trial = serif(this, 96, 170, summary(), 15, '#ffce87').setDepth(140)
    const configure = () => {
      settings = camp(this, () => {
        settings = undefined
        trial.setText(summary())
      })
    }
    this.add
      .zone(96, 170, 130, 14)
      .setDepth(141)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', configure)
    hotkeys(this, (k) => {
      if (settings) return settings(k)
      if (k === 'KeyT') return configure()
      if (k === 'KeyM') toggle()
      else if (k === 'KeyH') this.scene.start('controls')
      else if (k === 'Escape' && mode !== 'home') open('home', mode === 'confirm' ? 0 : 3)
      else if (['Enter', 'Space', 'KeyJ', 'KeyZ'].includes(k)) choose()
      else if (['ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(k)) {
        const n = choices.length
        const delta = ['ArrowUp', 'KeyW'].includes(k) ? -1 : 1
        do {
          select = (select + n + delta) % n
        } while (mode === 'home' && !state.hasRun && select === 1)
        redraw()
        sound('nav')
      }
    })
  }
}
export const instructions = [
  'A / D     MOVE     W / SPACE     JUMP',
  'J / Z     SLASH     K / X     PARRY',
  'SHIFT / C     DASH     L     STAFF',
  'ESC   PAUSE     M   SOUND     F   FULLSCREEN',
]
export class ControlsScene extends Phaser.Scene {
  constructor() {
    super('controls')
  }
  create() {
    score('title')
    camera(this)
    image(this, 0, 0, 'title-art').setOrigin(0)
    vignette(this)
    this.add.rectangle(160, 90, 320, 180, 0x12101a, 0.87)
    label(this, 160, 24, 'Controls', gold, 3)
    instructions.forEach((t, i) => label(this, 160, 53 + i * 17, t, cream))
    label(this, 160, 119, 'I / III   S / Down   Hide / Brace', gold)
    label(this, 160, 134, 'E / Tap   Read scrolls and inspect relics', bone)
    label(this, 160, 154, '<   Back', gold)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.scene.start('title'))
    hotkeys(this, () => this.scene.start('title'))
  }
}
