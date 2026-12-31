import type { Floor, Level } from './levelData'

// Each approach occupies the same distance as the chapter's original map.
// Upper ruins are one-way, so a missed jump always leaves the lower route open.
interface Journey {
  subtitle: string
  witness: [string, string, string]
  floors: Floor[]
  upper: Floor[]
  enemies: Level['enemies']
  gates: number[]
  checkpoints: number[]
  caption: string
  // x, floor height, title, paraphrase, Qur'anic source for the episode
  scrolls: [number, number, string, string, string][]
}

export const journeys: Journey[] = [
  {
    subtitle: 'A mother must let the river carry what she loves.',
    witness: [
      'A Watchman’s Mother',
      'My son counts the cradles at dusk.',
      'Tonight I told him our lane was empty.',
    ],
    floors: [
      [0, 136, 322],
      [348, 119, 92],
      [467, 136, 128],
      [620, 136, 250],
      [895, 125, 86],
      [1005, 136, 110],
      [1140, 136, 118],
      [1282, 108, 70, true],
      [1376, 123, 83],
      [1485, 136, 115],
    ],
    upper: [
      [647, 101, 61],
      [728, 72, 90],
      [840, 92, 58],
    ],
    enemies: [],
    gates: [],
    checkpoints: [620, 1140],
    caption: 'Across the water, torchlight moved from door to door.',
    scrolls: [
      [
        245,
        136,
        'The Decree',
        'Pharaoh divided the people of Egypt into factions. He singled out one community for oppression, killing their sons and sparing their daughters.',
        '28:4',
      ],
      [
        775,
        72,
        'A Promise on the Water',
        'The mother of Musa was inspired to nurse her child. If she feared for him, she was to cast him into the river. God promised to return him to her and make him a messenger.',
        '28:7',
      ],
      [
        366,
        135,
        'The Sister on the Bank',
        'His mother sent his sister to follow him. From a distance she kept him in sight, while the people who had taken him in remained unaware of her watch.',
        '28:10–11',
      ],
    ],
  },
  {
    subtitle: 'The road east begins with a warning.',
    witness: [
      'A Weary Shepherd',
      'I drew the last bucket at noon.',
      'Two flocks are still waiting in the dust.',
    ],
    floors: [
      [0, 135, 350],
      [380, 107, 95],
      [503, 135, 165],
      [694, 135, 330],
      [1053, 110, 68, true],
      [1144, 88, 89],
      [1258, 135, 185],
      [1470, 112, 80],
      [1576, 135, 224],
    ],
    upper: [
      [753, 99, 66],
      [841, 69, 95],
      [960, 98, 58],
    ],
    enemies: [
      ['hound', 615, 135],
      ['archer', 1192, 88],
      ['raider', 930, 135],
      ['hound', 1380, 135],
      ['hound', 1421, 135],
      ['warden', 1724, 135],
    ],
    gates: [],
    checkpoints: [694, 1258],
    caption: 'Beyond the last boundary stone, the road bent east toward Madyan.',
    scrolls: [
      [
        270,
        135,
        'A Warning in the City',
        'A man came running from the far side of the city. He warned Musa that the chiefs were plotting to kill him and urged him to leave at once.',
        '28:20',
      ],
      [
        885,
        69,
        'The Eastern Road',
        'Musa left Egypt in fear, watching for danger. As he turned toward Madyan, he asked his Lord to guide him along the right way.',
        '28:21–22',
      ],
      [
        1550,
        135,
        'In the Shade',
        'At the water of Madyan, two women held their flock back until the shepherds finished. Musa watered the animals for them, then withdrew into the shade and prayed for whatever good God might send.',
        '28:23–24',
      ],
    ],
  },
  {
    subtitle: 'One light remains above the pass.',
    witness: [
      'A Keeper of the Pass',
      'We banked our last fire before dark.',
      'That light above the pass is no fire of ours.',
    ],
    floors: [
      [0, 336, 300],
      [320, 301, 75],
      [416, 268, 72],
      [508, 247, 230],
      [759, 214, 68, true],
      [848, 183, 70],
      [939, 150, 70],
      [1027, 120, 73],
    ],
    upper: [
      [536, 206, 76],
      [633, 174, 82],
      [736, 181, 72],
    ],
    enemies: [],
    gates: [],
    checkpoints: [508, 848],
    caption: 'The path climbed out of the wind. Even the flock grew quiet.',
    scrolls: [
      [
        241,
        336,
        'The Years of Service',
        'In Madyan, the father of the two women offered Musa marriage to one of his daughters in return for eight years of service. Two further years were left to his choice.',
        '28:27–28',
      ],
      [
        674,
        174,
        'A Brand for the Road',
        'After completing his term, Musa set out with his family. He saw a fire in the direction of Mount Tur and hoped to bring back news or a burning brand to warm them.',
        '28:29',
      ],
      [
        394,
        540,
        'The Valley of Tuwa',
        'At the fire, Musa heard the call of his Lord. He was told to remove his sandals, for he stood in the sacred valley of Tuwa, and to listen to the revelation.',
        '20:11–14',
      ],
    ],
  },
  {
    subtitle: 'The court assembles to witness a sign.',
    witness: [
      'A Trembling Scribe',
      'I left a space for the victor’s name.',
      'The overseer filled it in before dawn.',
    ],
    floors: [
      [0, 140, 410],
      [434, 118, 96],
      [552, 140, 220],
      [798, 140, 395],
      [1219, 117, 80, true],
      [1325, 140, 235],
      [1588, 103, 100],
      [1710, 124, 88, true],
      [1820, 140, 280],
    ],
    upper: [
      [871, 103, 69],
      [963, 74, 110],
      [1093, 101, 44],
    ],
    enemies: [
      ['shield', 655, 140],
      ['archer', 742, 140],
      ['executioner', 1025, 140],
      ['sorcerer', 1490, 140],
      ['marshal', 2010, 140],
    ],
    gates: [375, 1860],
    checkpoints: [798, 1325],
    caption: 'Messengers went out through the gates to summon the sorcerers.',
    scrolls: [
      [
        265,
        140,
        'A Brother’s Help',
        'Musa asked that his brother Harun be appointed to help him. Together they would remember and glorify God often. His request was granted.',
        '20:29–36',
      ],
      [
        1016,
        74,
        'Before the Throne',
        'The two brothers were commanded to go to Pharaoh, who had overstepped all bounds. Even to this ruler they were to speak gently, so that he might take heed.',
        '20:43–44',
      ],
      [
        588,
        140,
        'The Festival Assembly',
        'Pharaoh demanded an appointed time for a contest. The day of the festival was chosen, when the people could gather in the morning light.',
        '20:57–59',
      ],
    ],
  },
  {
    subtitle: 'At daybreak the pursuit draws near.',
    witness: [
      'A Ferryman',
      'I pulled my boat ashore last night.',
      'By dawn there were more feet than grains of sand.',
    ],
    floors: [
      [0, 140, 390],
      [416, 119, 94],
      [537, 140, 175],
      [742, 114, 63, true],
      [830, 140, 150],
      [1006, 140, 440],
      [1474, 110, 83],
      [1582, 140, 146],
      [1756, 119, 72, true],
      [1850, 97, 86, true],
      [1964, 140, 219],
      [2210, 111, 84],
      [2324, 140, 176],
    ],
    upper: [
      [1102, 102, 70],
      [1196, 72, 100],
      [1321, 98, 65],
    ],
    enemies: [],
    gates: [628, 1635, 2120],
    checkpoints: [1006, 1964],
    caption: 'At first light, a line of dust rose behind the last families.',
    scrolls: [
      [
        270,
        140,
        'The Night Departure',
        'God instructed Musa to lead His servants away by night. They would be pursued. Behind them, Pharaoh sent heralds through the cities to muster his forces.',
        '26:52–56',
      ],
      [
        1245,
        72,
        'At Sunrise',
        'The pursuers caught sight of the departing people at sunrise. When the two groups could see one another, the companions of Musa feared they would be overtaken.',
        '26:60–61',
      ],
      [
        521,
        132,
        'A Dry Path',
        'Musa was commanded to strike the sea with his staff. The waters parted, each side like a great mountain, and a dry road opened for the people.',
        '26:63; 20:77',
      ],
    ],
  },
]
