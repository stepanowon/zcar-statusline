import { hash } from '../../shared/scene'
import { BESIDE, type Backdrop, SWAY, TRUNK, TWINKLE, WIDTH, at, beside, drawing, fill, linear, many, palm, radial, round, stars, tuft } from './kit'

// A rock that is thrown goes evenly to the side and is drawn down meanwhile, so
// it is one group in another. A group around both says how far and how high.
const STYLE = `${TWINKLE}${SWAY}${BESIDE}
.hurl{animation:hurl 3.6s linear infinite}
.loft{animation:loft 3.6s linear infinite}
.jet{animation:jet 2.6s ease-in-out infinite alternate}
.puff{animation:puff 21s linear infinite}
.glow{animation:glow 4s ease-in-out infinite alternate}
.run{animation:run 11s linear infinite}
.neck{animation:neck 9s ease-in-out infinite alternate}
.soar{animation:soar 90s linear infinite}
.flap{animation:flap 2.2s ease-in-out infinite alternate}
@keyframes hurl{from{transform:translateX(0);opacity:1}45%{opacity:1}to{transform:translateX(100px);opacity:0}}
@keyframes loft{from{transform:translateY(0);animation-timing-function:cubic-bezier(0.2,0.6,0.6,1)}42%{transform:translateY(-100px);animation-timing-function:cubic-bezier(0.4,0,0.8,0.5)}to{transform:translateY(170px)}}
@keyframes jet{from{transform:scale(0.9,0.82)}to{transform:scale(1.08,1.08)}}
@keyframes puff{from{transform:translate(0,0) scale(0.35);opacity:0}12%{opacity:0.75}60%{opacity:0.5}to{transform:translate(-330px,-400px) scale(2.3);opacity:0}}
@keyframes glow{from{opacity:0.7}to{opacity:1}}
@keyframes run{from{stroke-dashoffset:0}to{stroke-dashoffset:-240px}}
@keyframes neck{from{transform:rotate(-4deg)}to{transform:rotate(5deg)}}
@keyframes soar{from{transform:translateX(-120px)}to{transform:translateX(1720px)}}
@keyframes flap{from{transform:scaleY(1)}to{transform:scaleY(0.35)}}
`

/** The foot of the volcano, and its crater over it. */
const FOOT = 866
const CRATER = -318
const SIZE = 0.8

/** Where the lava runs down: from the crater to the foot. */
const STREAMS = [
  ['M-26 -312C-40 -262 -84 -232 -96 -176S-176 -84 -206 0', 15],
  ['M6 -308C14 -250 -8 -214 8 -160S-14 -60 14 6', 19],
  ['M34 -312C52 -262 74 -222 112 -178S168 -70 236 0', 13],
] as const

/** Lava along a path: its glow, itself and the brighter lava that moves in it. */
const lava = (path: string, wide: number) =>
  `<g fill="none" stroke-linecap="round"><path stroke="#ff5a18" stroke-opacity="0.22" stroke-width="${wide * 2.6}" d="${path}"/><path stroke="#d23a12" stroke-width="${wide}" d="${path}"/><path class="run" stroke="#ff7a24" stroke-width="${round(wide * 0.66)}" stroke-dasharray="58 16 26 20" d="${path}"/><path stroke="#ffc45a" stroke-width="${round(wide * 0.2)}" opacity="0.85" d="${path}"/></g>`

/** A gush of lava, wide where it falls apart; and all of them, by their lean, width and height. */
const JET = 'M-13 4C-12 -50 -30 -96 -24 -128C-20 -148 -10 -140 -7 -156C-4 -170 6 -170 8 -154C12 -140 22 -146 25 -126C30 -96 12 -50 13 4Z'
const JETS = [
  [-24, 0.7, 0.72, -0.8],
  [23, 0.7, 0.66, -1.9],
  [-9, 0.85, 0.9, -2.6],
  [11, 0.8, 0.86, -0.3],
  [1, 1, 1.12, -1.4],
] as const

/** A rock thrown so far to the side and so high, with its glow. */
const bomb = (i: number) => {
  const wide = (i % 2 === 0 ? 1 : -1) * round(0.35 + hash(i, 401) * 1.35)
  const high = round(0.7 + hash(i, 402) * 0.8)
  const size = 3.5 + hash(i, 403) * 4.5
  const delay = `style="animation-delay:${round(-i * 0.41)}s"`
  const oval = (by: number) => `rx="${round((size * by) / Math.abs(wide))}" ry="${round((size * by) / high)}"`

  return `<g transform="scale(${wide} ${high})"><g class="hurl" ${delay}><g class="loft" ${delay}><ellipse ${oval(2.4)} fill="#ff7a28" opacity="0.3"/><ellipse ${oval(1)} fill="#ffc45c"/></g></g></g>`
}

/** A dinosaur with a long neck, which looks to the right; the lava lights it from there. */
const dinosaur = (x: number, y: number, size: number, delay: number) =>
  at(
    x,
    y,
    [
      '<path fill="#1c2e30" d="M-30 -60V-4H-8L-6 -60ZM34 -62L38 -4H60L58 -70Z"/>',
      `<g class="neck" style="animation-delay:${delay}s;transform-origin:52px -112px"><path fill="#31504a" d="M22 -136C62 -150 74 -196 82 -246C86 -274 108 -286 130 -280C150 -276 160 -266 158 -258C156 -250 134 -252 120 -248C108 -236 110 -190 98 -150C90 -118 72 -92 44 -86Z"/><path fill="none" stroke="#ff9a58" stroke-width="4" stroke-linecap="round" opacity="0.75" d="M156 -260C150 -250 134 -252 120 -248C108 -236 110 -190 98 -150"/><circle cx="124" cy="-267" r="3.6" fill="#0e1618"/></g>`,
      '<path fill="#31504a" d="M-52 -122C-20 -150 40 -146 66 -116C84 -92 78 -62 60 -56L56 0H30L26 -48C6 -42 -20 -42 -34 -48L-38 0H-64L-68 -62C-110 -44 -150 -22 -218 -20C-160 -40 -110 -84 -52 -122Z"/>',
      '<path fill="none" stroke="#ff9a58" stroke-width="4" stroke-linecap="round" opacity="0.6" d="M74 -104C82 -84 76 -62 60 -56L56 -4M-34 -46L-38 -4"/>',
    ],
    size,
  )

const flyer = (x: number, y: number, size: number, delay: number) =>
  at(x, y, [`<path class="flap" style="animation-delay:${delay}s" d="M0 0C-14 -20 -34 -24 -58 -14C-38 -12 -24 -2 -8 8L-14 16L2 10L26 4L10 -2C22 -12 34 -16 50 -12C34 -26 14 -20 0 0Z"/>`], size)

export const VOLCANO_BACKDROP: Backdrop = {
  alt: 'A volcano erupting at night, lava running down it, and dinosaurs among palms that look on',
  tint: '#1a1216',
  draw: () =>
    drawing(
      STYLE,
      [
        linear('sky', [0, '#0c0a1c'], [0.45, '#2a1434'], [0.75, '#6c2434'], [0.9, '#b04a30'], [1, '#c8643a']),
        linear('far', [0, '#5a2838'], [1, '#341a2c']),
        linear('ground', [0, '#4a3038'], [0.4, '#2c1c28'], [1, '#160f18']),
        '<linearGradient id="rock"><stop offset="0" stop-color="#6a4c56"/><stop offset="0.5" stop-color="#4c3442"/><stop offset="1" stop-color="#2a1c2a"/></linearGradient>',
        linear('jet', [0, '#ff8a30', 0], [0.3, '#ff7a24', 0.9], [0.7, '#ffb848'], [1, '#fff0b0']),
        radial('light', [0, '#ff8a3c', 0.6], [0.4, '#f0501c', 0.24], [1, '#e04018', 0]),
        radial('smoke', [0, '#8a6a70', 0.8], [0.55, '#5e4854', 0.45], [1, '#4a3a48', 0]),
        TRUNK,
      ],
      [
        fill('url(#sky)'),
        stars(110, 460),
        `<g class="soar" style="animation-delay:-38s" fill="#1c1022">${flyer(0, 470, 0.9, 0)}${flyer(-92, 512, 0.62, -0.9)}${flyer(-150, 456, 0.5, -1.7)}</g>`,
        `<path fill="url(#far)" d="M0 760L90 706L170 740L270 660L350 716L440 690L560 752L690 700L800 744L940 690L1060 738L1200 700L1340 742L1480 690L${WIDTH} 730V1000H0Z"/>`,
        beside('right', FOOT, [
          at(0, 0, [
            at(0, CRATER, ['<circle class="glow" r="430" fill="url(#light)"/>', many(9, i => `<circle class="puff" r="74" cy="-40" fill="url(#smoke)" style="animation-delay:${round(-i * 2.35)}s"/>`)]),
            '<path fill="url(#rock)" d="M-430 40C-250 -20 -132 -190 -66 -322L-40 -314L-14 -320L16 -312L42 -320L66 -314C132 -190 250 -20 430 40Z"/>',
            '<path fill="#1c1220" opacity="0.4" d="M66 -314C132 -190 250 -20 430 40H190C140 -60 120 -110 92 -150C84 -210 60 -250 66 -314ZM-150 -176C-150 -120 -200 -60 -260 -10C-230 -14 -170 -50 -140 -90ZM-40 -226C-60 -170 -40 -120 -70 -50C-40 -80 -20 -150 -40 -226Z"/>',
            ...STREAMS.map(([path, wide]) => lava(path, wide)),
            at(0, CRATER, [
              '<ellipse rx="56" ry="9" fill="#ffb448"/>',
              ...JETS.map(([turn, wide, high, delay]) => `<g transform="rotate(${turn}) scale(${wide} ${high})"><path class="jet" style="animation-delay:${delay}s" fill="url(#jet)" d="${JET}"/></g>`),
              many(18, bomb),
            ]),
          ], SIZE),
        ]),
        `<path fill="url(#ground)" d="M0 850Q260 818 520 858Q800 896 1060 862Q1330 832 ${WIDTH} 866V1000H0Z"/>`,
        // The lava goes on over the ground in front.
        beside('right', FOOT, [
          lava('M-165 -8C-170 14 -150 26 -170 44', 12),
          lava('M189 -8C204 20 160 42 196 70S220 110 240 150', 12),
          lava('M11 -8C20 24 -60 30 -150 46S-330 74 -410 150', 18),
        ]),
        beside('left', 0, [
          palm(-196, 880, 270, -34, 0.9, -1),
          palm(178, 884, 200, 40, 0.74, -4.2),
          dinosaur(-20, 888, 0.88, -2),
          dinosaur(118, 922, 0.42, -6),
          tuft(-170, 904, 1),
          tuft(-96, 934, 0.8),
          tuft(196, 922, 0.95),
        ]),
        // Embers that settle on the ground.
        `<g fill="#ff8a3c">${many(16, i => `<circle class="twinkle" style="animation-delay:${-i % 7}s" cx="${round(hash(i, 411) * WIDTH)}" cy="${round(900 + hash(i, 412) * 90)}" r="${round(1.6 + hash(i, 413) * 1.8)}"/>`)}</g>`,
      ],
    ),
}
