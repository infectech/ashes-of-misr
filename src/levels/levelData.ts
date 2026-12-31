export type Kind =
  | 'spearman'
  | 'sorcerer'
  | 'raider'
  | 'hound'
  | 'champion'
  | 'shield'
  | 'archer'
  | 'executioner'
  | 'warden'
  | 'marshal'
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
// Court geometry uses two native pixels per design unit (4,200px total).
export const iron = {
  title: 'IV. The Court of Iron',
  checkpoints: [550, 1200, 1650],
  zones: [
    'The Outer Colonnade',
    'Hall of Sorcerers',
    'The Nine Signs Gallery',
    'The Throne Courtyard',
  ],
  skies: [
    ['#2b1f24', '#6e3c2c', '#b87d4b'],
    ['#180b10', '#591a1d', '#8f2d2d'],
    ['#0b0910', '#24171d', '#38251e'],
  ],
  rod: {
    x: 930,
    y: 140,
    name: "Shattered Sorcerer's Rod",
    text: 'Painted to mimic life, hollow beneath the lacquer. It crumbled the instant truth touched the floor.',
  },
  ending: 'A crown forged in arrogance breaks the moment it mistakes itself for eternal.',
}
export const court: Level = {
  name: 'The Court of Iron',
  place: 'Egypt & The Nine Signs',
  sky: iron.skies[0],
  width: 2100,
  height: 180,
  spawn: 140,
  exit: 140,
  floors: [
    [0, 140, 550],
    [550, 140, 165],
    [737, 118, 70, true],
    [830, 140, 180],
    [1032, 119, 64],
    [1116, 103, 64, true],
    [1200, 140, 100],
    [1320, 118, 62, true],
    [1402, 97, 60, true],
    [1482, 116, 64, true],
    [1566, 132, 64],
    [1650, 140, 450],
  ],
  enemies: [
    ['spearman', 225, 140],
    ['archer', 332, 140],
    ['spearman', 490, 140],
    ['shield', 660, 140],
    ['sorcerer', 865, 140],
    ['executioner', 978, 140],
    ['sorcerer', 1069, 119],
    ['spearman', 1258, 140],
    ['champion', 1905, 140],
  ],
  gates: [390, 1678],
  captions: [
    [0, 'Stone obelisks do not tremble until the river beneath them turns to rust.'],
    [550, 'Illusion needs smoke, spectacle, and a crowd. Truth only needs to step forward.'],
    [
      1700,
      'When the kingdom bled and the sky fell dark, the throne called on iron to silence the sky.',
    ],
  ],
  lore: 'Returning to the monumental courts of Misr, the message was met not with humility, but with mockery and chains. Pharaoh summoned his finest sorcerers to dazzle the realm with moving illusions—yet every false serpent vanished before a single true sign. As pride hardened the palace heart, the land itself testified: the Nile ran crimson, ash and locusts swallowed the light, and stone halls shook under the weight of nine clear signs. Still, the throne refused to yield.',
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
// Two native pixels per design unit: a continuous 5,000px crossing.
export const sea = {
  title: 'V. The Parted Sea',
  checkpoints: [600, 1300],
  zones: ["The Water's Edge", 'The Trench Floor', 'Between the Walls', 'The Eastern Shore'],
  landmark: {
    x: 925,
    y: 120,
    name: 'Salt-Crusted Chariot Wheel',
    text: 'Half-buried in wet silt where bronze met the weight of the deep.',
  },
  barriers: [742, 1135, 1450, 1810],
  silt: [
    [330, 408],
    [1030, 1090],
    [1610, 1660],
    [1890, 1950],
  ],
  foam: [1370, 1740, 1940],
  debris: [1525, 1850],
  ledge: 2220,
}
export const crossing: Level = {
  name: 'The Parted Sea',
  place: 'The Final Crossing',
  sky: ['#050811', '#0f1a2e', '#1d3042'],
  width: 2500,
  height: 180,
  spawn: 140,
  exit: 88,
  floors: [
    [0, 140, 250],
    [280, 140, 160],
    [472, 132, 128],
    [600, 140, 200],
    [832, 120, 180],
    [1012, 140, 160],
    [1204, 128, 64, true],
    [1300, 140, 200],
    [1536, 122, 62, true],
    [1634, 140, 110],
    [1778, 128, 66, true],
    [1878, 140, 122],
    [2000, 140, 44],
    [2044, 132, 44],
    [2088, 124, 44],
    [2132, 116, 44],
    [2176, 108, 44],
    [2220, 88, 280],
  ],
  enemies: [],
  gates: [],
  captions: [
    [0, 'Chariots thundered behind. Deep water waited ahead. Escape belonged to neither.'],
    [
      1250,
      'Two walls of dark tide stood silent as glass, holding their breath until the last step cleared.',
    ],
    [2220, 'The sea kept no monument for the tyrant—only silence, salt, and a breaking dawn.'],
  ],
  lore: 'Under cover of night, a weary people marched out of bondage, pursued by an iron tide of chariots and spears. Hemmed in at the water’s edge with nowhere left to run, despair whispered that the journey was over. Then the sea broke open—two colossal walls of water towering like dark glass over a dry seabed path. As dawn tore through the clouds, the faithful climbed onto the far shore. Behind them, the ocean remembered its weight and closed forever over the pursuit.',
}
export const levels: Level[] = [river, exile, valley, court, crossing]
export const roman = ['I', 'II', 'III', 'IV', 'V']
