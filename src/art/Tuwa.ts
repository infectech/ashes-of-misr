import Phaser from 'phaser'
import { Pixels, blend, rng } from './Pixels'
import { image, radial } from './Finish'
import type { Floor } from '../levels/levelData'

export function valleyBackdrop(s: Phaser.Scene) {
  if (!s.textures.exists('tuwa-sky')) {
    const p = new Pixels(640, 360),
      r = rng(307)
    for (let y = 0; y < 360; y++)
      p.rect(
        0,
        y,
        640,
        1,
        y < 150
          ? blend('#06080f', '#0e1424', y / 150)
          : blend('#0e1424', '#1d2838', (y - 150) / 210),
      )
    for (let i = 0; i < 220; i++) {
      const x = r() * 640,
        y = r() * 280
      p.dot(x, y, blend('#334052', '#d6dfeb', r() * 0.8))
      if (i % 31 === 0) {
        p.line(x - 2, y, x + 2, y, '#6c7c91')
        p.line(x, y - 2, x, y + 2, '#6c7c91')
      }
    }
    p.save(s, 'tuwa-sky')
    const h = new Pixels(256, 256)
    radial(h, 128, 128, 126, [
      [0, '#fff1d0bd'],
      [0.12, '#e8a84878'],
      [0.4, '#b85e2438'],
      [1, '#b85e2400'],
    ])
    h.save(s, 'tuwa-halo')
    const beacon = new Pixels(64, 64)
    radial(beacon, 32, 32, 31, [
      [0, '#e8a848b0'],
      [0.35, '#b85e2450'],
      [1, '#b85e2400'],
    ])
    beacon.line(32, 47, 30, 23, '#786343')
    beacon.line(31, 32, 23, 26, '#786343')
    beacon.poly([22, 34, 24, 20, 29, 29, 32, 16, 35, 28, 40, 22, 40, 34], '#e8a848')
    beacon.rect(30, 27, 4, 7, '#fff1d0')
    beacon.save(s, 'tuwa-beacon')
    for (let layer = 0; layer < 3; layer++) {
      const q = new Pixels(1000, 440),
        random = rng(900 + layer),
        points = [0, 440, 0, 180]
      for (let x = 0; x <= 1000; x += 22) points.push(x, 70 + random() * 155)
      points.push(1000, 440)
      q.poly(points, ['#0c101a', '#101623', '#161c29'][layer])
      for (let i = 4; i < points.length - 4; i += 2) {
        const x = points[i],
          y = points[i + 1]
        q.line(x, y, x + 8, y + 19, ['#202b3d', '#283447', '#303b4b'][layer])
        q.poly([x, y + 2, x - 16, y + 65, x + 5, y + 27], '#111520')
      }
      q.save(s, 'tuwa-ridge-' + layer)
    }
  }
  image(s, 0, 0, 'tuwa-sky').setOrigin(0).setScrollFactor(0).setDepth(-30)
  return [0, 1, 2].map((i) =>
    image(s, -30, 38 + i * 24, 'tuwa-ridge-' + i)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(-25 + i),
  )
}

export function basalt(s: Phaser.Scene, [x, y, w, weak]: Floor) {
  const key = 'tuwa-ledge-' + x + '-' + y
  if (!s.textures.exists(key)) {
    const p = new Pixels(w * 2, weak ? 30 : 100),
      r = rng(x * 19 + y)
    p.poly(
      [
        0,
        0,
        w * 2,
        0,
        w * 2 - 5,
        16,
        w * 1.7,
        26,
        w * 1.55,
        p.h - 12,
        w * 1.25,
        p.h - 5,
        w,
        38,
        w * 0.65,
        p.h,
        w * 0.4,
        38,
        8,
        23,
      ],
      '#14131a',
    )
    for (let i = 0; i < w * 3; i++) {
      const u = r() * w * 2,
        v = 4 + r() * (weak ? 13 : 26)
      p.rect(u, v, 1 + r() * 10, 1 + r() * 4, i % 3 ? '#20212c' : '#2a2d39')
    }
    for (let u = 0; u < w * 2; u++) {
      p.rect(u, 0, 1, 2, '#3a4659')
      p.dot(u, 2 + Math.floor(r() * 2), '#252c3c')
      if (y < 350) p.dot(u, 0, blend('#3a4659', '#e8a848', (350 - y) / 300))
    }
    for (let i = 0; i < w / 9; i++) {
      const u = r() * w * 2
      p.line(u, 5, u - 5, 17, '#0e111b')
      p.line(u - 5, 17, u + 2, 24, '#0e111b')
    }
    p.save(s, key)
  }
  return image(s, x + w / 2, y, key)
    .setOrigin(0.5, 0)
    .setDepth(4)
}
