import { Pixels, blend, rng } from './Pixels'
import { sky, column, skyline } from './World'
import { type, wings, radial } from './Finish'
import { ink } from '../config'
export function cover() {
  const p = sky(3, true),
    r = rng(34)
  const city = new Pixels(640, 360)
  skyline(city, 3)
  p.paint(city, 0, 4)
  for (let y = 246; y < 330; y++) {
    p.rect(0, y, 640, 1, blend('#6c2930', '#160e19', (y - 246) / 72))
    for (let i = 0; i < 40; i++) {
      const x = Math.round(r() * 640)
      p.rect(
        x,
        y,
        r() * 21,
        1,
        Math.abs(x - 464) < 45 * r() ? '#d06737' : r() > 0.65 ? '#301726' : '#5a2429',
      )
    }
  }
  const g = p.c.createLinearGradient(0, 0, 640, 0)
  g.addColorStop(0, '#090811fb')
  g.addColorStop(0.29, '#100c17f7')
  g.addColorStop(0.51, '#160e1aca')
  g.addColorStop(0.68, '#240f1800')
  p.c.fillStyle = g
  p.c.fillRect(0, 0, 640, 360)
  column(p, 3, 50, 313)
  column(p, 636, 49, 288)
  for (let i = 0; i < 8; i++) {
    const x = 450 - i * 27,
      y = 265 + i * 11
    p.rect(x, y, 640 - x, 100, ink)
    for (let u = x; u < 640;) {
      const w = 12 + Math.floor(r() * 45)
      p.poly(
        [u, y + 3, u + 4, y, u + w, y, u + w - 3, y + 7, u + 1, y + 10],
        i < 3 ? '#41212a' : '#211522',
      )
      p.rect(u + 3, y, w - 4, 1, i < 2 ? '#cd6231' : '#65302a')
      for (let j = 0; j < 12; j++) p.rect(u + r() * w, y + r() * 10, 2 + r() * 4, 1, ink)
      u += w + 1
    }
  }
  for (let i = 0; i < 90; i++) {
    const x = r() * 640,
      y = 311 + r() * 50
    p.rect(x, y, 1 + r() * 23, 1, '#241520')
  }
  for (let i = 0; i < 10; i++) {
    const x = 388 + r() * 158,
      y = 60 + r() * 88
    p.line(x - 4, y - 2, x, y + 1, ink)
    p.line(x, y + 1, x + 4, y - 2, ink)
  }
  radial(p, 184, 119, 165, [
    [0, '#0907109b'],
    [1, '#08071200'],
  ])
  return p
}
export function logotype() {
  const p = new Pixels(330, 194)
  const top = type('ASHES', 74, 4, '#fff2ce', '#c19257', true, true),
    bottom = type('MISR', 80, 6, '#fff2ce', '#c19257', true, true),
    of = type('OF', 20, 4, '#ffe7ac', '#e3ab63', true)
  wings(p, 165, 8, 52)
  p.paint(top, (330 - top.w) / 2, 30)
  p.paint(bottom, (330 - bottom.w) / 2, 113)
  p.paint(of, (330 - of.w) / 2, 91)
  for (const d of [-1, 1])
    for (let i = 0; i < 104; i++) p.dot(165 + d * (24 + i), 99, blend('#d59c59', '#4f2e24', i / 103))
  return p
}
