import Phaser from 'phaser'
export function rng(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
export function blend(a: string, b: string, f: number) {
  f = Math.max(0, Math.min(1, f))
  return (
    '#' +
    [1, 3, 5]
      .map((i) =>
        Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - f) + parseInt(b.slice(i, i + 2), 16) * f)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  )
}
export class Pixels {
  c: CanvasRenderingContext2D
  constructor(
    public w: number,
    public h: number,
  ) {
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    this.c = canvas.getContext('2d', { willReadFrequently: true })!
    this.c.imageSmoothingEnabled = false
  }
  rect(x: number, y: number, w: number, h: number, col: string) {
    this.c.fillStyle = col
    this.c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
  }
  dot(x: number, y: number, col: string) {
    this.rect(x, y, 1, 1, col)
  }
  line(x: number, y: number, u: number, v: number, col: string) {
    const n = Math.max(1, Math.abs(u - x), Math.abs(v - y))
    for (let i = 0; i <= n; i++) this.dot(x + ((u - x) * i) / n, y + ((v - y) * i) / n, col)
  }
  poly(a: number[], col: string) {
    const ys = a.filter((_, i) => i % 2)
    for (let y = Math.min(...ys); y < Math.max(...ys); y++) {
      const xs: number[] = []
      for (let i = 0; i < a.length; i += 2) {
        const j = (i + 2) % a.length
        if (a[i + 1] > y != a[j + 1] > y)
          xs.push(a[i] + ((y - a[i + 1]) * (a[j] - a[i])) / (a[j + 1] - a[i + 1]))
      }
      xs.sort((a, b) => a - b)
      for (let i = 0; i < xs.length; i += 2)
        this.rect(Math.round(xs[i]), y, Math.round(xs[i + 1]) - Math.round(xs[i]), 1, col)
    }
  }
  disc(x: number, y: number, r: number, col: string) {
    for (let i = -r; i <= r; i++) {
      const k = Math.round(Math.sqrt(r * r - i * i))
      this.rect(x - k, y + i, 2 * k + 1, 1, col)
    }
  }
  paint(p: Pixels, x: number, y: number) {
    this.c.drawImage(p.c.canvas, Math.round(x), Math.round(y))
  }
  save(s: Phaser.Scene, key: string) {
    if (!s.textures.exists(key)) s.textures.addCanvas(key, this.c.canvas)
    return key
  }
}
