// What the scenes behind the conversation share.
//
// The conversation covers the middle, so what a scene is about stands at `LEFT`
// and `RIGHT`, not so far out that a narrow window crops it. Everything has its
// place in the plain markup, where it stays for one who asked for less motion.
// A low, wide window shows the foot of the picture and cuts off its top, so what
// matters stands low, or comes down there by `lower`.
// Nothing may flash: no part goes from light to dark faster than in a second.
// A style's transform takes the place of an attribute's, so what moves is put
// in its place by a group around it.
import { hash } from '../../shared/scene'
import { BACKDROP_HINT } from '../command'

export const WIDTH = 1600
export const HEIGHT = 1000
export const LEFT = 285
export const RIGHT = 1310

export type Backdrop = {
  /** What the scene shows, for one who cannot see it. */
  alt: string
  /** The color of the app's panels over it. */
  tint: string
  /**
   * When the scene may come to rest, in seconds of each `lap`: while what it is
   * about is in sight. Absent, it may at any time. It is first seen at `start`.
   */
  rest?: { lap: number; start: number; spans: [from: number, to: number][] }
  /** The whole scene as an SVG; `words` are those on the person's sign. */
  draw: (words: string[]) => string
}

export const round = (value: number) => Math.round(value * 10) / 10
export const range = (count: number) => Array.from({ length: count }, (_, i) => i)
/** `count` parts, one after the other. */
export const many = (count: number, draw: (i: number) => string) => range(count).map(draw).join('')

type Stop = [at: number, color: string, opacity?: number]
const stops = (all: Stop[]) =>
  all
    .map(([at, color, opacity = 1]) => `<stop offset="${at}" stop-color="${color}" stop-opacity="${opacity}"/>`)
    .join('')

/** A gradient from top to bottom. */
export const linear = (id: string, ...all: Stop[]) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops(all)}</linearGradient>`
/** A gradient from the middle outwards. */
export const radial = (id: string, ...all: Stop[]) =>
  `<radialGradient id="${id}">${stops(all)}</radialGradient>`
export const blur = (id: string, by: number) =>
  `<filter id="${id}" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="${by}"/></filter>`

/** Parts put at a place, and made larger or smaller there. */
export const at = (x: number, y: number, parts: string[], scale = 1) =>
  `<g transform="translate(${x} ${y})${scale === 1 ? '' : ` scale(${scale})`}">${parts.join('')}</g>`

/** The whole picture edge to edge. */
export const fill = (paint: string) => `<rect width="${WIDTH}" height="${HEIGHT}" fill="${paint}"/>`

/** The hint's place for windows of this shape, width by height, up to `step` wider. */
function cornerOf(shape: number, step: number) {
  const right = Math.min(WIDTH, WIDTH / 2 + (HEIGHT * shape) / 2)
  // The app's title bar lies over the first of it.
  const top = Math.max(0, HEIGHT - WIDTH / (shape + step))

  return `translate(${round(right - 26)}px,${round(top + 72)}px)`
}

// The window crops the picture to its own shape, and an SVG cannot tell where:
// the hint is moved to the corner in sight for one shape after the other.
const HINT_STYLE = [
  `.hint{transform:${cornerOf(0.5, 0)}}`,
  ...range(56).map(i => `@media (min-aspect-ratio:${10 + i}/20){.hint{transform:${cornerOf((10 + i) / 20, 0.05)}}}`),
].join('')

/** How to be rid of the backdrop, in the upper right corner of the window. */
const HINT = `<g class="hint" font-family="system-ui, sans-serif" font-size="15" text-anchor="end" fill="#ffffff" fill-opacity="0.8" stroke="#0a0e18" stroke-opacity="0.45" stroke-width="3" stroke-linejoin="round" paint-order="stroke">${BACKDROP_HINT.map((line, i) => `<text y="${i * 21}">${line}</text>`).join('')}</g>`

export const drawing = (style: string, defs: string[], parts: string[]) =>
  [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" preserveAspectRatio="xMidYMax slice">`,
    `<style>${style}${HINT_STYLE}</style><defs>${defs.join('')}</defs>`,
    ...parts,
    HINT,
    '</svg>',
  ].join('')

/** From these shapes of the window on, the share of its way that a part has come down. */
const LOW_WINDOWS = [
  ['19/10', 0.5],
  ['23/10', 1],
  ['28/10', 1.4],
] as const

/** The style that brings the parts of a class down, by about `by`, as the window gets lower. */
export const lower = (name: string, by: number) =>
  LOW_WINDOWS.map(
    ([shape, share]) => `@media (min-aspect-ratio:${shape}){.${name}{transform:translateY(${round(by * share)}px)}}`,
  ).join('\n')

/** The widths of the app's sidebar and of the conversation, in its pixels. */
const SIDEBAR = 287
const CONVERSATION = 768
/** The most a figure stands off for them, so that the edge does not cut it. */
const FARTHEST = 300

// The conversation stands in the middle of what the sidebar leaves. The middle of
// the room on either side of it is a quarter of the window from the window's own
// middle, and then some pixels to the right. How much that is in the picture goes
// by the window's shape for the one, and by its size for the other: so there are
// two groups, one in the other, and each is moved by its own queries.
const quarter = (shape: number) => (HEIGHT * Math.min(shape, WIDTH / HEIGHT)) / 4
const PIXELS_ON = {
  left: (SIDEBAR * 3 - CONVERSATION) / 4,
  right: (SIDEBAR + CONVERSATION) / 4,
}
/** The pixels to a unit of the picture from which on a figure moves, and those it then stands for. */
const SCALES = [
  [0.7, 0.8],
  [0.95, 1],
  [1.05, 1.1],
  [1.15, 1.22],
  [1.3, 1.4],
  [1.5, 1.6],
  [1.7, 1.85],
  [2, 2.2],
] as const

const besideStyle = (side: 'left' | 'right') => {
  const away = side === 'left' ? -1 : 1
  const byShape = (shape: number) => `.${side}{transform:translateX(${round(WIDTH / 2 + away * quarter(shape))}px)}`
  const bySize = (scale: number) =>
    `.${side}>g{transform:translateX(${round(Math.min(FARTHEST, PIXELS_ON[side] / scale))}px)}`

  return [
    byShape(1),
    ...range(6).map(i => `@media (min-aspect-ratio:${21 + i * 2}/20){${byShape(1.1 + i / 10)}}`),
    // A window too small for a figure beside the conversation, or a picture of the scene.
    bySize(1.2),
    ...SCALES.map(
      ([from, scale]) =>
        `@media (min-width:${round(WIDTH * from)}px),(min-height:${round(HEIGHT * from)}px){${bySize(scale)}}`,
    ),
  ].join('')
}

/** The style of `beside`. */
export const BESIDE = besideStyle('left') + besideStyle('right')
/** Parts in the middle of the room to the left or right of the conversation, at a height. */
export const beside = (side: 'left' | 'right', y: number, parts: string[]) =>
  `<g class="${side}"><g>${at(0, y, parts)}</g></g>`

/** The style of `stars`, a few of which twinkle. */
export const TWINKLE = `
.twinkle{animation:twinkle 5s ease-in-out infinite alternate}
@keyframes twinkle{from{opacity:0.25}to{opacity:1}}
`
export const stars = (count: number, depth: number) =>
  `<g fill="#f4f1e2">${many(count, i => {
    const x = round(hash(i, 11) * WIDTH)
    const y = round(hash(i, 12) ** 1.4 * depth)
    const twinkle = i % 5 === 0 ? ` class="twinkle" style="animation-delay:${-i % 7}s"` : ''

    return `<circle cx="${x}" cy="${y}" r="${round(0.7 + hash(i, 13) * 1.3)}"${twinkle}/>`
  })}</g>`

/** A crescent about 80 wide. */
export const crescent = (x: number, y: number) =>
  at(x, y, ['<path fill="#f1ecd8" d="M0 -38A38 38 0 1 0 37 9A32 32 0 0 1 0 -38Z"/>'])

/** A pine as a path, its foot at `x`, `foot`. */
function pine(x: number, foot: number, height: number): string {
  const tiers = range(4).map(i => {
    const top = foot - height + (i * height) / 5
    const half = height * (0.1 + i * 0.045)

    return `M${round(x)} ${round(top)}l${round(half)} ${round(height * 0.36)}h${round(-half * 2)}Z`
  })

  return `${tiers.join('')}M${round(x - height * 0.025)} ${round(foot - height * 0.1)}h${round(height * 0.05)}v${round(height * 0.12)}h${round(-height * 0.05)}Z`
}

/** A row of pines from edge to edge, no two alike, as a path. */
export function forest(count: number, foot: number, height: number, seed: number): string {
  const step = WIDTH / (count - 1)

  return many(count, i =>
    pine(
      (i + (hash(i, seed) - 0.5) * 0.8) * step,
      foot + hash(i, seed + 1) * 14,
      height * (0.65 + hash(i, seed + 2) * 0.6),
    ),
  )
}

/** Houses side by side down to `foot`, some of their windows lit in `light`. */
export function skyline(count: number, foot: number, height: number, seed: number, wall: string, light: string): string {
  const step = WIDTH / count
  let walls = ''
  let windows = ''
  for (const i of range(count)) {
    const x = round(i * step)
    const wide = round(step * (0.82 + hash(i, seed) * 0.18))
    const top = round(foot - height * (0.4 + hash(i, seed + 1) * 0.6))
    walls += `M${x} ${foot}V${top}h${wide}V${foot}Z`
    for (let y = top + 16, row = 0; y < foot - 20; y += 26, row++) {
      for (let across = 12, column = 0; across < wide - 14; across += 20, column++) {
        if (hash(i * 31 + column, seed + row * 7 + 2) > 0.72) {
          windows += `M${round(x + across)} ${round(y)}h8v11h-8Z`
        }
      }
    }
  }

  return `<path fill="${wall}" d="${walls}"/><path fill="${light}" opacity="0.75" d="${windows}"/>`
}

/** Fireflies that wander about, `spread` far, around where they are put. */
export const FIREFLIES = `
.fly{fill:#e6f27a;opacity:0.8;animation:fly 9s ease-in-out infinite alternate}
@keyframes fly{from{transform:translate(-24px,14px);opacity:0.15}50%{opacity:0.95}to{transform:translate(30px,-26px);opacity:0.2}}
`
export const fireflies = (count: number, x: number, y: number, spread: number, seed: number) =>
  many(count, i =>
    `<circle class="fly" cx="${round(x + (hash(i, seed) - 0.5) * spread)}" cy="${round(y + (hash(i, seed + 1) - 0.5) * spread * 0.8)}" r="${round(1.8 + hash(i, seed + 2) * 1.6)}" style="animation-delay:${round(-hash(i, seed + 3) * 18)}s"/>`,
  )

/** The style of `palm`, and the paint of its trunk. */
export const SWAY = `
.sway{animation:sway 6s ease-in-out infinite alternate}
@keyframes sway{from{transform:rotate(-2.5deg)}to{transform:rotate(3deg)}}
`
export const TRUNK =
  '<linearGradient id="trunk" gradientUnits="userSpaceOnUse" x1="-10" y1="0" x2="14" y2="0"><stop offset="0" stop-color="#a87448"/><stop offset="1" stop-color="#5a3a2c"/></linearGradient>'

/** The leaves of a palm: how far each is turned, how long it is, and whether it hangs to the left. */
const LEAVES = [
  [-62, 0.8, false],
  [-62, 0.8, true],
  [-34, 1, false],
  [-34, 1, true],
  [-6, 1.05, false],
  [-6, 1.05, true],
  [24, 0.85, false],
  [24, 0.85, true],
] as const
const LEAF = 'M0 0C26 -34 84 -40 128 14L112 8L110 22L94 4L88 18L74 -2L66 12L54 -5L44 6L34 -5Z'

/** A palm whose foot is at `x`, `y`, its top `lean` to the side; its crown sways. */
export const palm = (x: number, y: number, height: number, lean: number, size: number, delay: number) =>
  at(x, y, [
    `<path fill="none" stroke="url(#trunk)" stroke-width="${round(17 * size)}" stroke-linecap="round" d="M0 0Q${round(lean * 0.1)} ${round(-height * 0.6)} ${lean} ${-height}"/>`,
    `<path fill="none" stroke="#2c1a1c" stroke-width="${round(17 * size)}" stroke-dasharray="2 ${round(13 * size)}" opacity="0.45" d="M0 0Q${round(lean * 0.1)} ${round(-height * 0.6)} ${lean} ${-height}"/>`,
    at(
      lean,
      -height,
      [
        `<g class="sway" style="animation-delay:${delay}s">${LEAVES.map(
          ([turn, long, isLeft], i) =>
            `<path fill="${i % 4 < 2 ? '#2f7a52' : '#1f5c44'}" transform="scale(${isLeft ? -long : long} ${long}) rotate(${turn})" d="${LEAF}"/>`,
        ).join('')}<g fill="#8a5228"><circle cx="-9" cy="9" r="9"/><circle cx="8" cy="11" r="9"/><circle cy="17" r="8"/></g></g>`,
      ],
      size,
    ),
  ])

/** Blades of grass that grow out of one place. */
export const tuft = (x: number, y: number, size: number) =>
  at(x, y, ['<path fill="#3d8a58" d="M-4 0Q-20 -26 -34 -34Q-14 -30 -2 -6Q-10 -40 -14 -56Q2 -36 3 -6Q8 -36 20 -50Q14 -26 8 -4Q20 -22 36 -26Q18 -12 12 0Z"/>'], size)
