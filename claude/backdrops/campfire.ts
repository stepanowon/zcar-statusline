import { hash } from '../../shared/scene'
import {
  type Backdrop, HEIGHT, LEFT, RIGHT, TWINKLE, WIDTH,
  at, blur, crescent, drawing, fill, forest, linear, many, radial, round, stars,
} from './kit'

/** Sparks rise past where they stand. */
const sparks = () =>
  many(16, i => {
    const x = round((hash(i, 21) - 0.5) * 110)
    const y = round(-120 - hash(i, 22) * 190)
    const time = round(4 + hash(i, 23) * 4)

    return `<circle class="spark" cx="${x}" cy="${y}" r="${round(1.4 + hash(i, 24) * 1.8)}" style="animation-duration:${time}s;animation-delay:${round(-hash(i, 25) * 8)}s"/>`
  })

const stones = () =>
  many(9, i => {
    const angle = Math.PI * (i / 8)

    return `<ellipse cx="${round(-Math.cos(angle) * 98)}" cy="${round(14 + Math.sin(angle) * 20)}" rx="${round(16 + hash(i, 31) * 5)}" ry="${round(10 + hash(i, 32) * 3)}"/>`
  })

const STYLE = `${TWINKLE}
.glow{animation:glow 2.6s ease-in-out infinite alternate}
.flame{animation:sway 2.2s ease-in-out infinite alternate}
.flame.b{animation-duration:1.7s;animation-delay:-0.6s}
.flame.c{animation-duration:1.4s;animation-delay:-0.9s}
.side{animation:lick 1.9s ease-in-out infinite alternate}
.side.b{animation-duration:1.5s;animation-delay:-0.7s}
.spark{fill:#ffb347;opacity:0.7;animation:rise 6s linear infinite}
.smoke{opacity:0.16;animation:drift 14s ease-in-out infinite alternate}
@keyframes glow{from{opacity:0.78}to{opacity:1}}
@keyframes sway{from{transform:skewX(-4deg) scaleY(0.92)}to{transform:skewX(4deg) scaleY(1.07)}}
@keyframes lick{from{transform:skewX(5deg) scaleY(0.8)}to{transform:skewX(-5deg) scaleY(1.1)}}
@keyframes rise{from{transform:translate(0,130px);opacity:0}25%{opacity:0.9}to{transform:translate(26px,-170px);opacity:0}}
@keyframes drift{from{transform:translate(-14px,0)}to{transform:translate(22px,-16px)}}
`

export const CAMPFIRE_BACKDROP: Backdrop = {
  alt: 'A campfire beside a tent in a pine forest at night',
  tint: '#17120f',
  draw: () =>
    drawing(
      STYLE,
      [
        linear('sky', [0, '#070b1a'], [0.5, '#14203a'], [0.8, '#33324a']),
        linear('ground', [0, '#1b1a1c'], [1, '#0b0a0c']),
        radial('light', [0, '#ff9a3c', 0.62], [0.35, '#f0641e', 0.26], [1, '#d9480f', 0]),
        linear('canvas', [0, '#7a4a2a'], [1, '#d98a3d']),
        linear('outer', [0, '#d8330f'], [0.6, '#f2641a'], [1, '#ff8a26']),
        linear('haze', [0, '#cfc6c0', 0], [0.7, '#cfc6c0'], [1, '#cfc6c0', 0]),
        blur('soft', 13),
      ],
      [
        fill('url(#sky)'),
        stars(90, 560),
        crescent(330, 190),
        `<path fill="#1a2238" d="M0 700L180 590L330 665L560 540L760 660L980 570L1190 670L1380 580L1600 680V${HEIGHT}H0Z"/>`,
        `<path fill="#121a2a" d="${forest(30, 790, 170, 41)}M0 770H${WIDTH}V${HEIGHT}H0Z"/>`,
        `<path fill="#0b1019" d="${forest(17, 835, 290, 51)}"/>`,
        `<path fill="url(#ground)" d="M0 822Q400 796 800 820T${WIDTH} 812V${HEIGHT}H0Z"/>`,
        // The tent, lit from within.
        at(LEFT, 850, [
          '<ellipse cy="4" rx="170" ry="20" fill="#e08a3a" opacity="0.14"/>',
          '<path fill="#5a3420" d="M-20 -132L44 -140L134 0H70Z"/>',
          '<path fill="url(#canvas)" d="M-20 -132L70 0H-116Z"/>',
          '<path fill="#ffd08a" d="M-20 -96L10 0H-46Z"/>',
        ]),
        // The fire: its light, the wood, the flames and what rises from them.
        at(RIGHT, 880, [
          '<g class="glow"><circle cy="-60" r="400" fill="url(#light)"/><ellipse cy="26" rx="330" ry="58" fill="url(#light)"/></g>',
          '<path class="smoke" fill="none" stroke="url(#haze)" stroke-width="40" filter="url(#soft)" d="M4 -250C-30 -330 46 -390 10 -480S40 -620 16 -700"/>',
          `<g fill="#3b3431">${stones()}</g>`,
          '<g stroke-linecap="round" stroke-width="24"><path stroke="#4a2a18" d="M-76 14L58 -18"/><path stroke="#63381f" d="M76 14L-58 -18"/></g>',
          '<path class="side" fill="url(#outer)" d="M-54 0C-84 -34 -58 -62 -56 -108C-34 -80 -18 -50 -20 0Z"/>',
          '<path class="side b" fill="url(#outer)" d="M54 0C84 -30 62 -66 52 -122C32 -86 18 -50 20 0Z"/>',
          '<path class="flame" fill="url(#outer)" d="M-46 2C-78 -58 -30 -96 -24 -150C-8 -128 -4 -190 10 -224C16 -172 62 -122 54 -56C52 -22 34 2 0 4Z"/>',
          '<path class="flame b" fill="#ffae35" d="M-30 2C-50 -44 -16 -70 -10 -112C4 -92 6 -128 12 -150C18 -108 42 -84 36 -40C34 -14 20 2 0 4Z"/>',
          '<path class="flame c" fill="#ffe9a3" d="M-16 2C-28 -26 -6 -44 0 -78C10 -54 24 -40 19 -20C17 -6 10 2 0 4Z"/>',
          '<path stroke="#7a4425" stroke-width="22" stroke-linecap="round" d="M-66 22H62"/>',
          sparks(),
        ]),
      ],
    ),
}
