export type Kind = 'spearman' | 'sorcerer' | 'raider' | 'champion'
export type Floor = [left: number, top: number, width: number, crumble?: boolean]
export interface Level {
  name: string
  place: string
  sky: string[]
  floors: Floor[]
  enemies: [Kind, number, number][]
  captions: [number, string][]
  lore: string
  width: number
  height: number
  spawn: number
  exit: number
  gates: number[]
}
export const court: Level = {
  name: 'The Court of Iron',
  place: 'Egypt and the Signs',
  sky: ['#2b1629', '#aa2f36', '#ff9940'],
  width: 1430,
  height: 180,
  spawn: 140,
  exit: 140,
  floors: [
    [0, 140, 295],
    [324, 127, 65, true],
    [418, 138, 248],
    [691, 120, 76],
    [791, 105, 63, true],
    [870, 130, 198],
    [1095, 140, 335],
  ],
  enemies: [
    ['spearman', 185, 140],
    ['sorcerer', 562, 138],
    ['spearman', 938, 130],
    ['champion', 1342, 140],
  ],
  gates: [635],
  captions: [
    [61, 'The court fell silent.\nEven the stones bore witness.'],
    [422, 'What seemed alive upon the stones\nwas only shadow before the light.'],
    [1096, 'Before the signs, the proud still knelt\nonly to a crown of iron.'],
  ],
  lore: 'The court summoned its finest sorcerers.\nWhen the truth appeared, their illusion fell.\nThey bowed in faith despite the threats.',
}
export const levels: Level[] = [
  {
    name: 'The Reed Basket',
    place: 'The Nile at Dawn',
    sky: ['#19253b', '#477578', '#ffb96b'],
    width: 915,
    height: 180,
    spawn: 139,
    exit: 128,
    floors: [
      [0, 139, 192],
      [220, 118, 66],
      [311, 135, 172],
      [510, 110, 65],
      [602, 128, 99],
      [736, 128, 179],
    ],
    gates: [],
    enemies: [],
    captions: [
      [16, 'A basket drifted among the reeds.\nThe river carried a mother’s trust.'],
      [136, 'Barges patrol the river.\nWait for the spears to pass.'],
    ],
    lore: 'A mother entrusted her child to the river.\nThe water carried him to the very house\nwhose ruler had ordered his death.',
  },
  {
    name: 'The Exile',
    place: 'Canyons of Madyan',
    sky: ['#442537', '#be5736', '#ffd580'],
    width: 864,
    height: 180,
    spawn: 130,
    exit: 76,
    floors: [
      [0, 130, 268],
      [297, 103, 92],
      [418, 138, 236],
      [654, 76, 210],
    ],
    gates: [],
    enemies: [
      ['raider', 166, 130],
      ['raider', 784, 76],
    ],
    captions: [
      [20, 'Beyond the city lay a road to Madyan.'],
      [422, 'Push the stone toward the ledge.\nClimb it to reach the well.'],
    ],
    lore: 'In exile, beside the well of Madyan,\na stranger helped two women draw water.\nHe asked for nothing in return.',
  },
  {
    name: 'The Sacred Valley',
    place: 'Tuwa at Night',
    sky: ['#10112b', '#243769', '#ae7547'],
    width: 786,
    height: 471,
    spawn: 437,
    exit: 100,
    floors: [
      [0, 437, 125],
      [147, 400, 62],
      [231, 361, 52],
      [306, 322, 64],
      [390, 286, 55],
      [465, 249, 55],
      [543, 211, 56],
      [613, 174, 55],
      [534, 139, 55],
      [627, 100, 159],
    ],
    gates: [729],
    enemies: [],
    captions: [
      [15, 'A distant fire shone through the night.'],
      [303, 'A relic of light awakens.\nPress L to send out a pulse.'],
    ],
    lore: 'A fire appeared on the mountainside.\nIn the sacred valley of Tuwa,\na call broke the stillness of night.',
  },
  court,
  {
    name: 'The Parted Sea',
    place: 'The Final Crossing',
    sky: ['#192338', '#32667c', '#ffd987'],
    width: 1350,
    height: 180,
    spawn: 141,
    exit: 130,
    floors: [
      [0, 141, 206],
      [243, 132, 125],
      [406, 140, 140],
      [578, 123, 102],
      [712, 136, 134],
      [888, 121, 138],
      [1058, 138, 104],
      [1195, 130, 155],
    ],
    enemies: [],
    gates: [],
    captions: [
      [26, 'Run. The chariots draw near.'],
      [824, 'The sea stood like mountains on either side.'],
    ],
    lore: 'A dry path ran between walls of water.\nThe pursuing host was swallowed by the sea.\nThose who crossed awoke to freedom.',
  },
]
export const roman = ['I', 'II', 'III', 'IV', 'V']
