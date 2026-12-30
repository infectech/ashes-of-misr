import { state } from '../state/GameState'
type Track = 'title' | 'boss' | number | null
type Cue =
  | 'hooves'
  | 'seaStep'
  | 'seaCrash'
  | 'slash'
  | 'lunge'
  | 'parry'
  | 'step'
  | 'jump'
  | 'dash'
  | 'hit'
  | 'hurt'
  | 'serpent'
  | 'chime'
  | 'nav'
  | 'pulse'
  | 'thunder'
  | 'water'
  | 'splash'
  | 'alarm'
  | 'volley'
  | 'wind'
  | 'canyon'
  | 'crickets'
  | 'scrape'
  | 'rockfall'
  | 'fallen'
  | 'victory'
// Original cues. Each bar contains eight subdivisions. Negative space between
// attacks leaves the parry transient audible, especially on phone speakers.
interface Theme {
  bpm: number
  root: number
  bass: number[]
  voice: number[]
  beats: string
  air?: boolean
}
const themes: Record<string, Theme> = {
  title: {
    bpm: 60,
    root: 38,
    bass: [0, 1, 5, 0],
    voice: [12, 19, 20, 16, 17, 13, 12, 7],
    beats: 'D.......',
    air: true,
  },
  0: {
    bpm: 76,
    root: 43,
    bass: [0, 5, 3, 7],
    voice: [19, 15, 17, 14, 10, 12, 19, 22],
    beats: 'D....s..',
    air: true,
  },
  1: {
    bpm: 88,
    root: 40,
    bass: [0, 0, 5, 1],
    voice: [12, 13, 19, 20, 17, 16, 13, 7],
    beats: 'D..s.d.s',
  },
  2: {
    bpm: 53,
    root: 41,
    bass: [0, 7, 2, 0],
    voice: [24, 19, 14, 17, 21, 26, 19, 12],
    beats: '........',
    air: true,
  },
  3: {
    bpm: 92,
    root: 36,
    bass: [0, 1, 0, -2],
    voice: [12, 19, 13, 12, 20, 17, 13, 10],
    beats: 'D..dS.d.',
  },
  4: {
    bpm: 124,
    root: 38,
    bass: [0, 3, 5, 7],
    voice: [7, 12, 14, 15, 19, 22, 17, 14],
    beats: 'D.sdD.ss',
    air: true,
  },
  boss: {
    bpm: 138,
    root: 35,
    bass: [0, 1, 5, 0],
    voice: [12, 13, 7, 12, 18, 19, 16, 13],
    beats: 'DdsD.Sds',
  },
}
const hz = (n: number) => 440 * 2 ** ((n - 69) / 12)
let active: Track = 'title',
  hidden = false,
  paused = false
class Mixer {
  c = new AudioContext()
  main = this.c.createGain()
  music = this.c.createGain()
  fx = this.c.createGain()
  noise = this.c.createBuffer(1, this.c.sampleRate * 4, this.c.sampleRate)
  mountainWind = this.c.createGain()
  mountainHum = this.c.createGain()
  band = this.c.createGain()
  next = 0
  step = 0
  constructor() {
    const c = this.c,
      limiter = c.createDynamicsCompressor()
    limiter.threshold.value = -13
    limiter.ratio.value = 5
    limiter.attack.value = 0.004
    limiter.release.value = 0.2
    this.main.connect(limiter).connect(c.destination)
    this.music.connect(this.main)
    this.fx.connect(this.main)
    const delay = c.createDelay(),
      echo = c.createGain(),
      low = c.createBiquadFilter()
    low.frequency.value = 1800
    delay.delayTime.value = 0.31
    echo.gain.value = 0.23
    this.music.connect(delay).connect(low).connect(echo)
    echo.connect(delay)
    echo.connect(this.main)
    const samples = this.noise.getChannelData(0)
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
    const wind = c.createBufferSource(),
      filter = c.createBiquadFilter(),
      hum = c.createOscillator()
    wind.buffer = this.noise
    wind.loop = true
    filter.type = 'lowpass'
    filter.frequency.value = 430
    wind.connect(filter).connect(this.mountainWind).connect(this.main)
    hum.frequency.value = 62
    hum.connect(this.mountainHum).connect(this.main)
    this.mountainWind.gain.value = this.mountainHum.gain.value = 0
    wind.start()
    hum.start()
    this.mountain()
    this.main.gain.value = 0
    this.mix()
    this.switch()
    window.setInterval(() => this.schedule(), 60)
  }
  mix() {
    this.main.gain.setTargetAtTime(hidden || !state.sound ? 0 : 0.82, this.c.currentTime, 0.012)
    this.music.gain.setTargetAtTime(paused ? 0.15 : 0.6, this.c.currentTime, 0.09)
    this.mountain()
  }
  mountain() {
    this.mountainWind.gain.setTargetAtTime(
      paused ? 0 : (mountainAir?.wind ?? 0),
      this.c.currentTime,
      0.18,
    )
    this.mountainHum.gain.setTargetAtTime(
      paused ? 0 : (mountainAir?.hum ?? 0),
      this.c.currentTime,
      0.3,
    )
  }
  switch() {
    const c = this.c,
      old = this.band
    old.gain.setTargetAtTime(0, c.currentTime, 0.09)
    window.setTimeout(() => old.disconnect(), 720)
    this.band = c.createGain()
    this.band.connect(this.music)
    this.step = 0
    this.next = c.currentTime + 0.028
    this.schedule()
  }
  env(bus: GainNode, t: number, v: number, d: number, rise: number) {
    const g = this.c.createGain()
    g.connect(bus)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(v, t + rise)
    g.gain.exponentialRampToValueAtTime(0.00001, t + d)
    return g
  }
  tone(
    bus: GainNode,
    t: number,
    f: number,
    v: number,
    d: number,
    end = f,
    wave: OscillatorType = 'sine',
    attack = 0.006,
  ) {
    const o = this.c.createOscillator()
    o.type = wave
    o.frequency.setValueAtTime(f, t)
    o.frequency.exponentialRampToValueAtTime(end, t + d * 0.78)
    o.connect(this.env(bus, t, v, d, attack))
    o.start(t)
    o.stop(t + d + 0.01)
  }
  air(bus: GainNode, t: number, f: number, end: number, v: number, d: number, rise = 0.008) {
    const src = this.c.createBufferSource(),
      filter = this.c.createBiquadFilter()
    src.buffer = this.noise
    src.loop = true
    filter.type = 'bandpass'
    filter.Q.value = 0.85
    filter.frequency.setValueAtTime(f, t)
    filter.frequency.exponentialRampToValueAtTime(end, t + d)
    src.connect(filter).connect(this.env(bus, t, v, d, rise))
    src.start(t, Math.random() * 3)
    src.stop(t + d)
  }
  schedule() {
    if (active === null || !state.sound || hidden || this.c.state !== 'running') return
    const theme = themes[active],
      now = this.c.currentTime,
      b = this.band,
      unit = 30 / theme.bpm
    if (this.next < now) this.next = now + 0.01
    while (this.next < now + 0.19) {
      const t = this.next,
        i = this.step % 8,
        bar = Math.floor(this.step / 8) % 8,
        f = hz(theme.root + theme.bass[bar % 4])
      if (!i) {
        this.tone(b, t, f, 0.14, unit * 12, f * 0.997, 'triangle', unit * 0.58)
        this.tone(b, t, f * 1.5, 0.082, unit * 11, f * 1.501, 'sine', unit * 1.5)
        this.tone(b, t, f * 2, 0.043, unit * 9, f * 2.008, 'sine', unit)
      }
      const beat = theme.beats[i]
      if (beat === 'D' || beat === 'd') {
        this.tone(b, t, beat === 'D' ? 125 : 167, beat === 'D' ? 0.25 : 0.11, 0.5, 51)
        this.air(b, t, 570, 120, 0.12, 0.15)
      } else if (beat !== '.')
        this.air(b, t, beat === 'S' ? 1650 : 4800, 700, beat === 'S' ? 0.14 : 0.055, 0.22)
      const index = [0, 3, 5, 7].indexOf(i)
      if (index >= 0 && (i !== 7 || bar % 2) && (i !== 5 || theme.bpm > 80 || bar % 2)) {
        const n = theme.voice[(2 * bar + index + (bar >= 4 ? 3 : 0)) % 8],
          freq = hz(theme.root + n + (bar === 7 && i === 7 ? 12 : 0))
        this.tone(b, t, freq, 0.118, unit * 3.2, freq * 0.998, 'triangle')
        this.tone(b, t, freq * 2.007, 0.042, unit * 1.7)
        this.tone(b, t, freq * 3.01, 0.022, 0.18)
        if (theme.air && i === 3) {
          this.tone(b, t + 0.045, freq * 2, 0.071, unit * 5.4, freq * 2.01, 'sine', 0.24)
          this.air(b, t, freq * 3, 1000, 0.035, unit * 3, 0.2)
        }
      }
      this.step++
      this.next += unit
    }
  }
  play(id: Cue, combo: number) {
    const bus = this.fx,
      t = this.c.currentTime + 0.003,
      pitch = 0.96 + Math.random() * 0.08
    const strike = (f: number, v: number, d: number, end = f, delay = 0) =>
      this.tone(bus, t + delay, f, v, d, end)
    const hiss = (f: number, end: number, v: number, d: number, rise = 0.007) =>
      this.air(bus, t, f, end, v, d, rise)
    switch (id) {
      case 'hooves':
        this.air(this.band, t, 420, 95, 0.14 * combo, 0.13)
        this.tone(this.band, t, 93, 0.09 * combo, 0.11, 43)
        this.air(this.band, t + 0.13, 610, 140, 0.1 * combo, 0.1)
        break
      case 'seaStep':
        hiss(1900, 410, 0.08, 0.18)
        break
      case 'seaCrash':
        hiss(580, 58, 0.75, 2.0, 0.06)
        hiss(3100, 200, 0.38, 1.6, 0.15)
        strike(66, 0.35, 1.8, 29)
        break
      case 'alarm':
        for (const [f, v] of [
          [369, 0.18],
          [738, 0.085],
          [1107, 0.05],
        ]) {
          strike(f, v, 0.23, f * 1.04)
          strike(f * 1.19, v, 0.38, f * 1.21, 0.13)
        }
        break
      case 'volley':
        hiss(4600, 400, 0.28, 0.25)
        strike(782, 0.06, 0.17, 114)
        break
      case 'splash':
        hiss(860, 190, 0.53, 0.86, 0.04)
        hiss(4100, 600, 0.32, 0.57, 0.14)
        strike(135, 0.14, 0.31, 53)
        break
      case 'water':
        hiss(790, 230, 0.088 * combo, 3.8, 0.9)
        hiss(1490, 580, 0.034 * combo, 2.6, 0.55)
        this.tone(bus, t, 72, 0.035 * combo, 4.6, 68, 'sine', 1.1)
        for (let i = 0; i < 4; i++)
          strike(320 + Math.random() * 225, 0.015 * combo, 0.18, 670, 0.3 + i * 0.39)
        break
      case 'slash':
      case 'lunge': {
        const k = (id === 'lunge' ? 0.66 : [1, 1, 1.3, 0.77][combo]) * pitch
        hiss(3700 * k, 320, 0.4, 0.25, 0.043)
        strike(540 * k, 0.07, 0.16, 85)
        if (combo === 3) strike(116, 0.23, 0.28, 42)
        break
      }
      case 'parry':
        hiss(5100, 1200, 0.34, 0.13)
        ;[805, 1219, 2197, 3150].forEach((f, i) =>
          strike(f, 0.16 / (1 + i * 0.7), 0.84 - i * 0.13, f * 0.997, 0.004 * i),
        )
        strike(180, 0.23, 0.17, 59)
        break
      case 'step':
        hiss(980 * pitch, 190, 0.16, 0.115)
        strike(105 * pitch, 0.066, 0.09, 51)
        break
      case 'jump':
        hiss(340, 1700, 0.21, 0.27)
        strike(131, 0.08, 0.18, 230)
        break
      case 'dash':
        hiss(1900, 125, 0.45, 0.42, 0.044)
        strike(146, 0.11, 0.28, 42)
        break
      case 'hit':
      case 'hurt':
        strike(id === 'hurt' ? 122 : 184, 0.37, 0.3, 43)
        hiss(2640, 175, 0.41, 0.19)
        strike(79, 0.19, 0.37, 52, 0.024)
        if (id === 'hurt') strike(91, 0.16, 0.48, 32, 0.09)
        break
      case 'serpent':
        hiss(4700, 1550, 0.21, 0.63, 0.087)
        strike(264, 0.08, 0.43, 99)
        break
      case 'nav':
        strike(516, 0.11, 0.135, 435)
        strike(1031, 0.04, 0.085)
        break
      case 'chime':
      case 'pulse':
      case 'victory': {
        const notes =
          id === 'pulse'
            ? [330, 659, 988, 1320]
            : id === 'victory'
              ? [294, 440, 587, 740, 880]
              : [440, 660]
        notes.forEach((f, i) => {
          const offset = i * (id === 'victory' ? 0.14 : 0.052)
          strike(f, 0.125, 1, f, offset)
          strike(f * 2.01, 0.037, 0.57, f * 2, offset)
        })
        if (id === 'pulse') hiss(460, 4200, 0.22, 0.86, 0.1)
        break
      }
      case 'fallen':
        strike(147, 0.21, 2.3, 55)
        strike(220, 0.16, 1.6, 73, 0.22)
        hiss(540, 70, 0.22, 1.9)
        break
      case 'thunder':
        hiss(260, 52, 0.58, 2.6, 0.08)
        strike(69, 0.21, 1.5, 31)
        strike(94, 0.11, 1.1, 35, 0.32)
        break
      case 'canyon':
        this.air(this.band, t, 230 * pitch, 108, 0.44 * combo, 5.5, 1.7)
        this.air(this.band, t, 470, 820 * pitch, 0.14 * combo, 4, 1.2)
        this.tone(this.band, t, 95 * pitch, 0.073 * combo, 5, 82, 'sine', 1.2)
        break
      case 'crickets':
        this.air(this.band, t, 830, 510, 0.07, 4, 1.1)
        for (let i = 0; i < 5; i++)
          this.tone(
            this.band,
            t + i * 0.083,
            4050 * pitch,
            0.016,
            0.077,
            4260 * pitch,
            'sine',
            0.016,
          )
        break
      case 'scrape':
        hiss(590 * pitch, 105, 0.36, 0.37, 0.08)
        hiss(2420, 520, 0.13, 0.28)
        strike(86 * pitch, 0.12, 0.29, 49)
        break
      case 'rockfall':
        hiss(360, 72, 0.49, 0.81)
        for (let i = 0; i < 5; i++) strike(105 + Math.random() * 65, 0.11, 0.19, 42, i * 0.049)
        break
      case 'wind':
        hiss(380 * pitch, 900, 0.09 * combo, 3.8, 1.15)
        hiss(900, 240, 0.057 * combo, 3.3, 0.86)
        break
    }
  }
}
let mountainAir: { wind: number; hum: number } | null = null
export function mountain(value: typeof mountainAir) {
  mountainAir = value
  mixer?.mountain()
}
let mixer: Mixer | undefined
export function unlockAudio() {
  if (!state.sound || hidden || !window.AudioContext) return
  try {
    mixer ??= new Mixer()
    if (mixer.c.state === 'suspended') void mixer.c.resume().catch(() => {})
  } catch {
    /* Silent fallback for restricted browsers. */
  }
}
export function volume() {
  if (state.sound) unlockAudio()
  mixer?.mix()
}
export function quiet(value: boolean) {
  hidden = value
  mixer?.mix()
}
export function duck(value: boolean) {
  paused = value
  mixer?.mix()
}
export function score(track: Track) {
  if (active === track) return
  active = track
  mixer?.switch()
}
export function sound(id: Cue, combo = 1) {
  if (state.sound && !hidden) mixer?.play(id, combo)
}
window.addEventListener('pointerdown', unlockAudio, true)
window.addEventListener('touchend', unlockAudio, true)
window.addEventListener('keydown', unlockAudio, true)
