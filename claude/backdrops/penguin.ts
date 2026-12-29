import { hash } from '../../shared/scene'
import { type Backdrop, HEIGHT, LEFT, RIGHT, TWINKLE, WIDTH, at, blur, drawing, fill, linear, many, radial, round, stars } from './kit'

const STYLE = `${TWINKLE}
.aurora{animation:drift 16s ease-in-out infinite alternate}
.aurora.b{animation-duration:21s;animation-direction:alternate-reverse}
.waddle{animation:waddle 2.4s ease-in-out infinite alternate}
.waddle.b{animation-duration:1.9s;animation-delay:-0.7s}
.floe{animation:bob 7s ease-in-out infinite alternate}
.snow{animation:fall 34s linear infinite}
@keyframes drift{from{transform:translate(-60px,8px);opacity:0.45}to{transform:translate(60px,-12px);opacity:0.8}}
@keyframes waddle{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}
@keyframes bob{from{transform:translateY(-4px)}to{transform:translateY(5px)}}
@keyframes fall{from{transform:translateY(0)}to{transform:translateY(${HEIGHT}px)}}
`

/** A penguin on its feet at `x`, `y`. */
const penguin = (x: number, y: number, scale: number, name: string) =>
  at(x, y, [
    '<ellipse cy="2" rx="50" ry="8" fill="#5f8cae" opacity="0.5"/>',
    `<g class="waddle ${name}">`,
    '<path fill="#f29a2e" d="M-36 2Q-22 -14 -6 2ZM6 2Q22 -14 36 2Z"/>',
    '<path fill="#1a2233" d="M-44 -60Q-74 -34 -62 -14Q-46 -26 -38 -44ZM44 -60Q74 -34 62 -14Q46 -26 38 -44Z"/>',
    '<path fill="#1a2233" d="M0 -168C34 -168 40 -140 40 -118C56 -84 52 -2 0 -2C-52 -2 -56 -84 -40 -118C-40 -140 -34 -168 0 -168Z"/>',
    '<path fill="#f6f8fb" d="M0 -98C32 -98 38 -10 0 -10C-38 -10 -32 -98 0 -98ZM-16 -146C-32 -144 -28 -108 0 -106C28 -108 32 -144 16 -146Q0 -146 0 -136Q0 -146 -16 -146Z"/>',
    '<circle cx="-13" cy="-130" r="5" fill="#10141e"/><circle cx="13" cy="-130" r="5" fill="#10141e"/><path fill="#f29a2e" d="M-9 -122H9L0 -108Z"/>',
    '</g>',
  ], scale)

export const PENGUIN_BACKDROP: Backdrop = {
  alt: 'Penguins on the ice beside an igloo, under the northern lights',
  tint: '#0f1822',
  draw: () =>
    drawing(
      STYLE,
      [
        linear('sky', [0, '#050b1e'], [0.6, '#123050'], [0.8, '#2f6480']),
        linear('green', [0, '#3fe0a0', 0], [0.6, '#48e8b0', 0.75], [1, '#40c8d8', 0]),
        linear('violet', [0, '#a060e0', 0], [0.6, '#8a70f0', 0.6], [1, '#40c8d8', 0]),
        linear('ice', [0, '#c8e0ee'], [1, '#7ba6c2']),
        linear('berg', [0, '#d8ecf6'], [1, '#6d9cba']),
        radial('light', [0, '#ffd080', 0.7], [1, '#ffb050', 0]),
        blur('soft', 16),
      ],
      [
        fill('url(#sky)'),
        stars(90, 560),
        '<g filter="url(#soft)"><path class="aurora" fill="url(#green)" d="M-80 330C200 160 380 420 700 260S1240 120 1700 300V480C1240 330 1000 500 700 440S200 370 -80 520Z"/><path class="aurora b" fill="url(#violet)" d="M-80 210C240 330 500 90 820 190S1360 330 1700 150V330C1340 470 1100 300 820 340S260 450 -80 380Z"/></g>',
        '<rect y="700" width="1600" height="300" fill="#1c4a66"/>',
        '<path fill="url(#berg)" opacity="0.75" d="M60 716L130 590L190 640L250 560L350 716ZM1130 716L1200 620L1262 566L1330 650L1390 610L1480 716Z"/>',
        `<g class="floe"><path fill="#b8d6e6" d="M420 768L520 742H700L760 770L640 784H470ZM940 760L1010 744H1120L1160 764L1080 776Z"/></g>`,
        `<path fill="url(#ice)" d="M0 812Q300 770 620 822T1140 818T${WIDTH} 796V${HEIGHT}H0Z"/>`,
        '<path fill="none" stroke="#eef8fd" stroke-width="5" opacity="0.8" d="M0 812Q300 770 620 822T1140 818T1600 796"/>',
        // The igloo, lit from within.
        at(LEFT, 870, [
          '<ellipse cy="2" rx="150" ry="14" fill="#5f8cae" opacity="0.5"/>',
          '<path fill="#e4f1f8" d="M-124 0A124 116 0 0 1 124 0Z"/>',
          '<g fill="none" stroke="#9cc0d6" stroke-width="3"><path d="M-118 -36H118M-98 -72H98M-60 -102H60M-70 -36V0M-84 -72V-36M-24 -72V-36M36 -72V-36M88 -72V-36M-46 -102V-72M10 -102V-72M94 -36V0"/></g>',
          '<path fill="#cfe4f0" d="M-52 0V-24A52 52 0 0 1 52 -24V0Z"/><path fill="#ffc870" d="M-34 0V-20A34 36 0 0 1 34 -20V0Z"/><ellipse cy="8" rx="110" ry="30" fill="url(#light)"/>',
        ]),
        penguin(RIGHT - 34, 886, 1.05, 'a'),
        penguin(RIGHT + 76, 906, 0.66, 'b'),
        `<g class="snow" fill="#ffffff" opacity="0.7">${many(46, i => {
          const x = round(hash(i, 101) * WIDTH)
          const y = round(hash(i, 102) * HEIGHT)
          const r = round(1.2 + hash(i, 103) * 2)

          return `<circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x}" cy="${round(y - HEIGHT)}" r="${r}"/>`
        })}</g>`,
      ],
    ),
}
