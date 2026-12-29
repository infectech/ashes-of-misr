import { state } from '../state/GameState'
const tones = {
  slash: [440, 74, 0.13],
  parry: [1480, 670, 0.34],
  hit: [133, 28, 0.21],
  step: [86, 47, 0.05],
  dash: [243, 32, 0.19],
  jump: [140, 280, 0.09],
  chime: [570, 860, 0.15],
  pulse: [266, 990, 0.46],
  thunder: [79, 22, 1.2],
  wind: [330, 160, 2.5],
}
let context: AudioContext | undefined
export function sound(id: keyof typeof tones) {
  if (!state.sound) return
  try {
    if (!context && !navigator.userActivation?.hasBeenActive) return
    const c = (context ??= new AudioContext())
    if (c.state === 'suspended') void c.resume()
    const [a, b, d] = tones[id],
      t = c.currentTime,
      g = c.createGain(),
      noise = ['wind', 'thunder', 'dash', 'slash', 'step'].includes(id)
    g.connect(c.destination)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(
      id === 'wind' ? 0.045 : noise ? 0.16 : 0.065,
      t + (id === 'wind' ? 0.75 : 0.006),
    )
    g.gain.exponentialRampToValueAtTime(0.0001, t + d)
    if (noise) {
      const buf = c.createBuffer(1, Math.ceil(c.sampleRate * d), c.sampleRate),
        data = buf.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      const n = c.createBufferSource(),
        f = c.createBiquadFilter()
      f.type = 'lowpass'
      f.frequency.setValueAtTime(a * 3, t)
      f.frequency.exponentialRampToValueAtTime(b, t + d)
      n.buffer = buf
      n.connect(f).connect(g)
      n.start()
    } else {
      const o = c.createOscillator()
      o.type = id === 'parry' ? 'square' : 'triangle'
      o.frequency.setValueAtTime(a, t)
      o.frequency.exponentialRampToValueAtTime(b, t + d)
      o.connect(g)
      o.start()
      o.stop(t + d)
    }
  } catch {
    /* Audio is optional. */
  }
}
