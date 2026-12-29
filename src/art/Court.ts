import Phaser from 'phaser'
import { Pixels, blend, rng } from './Pixels'
import { image } from './Finish'
import { column, skyline, banner } from './World'
import { iron } from '../levels/levelData'

export function courtBackdrop(s: Phaser.Scene) {
  for (let i = 0; i < 3; i++) {
    const key = `iron-sky-${i}`
    if (!s.textures.exists(key)) {
      const p = new Pixels(640, 360),
        colors = iron.skies[i],
        r = rng(94)
      for (let y = 0; y < 360; y++) {
        const k = (y / 359) * 2
        p.rect(
          0,
          y,
          640,
          1,
          blend(colors[Math.floor(Math.min(k, 1))], colors[k < 1 ? 1 : 2], k < 1 ? k : k - 1),
        )
      }
      // Fractures, not celestial figures: nine wounds in the blood sky.
      for (let j = 0; j < 9; j++) {
        let x = 30 + j * 73,
          y = 10 + r() * 25
        for (let k = 0; k < 5; k++) {
          const nx = x + r() * 19 - 13,
            ny = y + 6 + r() * 13
          p.line(x, y, nx, ny, i === 2 ? '#4e3032' : '#af5c49')
          x = nx
          y = ny
        }
      }
      p.save(s, key)
    }
  }
  const skies = [0, 1, 2].map((i) =>
    image(s, 0, 0, `iron-sky-${i}`)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(-20 + i)
      .setAlpha(i ? 0 : 1),
  )
  if (!s.textures.exists('iron-far')) {
    const far = new Pixels(1800, 360),
      near = new Pixels(3600, 360)
    skyline(far, 3)
    far.rect(0, 255, far.w, 30, '#54272c')
    for (let x = 0; x < far.w; x += 17) far.rect(x, 261 + (x % 7), 11, 1, '#803536')
    for (let x = 70; x < near.w; x += 260) {
      column(near, x, 49, 280)
      near.rect(x - 100, 0, 200, 15, '#24171d')
      near.rect(x - 95, 15, 190, 2, '#795035')
    }
    // Bronze entrance doors and a colossal, empty throne-end architecture.
    for (const x of [4, 108]) {
      near.rect(x, 45, 72, 235, '#271c1c')
      for (let u = 0; u < 72; u += 9) {
        near.rect(x + u, 45, 2, 235, '#765038')
        for (let y = 65; y < 270; y += 24) near.disc(x + u + 4, y, 1, '#bd8a4b')
      }
    }
    far.save(s, 'iron-far')
    near.save(s, 'iron-near')
  }
  image(s, 0, 0, 'iron-far')
    .setOrigin(0)
    .setScrollFactor(0.22, 0)
    .setDepth(-15)
    .setAlpha(0.65)
    .setName('iron-distance')
  image(s, 0, 0, 'iron-near').setOrigin(0).setScrollFactor(0.67, 0).setDepth(-7)
  for (let x = 130; x < 1780; x += 130) banner(s, x, 0, 0.67)
  return skies
}
