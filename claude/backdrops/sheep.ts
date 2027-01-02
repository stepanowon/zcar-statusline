import { hash } from '../../shared/scene'
import { BESIDE, type Backdrop, HEIGHT, TWINKLE, WIDTH, at, beside, drawing, fill, linear, many, radial, round, stars, tuft } from './kit'

/** Where the sheep stand. */
const MEADOW = 884
/** The seconds a lamb takes from one side of its fence to the other, and how many there are. */
const HOP = 9
const LAMBS = 3

const STYLE = `${TWINKLE}${BESIDE}
.dawn{animation:dawn 12s ease-in-out infinite alternate}
.drift{animation:drift 40s ease-in-out infinite alternate}
.sway{animation:sway 5s ease-in-out infinite alternate}
.breath{animation:breath 3.2s ease-in-out infinite alternate}
.nod{animation:nod 7s ease-in-out infinite alternate}
.ear{animation:ear 6s ease-in-out infinite}
.lid{animation:lid 6s linear infinite}
.bell{animation:sway 2.3s ease-in-out infinite alternate}
.pass{animation:pass ${HOP}s linear infinite}
.hop{animation:hop ${HOP}s infinite}
.petal{animation:petal 24s linear infinite}
@keyframes dawn{from{opacity:0.7}to{opacity:1}}
@keyframes drift{from{transform:translateX(-50px)}to{transform:translateX(60px)}}
@keyframes sway{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}
@keyframes breath{from{transform:scale(1)}to{transform:scale(1.02,1.035)}}
@keyframes nod{0%,30%{transform:rotate(0)}70%,100%{transform:rotate(-9deg)}}
@keyframes ear{0%,70%{transform:rotate(0)}78%{transform:rotate(16deg)}86%{transform:rotate(-4deg)}94%,100%{transform:rotate(0)}}
@keyframes lid{0%,46%{transform:scaleY(1)}48.5%{transform:scaleY(0.1)}51%,100%{transform:scaleY(1)}}
@keyframes pass{from{transform:translateX(-125px);opacity:0}10%,90%{opacity:1}to{transform:translateX(125px);opacity:0}}
@keyframes hop{0%,8%,16%,24%,32%{transform:translateY(0);animation-timing-function:cubic-bezier(0.3,0.6,0.6,1)}4%,12%,20%,28%{transform:translateY(-7px);animation-timing-function:cubic-bezier(0.4,0,0.7,0.4)}38%{transform:translateY(0);animation-timing-function:cubic-bezier(0.2,0.6,0.6,1)}50%{transform:translateY(-92px);animation-timing-function:cubic-bezier(0.4,0,0.8,0.4)}62%,70%,78%,86%,94%{transform:translateY(0);animation-timing-function:cubic-bezier(0.3,0.6,0.6,1)}66%,74%,82%,90%{transform:translateY(-7px);animation-timing-function:cubic-bezier(0.4,0,0.7,0.4)}100%{transform:translateY(0)}}
@keyframes petal{from{transform:translate(0,0) rotate(0)}to{transform:translate(-420px,${HEIGHT}px) rotate(500deg)}}
`

/** Round wool: an oval with curls all along its edge, as a path. */
const fleece = (x: number, y: number, wide: number, high: number, curls: number) => {
  const points = Array.from({ length: curls }, (_, i) => {
    const turn = (i / curls) * 2 * Math.PI

    return [round(x + Math.cos(turn) * wide), round(y + Math.sin(turn) * high)] as const
  })
  const size = round((Math.PI * (wide + high)) / curls / 1.7)
  const [first] = points

  return `M${first}${points.map((_, i) => `A${size} ${size} 0 0 1 ${points[(i + 1) % curls]}`).join('')}Z`
}

/** A curl of wool. */
const curl = (x: number, y: number, size: number) =>
  `M${round(x - size)} ${y}a${size} ${size} 0 1 1 ${size} ${size}a${round(size * 0.55)} ${round(size * 0.55)} 0 0 1 ${round(-size * 0.2)} ${round(-size * 1.05)}`

const leg = (x: number, isFar: boolean) =>
  `<path fill="${isFar ? '#c89c84' : '#f2d2b6'}" d="M${x - 11} -74H${x + 11}L${x + 9} -12H${x - 9}Z"/><path fill="${isFar ? '#3a2024' : '#54302e'}" d="M${x - 11} -16H${x + 11}L${x + 13} 0H${x - 13}Z"/>`

/** A horn that curls round the ear, with its ridges. */
const HORN = 'M-14 -34C10 -66 62 -48 60 -4C58 34 10 40 2 8C-2 -14 26 -22 32 -2'
const horn = `<path fill="none" stroke="#9c6420" stroke-width="27" stroke-linecap="round" d="${HORN}"/><path fill="none" stroke="#f2c04e" stroke-width="21" stroke-linecap="round" d="${HORN}"/><path fill="none" stroke="#c48a30" stroke-width="21" stroke-dasharray="3 12" d="${HORN}"/><path fill="none" stroke="#ffe9a4" stroke-width="4" stroke-linecap="round" opacity="0.7" d="M-8 -41C14 -62 52 -48 54 -12"/>`

/** The red sheep from its side, its head to the left, its feet at 0, 0. */
const SHEEP = [
  '<ellipse cx="8" cy="2" rx="140" ry="13" fill="#1a0c14" opacity="0.5"/>',
  leg(-44, true), leg(80, true), leg(-68, false), leg(58, false),
  '<g class="breath">',
  `<path fill="#a82836" d="${fleece(118, -128, 20, 18, 7)}"/>`,
  `<path fill="#a82836" d="${fleece(4, -112, 104, 56, 17)}"/><path fill="url(#wool)" d="${fleece(2, -122, 100, 54, 17)}"/>`,
  `<path fill="none" stroke="#ff9a80" stroke-width="5" stroke-linecap="round" opacity="0.75" d="${[[-32, -146, 13], [14, -160, 12], [58, -146, 13], [-8, -116, 13], [38, -112, 12], [84, -116, 12], [-46, -104, 11], [10, -82, 11], [62, -82, 10]].map(([x, y, size]) => curl(x!, y!, size!)).join('')}"/>`,
  '</g>',
  // The head, a ribbon and a bell at its neck.
  '<g transform="translate(-92 -168)"><g class="nod">',
  `<path fill="#b82e3a" d="${fleece(14, 22, 42, 46, 11)}"/>`,
  '<path fill="none" stroke="#2f6c8c" stroke-width="13" stroke-linecap="round" d="M-34 50Q0 76 44 58"/><path fill="none" stroke="#f2c04e" stroke-width="3" d="M-36 44Q0 69 42 52"/>',
  '<g transform="translate(-4 64)"><g class="bell"><path fill="#f2c04e" d="M-14 20C-12 6 -12 0 0 -2C12 0 12 6 14 20Z"/><path fill="#b87c28" d="M-16 19H16V24H-16Z"/><circle cy="28" r="5" fill="#b87c28"/></g></g>',
  '<path fill="#ffe6cf" d="M-22 -46C6 -52 28 -28 24 2C20 30 -16 46 -46 42C-66 38 -70 18 -58 4C-48 -10 -46 -40 -22 -46Z"/>',
  '<path fill="#f4c6ae" d="M-64 16C-58 10 -46 12 -44 20C-46 28 -58 28 -64 24Z"/><path fill="none" stroke="#9c5a4c" stroke-width="3.5" stroke-linecap="round" d="M-52 27Q-46 36 -32 32"/>',
  '<ellipse cx="-16" cy="14" rx="11" ry="7" fill="#ff9d8c" opacity="0.7"/>',
  '<g transform="translate(-27 -7)"><g class="lid"><ellipse rx="6.5" ry="8.5" fill="#2a1a1c"/><circle cx="-2" cy="-3" r="2.6" fill="#ffffff"/></g></g>',
  `<path fill="url(#wool)" d="${fleece(-16, -50, 30, 17, 9)}"/>`,
  `<g transform="translate(14 -14)">${horn}</g>`,
  '<g transform="translate(22 10)"><g class="ear"><path fill="#f2d2b6" d="M-4 -6C16 -16 44 -2 52 16C30 24 4 18 -6 8Z"/><path fill="#f0a898" d="M6 0C18 -4 34 4 40 13C26 16 12 12 4 6Z"/></g></g>',
  '</g></g>',
].join('')

/** A lamb as it leaps to the right; white yet, but for one. */
const lamb = ([wool, shade]: readonly [string, string]) =>
  [
    '<path fill="none" stroke="#e0b89c" stroke-width="9" stroke-linecap="round" d="M-24 -20L-36 -4M-14 -18L-22 0M18 -18L28 -2M26 -22L40 -8"/>',
    `<path fill="${shade}" d="${fleece(0, -32, 32, 18, 11)}"/><path fill="${wool}" d="${fleece(0, -36, 31, 17, 11)}"/><path fill="${wool}" d="${fleece(-36, -40, 7, 6, 5)}"/>`,
    `<path fill="none" stroke="${shade}" stroke-width="3" stroke-linecap="round" d="${curl(-12, -38, 7)}${curl(10, -34, 7)}"/>`,
    '<path fill="#ffe6cf" d="M28 -68C44 -72 54 -58 60 -50C64 -40 52 -34 42 -36C28 -38 20 -60 28 -68Z"/>',
    `<path fill="${wool}" d="${fleece(32, -66, 12, 8, 7)}"/>`,
    '<path fill="#e8b8a0" d="M26 -58C14 -60 8 -52 8 -46C18 -44 26 -48 30 -54Z"/><circle cx="45" cy="-55" r="3.4" fill="#2a1a1c"/>',
  ].join('')
const WOOLS = [['#fbf1e2', '#d8c2b4'], ['#e8605a', '#b43440'], ['#fbf1e2', '#d8c2b4']] as const

/** The fence the lambs leap over. */
const FENCE =
  '<path fill="#8a5a3c" d="M-50 4V-58L-43 -66L-36 -58V4ZM36 4V-58L43 -66L50 -58V4Z"/><path fill="#b07a50" d="M-66 -50H66V-39H-66ZM-66 -26H66V-15H-66Z"/><path fill="#d8a070" opacity="0.6" d="M-66 -50H66V-47H-66ZM-66 -26H66V-23H-66Z"/>'

/** A round lantern of red silk with a digit of the year on it, hung at its top. */
const lantern = (digit: string, x: number, y: number, delay: number) =>
  at(x, y, [
    `<circle cy="42" r="74" fill="url(#glow)"/><g class="sway" style="animation-delay:${delay}s">`,
    '<path stroke="#f2c04e" stroke-width="2.5" d="M0 0V14M0 72V80"/><ellipse cy="42" rx="33" ry="29" fill="url(#silk)"/><path fill="none" stroke="#8e1c2c" stroke-width="1.5" opacity="0.6" d="M0 13C-22 24 -22 60 0 71C22 60 22 24 0 13M-33 42"/><path fill="#f2c04e" d="M-13 10H13V16H-13ZM-13 68H13V74H-13Z"/><path stroke="#f2c04e" stroke-width="3" stroke-linecap="round" d="M-5 80V96M0 80V102M5 80V96"/>',
    `<text y="55" font-family="Georgia, serif" font-size="38" font-weight="700" text-anchor="middle" fill="#ffe08a">${digit}</text></g>`,
  ])

/**
 * The year on lanterns between two poles, in two rows: side by side they would
 * reach under the conversation, which leaves little room in a small window.
 */
const YEAR = [
  '<path fill="#5a3430" d="M-90 6L-87 -446H-80L-77 6ZM77 6L80 -446H87L90 6Z"/><g fill="#f2c04e"><circle cx="-83" cy="-450" r="6"/><circle cx="83" cy="-450" r="6"/></g>',
  '<path fill="none" stroke="#c89a6a" stroke-width="3" d="M-83 -440Q0 -418 83 -440M-83 -322Q0 -300 83 -322"/>',
  lantern('2', -38, -431, -1),
  lantern('0', 38, -431, -3.2),
  lantern('2', -38, -313, -0.4),
  lantern('7', 38, -313, -4.1),
].join('')

/** A cloud as on old paintings, its ends curled up. */
const cloud = (x: number, y: number, size: number, delay: number) =>
  at(x, y, [
    `<g class="drift" style="animation-delay:${delay}s"><path fill="#f6b48c" opacity="0.28" d="M-130 0C-150 -26 -116 -48 -92 -32C-84 -66 -30 -72 -16 -40C4 -62 52 -52 50 -22C74 -40 112 -24 100 0C128 -2 150 6 164 14H-170C-160 4 -146 0 -130 0Z"/><path fill="none" stroke="#ffd69c" stroke-width="3" stroke-linecap="round" opacity="0.55" d="M-170 14H164M-104 -8C-118 -24 -96 -38 -86 -24C-80 -14 -94 -8 -98 -16M-34 -16C-50 -38 -18 -54 -8 -34C-2 -20 -22 -12 -26 -26M60 -8C48 -26 76 -38 84 -22C88 -12 74 -6 70 -14"/></g>`,
  ], size)

const BLOSSOM = `<g id="plum">${many(5, i => `<circle r="6.5" cy="-7.5" transform="rotate(${i * 72})"/>`)}<circle r="3.4" fill="#ffe08a"/></g>`
const BLOSSOMS = [
  [1236, 148, 1.1], [1284, 190, 0.9], [1330, 128, 1.2], [1362, 231, 1], [1414, 120, 1.1], [1196, 190, 0.8],
  [1452, 214, 1.2], [1500, 142, 1], [1562, 196, 1.1], [1320, 246, 0.8], [1404, 276, 0.9], [1524, 212, 0.9],
] as const

/** A branch of plum, the first to bloom in the year. */
const PLUM = [
  '<path fill="none" stroke="#3a1a24" stroke-linecap="round" stroke-width="20" d="M1630 250C1560 170 1500 190 1440 160"/>',
  '<path fill="none" stroke="#3a1a24" stroke-linecap="round" stroke-width="10" d="M1470 170C1400 130 1330 170 1240 150M1540 190C1500 230 1450 220 1400 280M1500 176C1510 150 1500 140 1506 120"/>',
  '<path fill="none" stroke="#3a1a24" stroke-linecap="round" stroke-width="5" d="M1340 156C1310 170 1300 180 1280 196M1280 154C1240 164 1220 180 1190 192M1420 150C1416 130 1414 130 1414 110M1440 234C1400 226 1360 230 1320 250"/>',
  `<g fill="#ffb4bc">${BLOSSOMS.map(([x, y, size]) => `<use href="#plum" transform="translate(${x} ${y}) scale(${size})"/>`).join('')}</g>`,
].join('')

export const SHEEP_BACKDROP: Backdrop = {
  alt: 'The red sheep of 2027 on a meadow at the first sunrise of the year, and lambs that leap over a fence under lanterns with the year on them',
  tint: '#1e1218',
  draw: () =>
    drawing(
      STYLE,
      [
        linear('sky', [0, '#120e2c'], [0.35, '#3a1a44'], [0.58, '#8c2c48'], [0.74, '#e0603f'], [0.84, '#f8a858']),
        linear('far', [0, '#7c2c4a'], [1, '#54203e']),
        linear('near', [0, '#4c2440'], [1, '#2c1a34']),
        linear('grass', [0, '#3c5a3e'], [0.35, '#274030'], [1, '#101f1c']),
        linear('wool', [0, '#ee5a50'], [0.6, '#d23a42'], [1, '#b82c3a']),
        radial('silk', [0, '#ff7a50'], [0.6, '#dc3440'], [1, '#a82034']),
        radial('glow', [0, '#ff9c50', 0.5], [1, '#ff7038', 0]),
        radial('sun', [0, '#ffdc90', 0.95], [0.25, '#ffa860', 0.6], [0.6, '#ff7a50', 0.22], [1, '#ff6a48', 0]),
        BLOSSOM,
      ],
      [
        fill('url(#sky)'),
        stars(80, 400),
        '<circle class="dawn" cx="800" cy="676" r="430" fill="url(#sun)"/><circle cx="800" cy="676" r="104" fill="#ffd88c"/>',
        cloud(590, 450, 0.9, -6),
        cloud(1120, 420, 0.8, -22),
        cloud(900, 560, 0.62, -31),
        '<path fill="url(#far)" d="M0 690C120 610 240 630 360 674S640 716 800 704S1080 612 1240 604S1500 650 1600 626V1000H0Z"/>',
        '<path fill="url(#near)" d="M0 772Q220 690 480 764T960 776Q1200 700 1600 760V1000H0Z"/>',
        `<path fill="url(#grass)" d="M0 842Q380 796 800 838T${WIDTH} 830V${HEIGHT}H0Z"/>`,
        // The sun on the meadow.
        '<ellipse cx="800" cy="850" rx="460" ry="26" fill="url(#sun)" opacity="0.5"/>',
        `<path stroke="#5a8458" stroke-width="3" stroke-linecap="round" fill="none" d="${many(50, i => `M${(i * 173) % WIDTH} ${872 + ((i * 67) % 118)}l-5 -14m5 14l1 -17m-1 17l7 -12`)}"/>`,
        at(0, 70, [PLUM]),
        beside('left', MEADOW, [
          YEAR,
          at(0, 0, [FENCE], 0.8),
          many(LAMBS, i => {
            const delay = `style="animation-delay:${round((-i * HOP) / LAMBS)}s"`

            return `<g class="pass" ${delay}><ellipse cy="6" rx="30" ry="4" fill="#1a0c14" opacity="0.4"/><g class="hop" ${delay}>${at(0, 0, [lamb(WOOLS[i]!)], 0.8)}</g></g>`
          }),
          tuft(-98, 22, 0.8),
          tuft(92, 30, 0.8),
        ]),
        beside('right', MEADOW + 16, [at(20, 0, [SHEEP], 0.72), tuft(-88, 16, 0.8), tuft(112, 20, 0.7)]),
        `<g fill="#ffc4c8" opacity="0.85">${many(16, i => `<g transform="translate(${round(500 + hash(i, 501) * 1300)} -20)"><path class="petal" style="animation-delay:${round(-hash(i, 502) * 24)}s" d="M0 -6C6 -6 7 2 0 7C-7 2 -6 -6 0 -6Z"/></g>`)}</g>`,
      ],
    ),
}
