# Optional replacement art

Add PNG files here and restart Vite or rebuild. No manifest or network probe is required. Missing files and absent actor poses use the built-in artwork.

* traveler.png, raider.png, spearman.png, champion.png, sorcerer.png: 160×96 px cells in row-major order, facing right, feet centered at the lower edge, no padding. Frame order: idle, breathe, stride, step, jump, fall, dash, guard, cast, coil, thrust, cut, rise, finish, hurt, dead. Enemy flash silhouettes derive from the frame alpha.
* tiles.png: 64×24 px cells, one surface per chapter (I–V) followed by a cracked platform surface. The first frame is the default. Surfaces repeat over the procedural foundation; keep the walkable edge at the top.
