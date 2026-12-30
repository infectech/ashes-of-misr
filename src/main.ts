import { setupDisplay } from './utils/Display'
import Phaser from 'phaser'
import { BootScene } from './scenes/BootScene'
import { TitleScene, ControlsScene } from './scenes/TitleScene'
import { ChroniclesScene } from './scenes/ChroniclesScene'
import { EndingScene } from './scenes/EndingScene'
import { GameScene } from './scenes/GameScene'
import { gravity, W, H, ink } from './config'
const game = new Phaser.Game({
  type: Phaser.CANVAS,
  parent: 'game',
  width: W,
  height: H,
  pixelArt: true,
  roundPixels: true,
  antialias: false,
  backgroundColor: ink,
  banner: false,
  audio: { noAudio: true },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: 'arcade', arcade: { gravity: { x: 0, y: gravity } } },
  scene: [BootScene, TitleScene, GameScene, ChroniclesScene, ControlsScene, EndingScene],
  input: { activePointers: 4 },
})

setupDisplay(game)
if (import.meta.env.DEV && location.search === '?test') Object.assign(window, { game })
