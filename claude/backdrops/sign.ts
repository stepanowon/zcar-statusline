import { lettersOf } from '../../shared/sign'
import { type Backdrop, HEIGHT, LEFT, RIGHT, WIDTH, at, blur, drawing, fill, linear, lower, many, radial, skyline } from './kit'

const STYLE = `
${lower('board', 125)}
.glow{animation:glow 4s ease-in-out infinite alternate}
.bulb{animation:glow 2.8s ease-in-out infinite alternate}
.bulb.b{animation-delay:-2.8s}
.shine{animation:shine 5s ease-in-out infinite alternate}
@keyframes glow{from{opacity:0.62}to{opacity:1}}
@keyframes shine{from{opacity:0.3}to{opacity:0.55}}
`

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }
const escape = (text: string) => text.replace(/[&<>"']/g, letter => ENTITIES[letter]!)

/** Half the board's width inside its frame, less a margin. */
const ROOM = 118
const COLORS = ['#ffd860', '#6ae0f0']

/** The person's words, as large as the longest line lets them be. */
function wordsOn(words: string[]): string {
  const columns = Math.max(1, ...words.map(line => lettersOf(line).reduce((sum, letter) => sum + letter.columns, 0)))
  // A letter is about 0.62 of its size wide in a bold font, one of two columns twice as much.
  const size = Math.min(46, Math.floor((ROOM * 2) / (columns * 0.62)))
  const step = Math.max(size * 1.35, 34)

  return words
    .map((line, i) => {
      const y = Math.round((i - (words.length - 1) / 2) * step + size * 0.35)

      return `<text y="${y}" fill="${COLORS[i % COLORS.length]}" font-size="${size}">${escape(line)}</text>`
    })
    .join('')
}

const bulbs = (first: number) =>
  many(26, i => {
    if (i % 2 !== first) return ''
    const [x, y] = i < 13 ? [-138 + i * 23, -84] : [-138 + (i - 13) * 23, 84]

    return `<circle cx="${x}" cy="${y}" r="5"/>`
  })

export const SIGN_BACKDROP: Backdrop = {
  alt: 'A sign lit up over a street at night',
  tint: '#13111c',
  draw: words =>
    drawing(
      STYLE,
      [
        linear('sky', [0, '#070818'], [0.6, '#1f1840'], [0.85, '#5a2a5e']),
        linear('street', [0, '#1c1a2a'], [1, '#0a0912']),
        radial('gold', [0, '#ffc850', 0.4], [1, '#ffb040', 0]),
        radial('pink', [0, '#ff5aa0', 0.42], [1, '#ff5aa0', 0]),
        blur('soft', 9),
      ],
      [
        fill('url(#sky)'),
        skyline(24, 850, 520, 271, '#1a1636', '#8a7ac8'),
        skyline(14, 860, 330, 281, '#110e24', '#e0a860'),
        `<rect y="856" width="${WIDTH}" height="${HEIGHT - 856}" fill="url(#street)"/><path fill="#34304a" d="M0 852H${WIDTH}V862H0Z"/>`,
        // What the signs throw on the wet street.
        `<g class="shine" filter="url(#soft)" opacity="0.45"><path fill="#ffc850" d="M${RIGHT - 120} 880H${RIGHT + 120}V890H${RIGHT - 120}ZM${RIGHT - 90} 908H${RIGHT + 100}V920H${RIGHT - 90}ZM${RIGHT - 60} 944H${RIGHT + 60}V954H${RIGHT - 60}Z"/><path fill="#ff5aa0" d="M${LEFT - 80} 882H${LEFT + 90}V892H${LEFT - 80}ZM${LEFT - 60} 914H${LEFT + 50}V924H${LEFT - 60}Z"/></g>`,
        // A street lamp and two neon signs on a wall.
        at(LEFT, 856, [
          '<path fill="#1c1830" d="M-150 0V-600H70V0Z"/><path fill="#2a2444" d="M-158 -612H78V-594H-158Z"/><path fill="#ffce80" opacity="0.7" d="M-126 -250H-86V-190H-126ZM-60 -250H-20V-190H-60ZM6 -250H46V-190H6Z"/>',
          '<path fill="#0e0b1a" d="M-126 0V-120H46V0Z"/><path fill="#c85a80" d="M-138 -148H58L46 -112H-126Z"/>',
          '<ellipse cx="-40" cy="-430" rx="190" ry="170" fill="url(#pink)"/>',
          '<g class="glow" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="7"><path stroke="#ff6aa8" d="M-40 -384C-104 -428 -96 -486 -62 -484Q-42 -482 -40 -462Q-38 -482 -18 -484C16 -486 24 -428 -40 -384Z"/><path stroke="#6ae0f0" d="M-100 -330H20M0 -348L22 -330L0 -312"/></g>',
          '<path fill="none" stroke="#3a3654" stroke-width="8" stroke-linecap="round" d="M120 4V-270Q120 -300 92 -300"/><circle cx="92" cy="-284" r="120" fill="url(#gold)"/><path fill="#ffe6a8" d="M74 -296H110L102 -278H82Z"/>',
        ]),
        // The person's sign.
        at(RIGHT, 540, [
          '<path stroke="#2c2840" stroke-width="16" d="M-90 90V351M90 90V351"/><path stroke="#2c2840" stroke-width="5" d="M-90 120L90 335M90 120L-90 335"/>',
          '<g class="board"><ellipse rx="330" ry="230" fill="url(#gold)"/>',
          '<rect x="-150" y="-96" width="300" height="192" rx="14" fill="#3a2a4a"/><rect x="-130" y="-72" width="260" height="144" rx="6" fill="#0c0a14"/>',
          `<g fill="#ffdc80"><g class="bulb">${bulbs(0)}</g><g class="bulb b">${bulbs(1)}</g></g>`,
          `<g font-family="ui-monospace, Consolas, monospace" font-weight="700" text-anchor="middle">${wordsOn(words)}</g></g>`,
        ], 0.9),
      ],
    ),
}
