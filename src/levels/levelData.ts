export type Kind = 'spearman' | 'sorcerer' | 'raider' | 'hound' | 'champion'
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
// The map uses design units: 1,600 world units = 3,200 native pixels.
export const nile = {
  checkpoints: [400, 900, 1350],
  reeds: [100, 267, 451, 564, 795, 942, 1125, 1295, 1385],
  cover: [500, 847, 1009, 1149, 1316],
  patrols: [
    [640, 155, 0],
    [1050, 85, 1.7],
    [1188, 98, 4.2],
  ],
  watches: [
    [1028, 39],
    [1214, 29],
  ],
  chest: {
    x: 692,
    name: 'Woven Pitch-Sealed Chest',
    text: 'Tarred against the Nile’s chill, carrying a weight heavier than gold.',
  },
  title: 'I. The Reed Basket',
}
export const river: Level = {
  name: 'The Reed Basket',
  place: 'The Nile at Dawn',
  sky: ['#0a0d14', '#1a2430', '#3d4a52', '#9c7a4c'],
  width: 1600,
  height: 180,
  spawn: 136,
  exit: 92,
  floors: [
    [0, 136, 176],
    [207, 119, 98],
    [334, 135, 66],
    [400, 135, 109],
    [542, 119, 69],
    [644, 133, 99],
    [772, 123, 91],
    [900, 125, 87],
    [1006, 95, 64],
    [1093, 113, 64],
    [1180, 82, 53, true],
    [1252, 105, 76],
    [1350, 129, 99],
    [1449, 123, 21],
    [1470, 117, 21],
    [1491, 111, 21],
    [1512, 105, 21],
    [1533, 99, 21],
    [1554, 93, 46],
  ],
  enemies: [],
  gates: [],
  captions: [
    [
      0,
      'A decree carved in bronze left no cradle safe. So a mother entrusted her fear to the current.',
    ],
    [900, 'He searched every house for a threat, blind to the reeds brushing his own stone steps.'],
    [
      1440,
      "The river delivered him straight into the enemy's hall—where no hand dared strike him.",
    ],
  ],
  lore: 'In the dark dawn of Misr, Pharaoh ruled through terror, ordering the death of every newborn son of Bani Israel. Guided by divine reassurance, a mother laid her infant in a sealed chest and surrendered him to the Nile. While guards patrolled the banks with torches, his sister followed silently through the reeds. By a paradox only Providence could author, the water carried the child directly to the palace of the tyrant—where mercy overcame fear, and he was spared under the very roof that sought his end.',
}
// Two native pixels per world unit, as on the Nile.
export const madyan = {
  title: 'II. The Exile',
  // Zone boundaries, like all geometry here, use half-resolution design units.
  zones: [
    { name: 'The Eastern Flight', from: 0, to: 450 },
    { name: 'Wind-Carved Ravine', from: 450, to: 1000 },
    { name: 'The Stone Well', from: 1000, to: 1450 },
    { name: 'Oasis Under Stars', from: 1450, to: 1800 },
  ],
  dusk: ['#0f111c', '#292638', '#6e4e44'],
  checkpoints: [450, 1000, 1450],
  exposed: [
    [219, 409],
    [565, 702],
    [763, 905],
  ],
  well: {
    x: 1190,
    y: 135,
    name: 'The Heavy Well-Stone',
    text: 'Worn smooth by generations of hands, yet too heavy for the weak to stir alone.',
  },
  gate: 1360,
  camp: 1692,
}
export const exile: Level = {
  name: 'The Exile',
  place: 'The Canyons of Madyan',
  sky: ['#2b211a', '#7a5333', '#c28e54'],
  width: 1800,
  height: 180,
  spawn: 135,
  exit: 135,
  floors: [
    [0, 135, 246],
    [278, 117, 70],
    [382, 135, 68],
    [450, 135, 133],
    [608, 112, 44, true],
    [677, 89, 105],
    [809, 109, 44, true],
    [879, 135, 121],
    [1000, 135, 450],
    [1450, 135, 350],
  ],
  gates: [],
  enemies: [
    ['raider', 182, 135],
    ['hound', 558, 135],
    ['raider', 758, 89],
    ['hound', 978, 135],
  ],
  captions: [
    [
      0,
      'Behind him stood the gates of bronze. Ahead, only sand, silence, and the weight of flight.',
    ],
    [
      1050,
      'Strength is not measured in empires. It is measured in who moves the stone for the weary.',
    ],
    [
      madyan.camp,
      'Ten harvests beneath open stars. Before a man is called to confront a crown, he learns to tend a flock.',
    ],
  ],
  lore: 'Cast out from the wealth of the palace after defending an oppressed soul, the traveler fled eastward across unforgiving canyons into Madyan. Hungry, bruised, and shelterless, he rested beneath a single shade tree and prayed for whatever good might come. There, at a crowded well blocked by a heavy stone, he aided two sisters whose flock waited in the dust. In Madyan, pride was stripped away—replaced by quiet labor, patience, and years of exile under the desert sky.',
}
// Native map: 2,200 × 1,600 pixels; all geometry uses half-resolution design units.
export const tuwa = {
  title: 'III. The Sacred Valley',
  checkpoints: [345, 610, 875],
  zones: [
    'The Frozen Foothills',
    'The Wind-Lashed Cliffs',
    'The Threshold of Tuwa',
    'The Solitary Flame',
  ],
  landmark: {
    x: 742,
    y: 260,
    name: "The Shepherd's Staff (Asa)",
    text: 'Plain wood shaped by years of quiet travel. In the valley of Tuwa, it learned a heavier purpose.',
  },
  flame: { x: 1018, y: 105 },
}
export const valley: Level = {
  name: 'The Sacred Valley',
  place: 'Tuwa at Night',
  sky: ['#06080f', '#0e1424', '#1d2838'],
  width: 1100,
  height: 800,
  spawn: 700,
  exit: 105,
  floors: [
    [0, 700, 100],
    [115, 660, 78],
    [195, 620, 78],
    [270, 580, 74],
    [345, 540, 100],
    [275, 500, 62, true],
    [355, 460, 70],
    [435, 420, 68, true],
    [515, 380, 76],
    [610, 340, 100],
    [540, 300, 68, true],
    [620, 260, 150],
    [780, 225, 80],
    [815, 190, 74],
    [875, 160, 95],
    [955, 140, 20],
    [975, 125, 20],
    [995, 105, 105],
  ],
  enemies: [],
  gates: [],
  captions: [
    [
      0,
      'The night pressed cold against the mountain. In the distance, a single flame refused the dark.',
    ],
    [350, 'Put off your sandals. The ground beneath this ash remembers no kings.'],
    [tuwa.flame.x, 'What you hold for leaning shall now strike through illusion.'],
  ],
  lore: 'Lost in the freezing dark near Mount Tur, a traveler sought nothing more than a glowing ember to warm his family. Yet the fire did not consume the wood—it crowned the silence of the sacred valley of Tuwa. There, stripped of worldly trappings, he was entrusted with a message for the proudest throne on earth. What looked like an ordinary shepherd’s staff became a sign that would answer bronze spears and sorcery alike.',
}
export const levels: Level[] = [
  river,
  exile,
  valley,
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
