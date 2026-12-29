import { hash } from '../../shared/scene'
import { type Backdrop, HEIGHT, RIGHT, TWINKLE, WIDTH, at, crescent, drawing, fill, linear, many, radial, round, stars } from './kit'

/** Where the wheels meet the road. */
const ROAD = 908
/** From one dash of the road to the next. */
const DASH = 200
/** The seconds for a drive, a flight and the landing. */
const LAP = 26

// The car keeps its place, and the land goes by: the road and what stands along
// it at one speed, the hills behind them slowly. As it drives, the car rises little
// by little, flies along above the road for a while, and comes down as gently.
const STYLE = `${TWINKLE}
.land{animation:pass 5.4s linear infinite}
.hills{animation:pass 70s linear infinite}
.dashes{animation:dash 0.675s linear infinite}
.wheel{animation:turn 0.9s linear infinite}
.eye{animation:eye 1.4s ease-in-out infinite alternate}
.fly{animation:fly ${LAP}s ease-in-out infinite}
.pitch{animation:pitch ${LAP}s ease-in-out infinite}
.jet{opacity:0;animation:jet ${LAP}s ease-in-out infinite}
.flame{animation:flame 0.7s ease-in-out infinite alternate}
.shade{animation:shade ${LAP}s ease-in-out infinite}
.trail{animation:trail ${LAP}s linear infinite}
.dust{animation:dust 1.8s linear infinite}
@keyframes pass{from{transform:translateX(0)}to{transform:translateX(-${WIDTH}px)}}
@keyframes dash{from{transform:translateX(0)}to{transform:translateX(-${DASH}px)}}
@keyframes turn{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes eye{from{transform:translateX(-13px)}to{transform:translateX(13px)}}
@keyframes fly{0%,16%{transform:translateY(0)}44%{transform:translateY(-270px)}51%{transform:translateY(-256px)}58%{transform:translateY(-272px)}65%{transform:translateY(-258px)}70%{transform:translateY(-268px)}94%,100%{transform:translateY(0)}}
@keyframes pitch{0%,14%{transform:rotate(0deg)}24%,34%{transform:rotate(-8deg)}46%{transform:rotate(-1deg)}58%{transform:rotate(-2deg)}70%{transform:rotate(0deg)}80%{transform:rotate(5deg)}89%{transform:rotate(-2deg)}95%,100%{transform:rotate(0deg)}}
@keyframes jet{0%,13%{opacity:0}22%,72%{opacity:1}86%,100%{opacity:0}}
@keyframes flame{from{transform:scaleX(0.86)}to{transform:scaleX(1.1)}}
@keyframes shade{0%,16%{transform:scaleX(1);opacity:1}44%,70%{transform:scaleX(0.55);opacity:0.25}94%,100%{transform:scaleX(1);opacity:1}}
@keyframes trail{0%,16%{opacity:1}23%,91%{opacity:0}96%,100%{opacity:1}}
@keyframes dust{from{transform:translate(20px,0) scale(0.4);opacity:0.5}to{transform:translate(-90px,-16px) scale(1.5);opacity:0}}
`

/** What passes by, once in view and once after it, so that it never ends. */
const passing = (draw: (x: number) => string) => draw(0) + draw(WIDTH)

const cactus = (x: number, scale: number) =>
  at(x, 842, [
    '<g fill="none" stroke="#1d3a30" stroke-linecap="round" stroke-width="30"><path d="M0 0V-190"/><path stroke-width="20" d="M0 -70H-48V-124M0 -96H46V-150"/></g>',
    '<path stroke="#2f5a48" stroke-width="3" fill="none" d="M-6 -4V-188M6 -4V-188"/>',
  ], scale)

const roadSign = (x: number) =>
  at(x, 842, [
    '<path stroke="#8b8791" stroke-width="7" d="M0 0V-100"/>',
    '<path fill="#e0a83a" stroke="#2a2118" stroke-width="4" d="M0 -174L40 -134L0 -94L-40 -134Z"/>',
    '<path fill="none" stroke="#2a2118" stroke-width="7" stroke-linecap="round" d="M-8 -116C-8 -134 10 -134 8 -152"/>',
  ])

const wheel = (x: number) =>
  at(x, -18, [
    '<circle r="19" fill="#050507"/><g class="wheel"><circle r="11.5" fill="#8d92a2"/><path stroke="#23252e" stroke-width="4" d="M-11 0H11M0 -11V11"/></g><circle r="3.5" fill="#d8dce8"/>',
  ])

/** The car from its side, its nose to the right and its wheels on the ground. */
const car = [
  '<g class="jet"><g transform="translate(-112 -33)"><g class="flame"><path fill="#ff7a24" d="M0 -11C-38 -17 -64 -5 -94 3C-64 9 -38 17 0 11Z"/><path fill="#ffe08a" d="M0 -6C-24 -9 -40 -3 -56 2C-40 6 -24 9 0 7Z"/></g></g></g>',
  '<path fill="#0b0c11" stroke="#5a5f70" stroke-width="2" d="M-116 -24L-118 -48L-104 -50C-96 -51 -90 -51 -84 -51L-48 -68C-36 -73 -16 -73 -6 -70L34 -49C68 -48 102 -43 118 -31V-22Q116 -13 106 -13H-106Q-116 -13 -116 -24Z"/>',
  '<path fill="url(#glass)" d="M-74 -52L-45 -65L-36 -67.5V-52ZM-30 -52V-68C-22 -69.5 -14 -69 -8 -67L22 -51Z"/>',
  '<path fill="none" stroke="#2e313c" stroke-width="2" d="M-114 -33H72M-33 -50V-17M26 -49L20 -17M40 -46L104 -39"/>',
  '<rect x="-116" y="-44" width="9" height="8" fill="#e02a24"/><path fill="#ffcf7a" d="M106 -26H117V-20H106Z"/>',
  '<path fill="#33060a" d="M76 -44L114 -36V-30L76 -36Z"/>',
  '<g transform="translate(96 -37) rotate(10)"><g class="eye"><ellipse rx="44" ry="24" fill="url(#light)" opacity="0.7"/><ellipse rx="17" ry="5" fill="url(#spot)"/></g></g>',
  wheel(-70), wheel(72),
]

export const KITT_BACKDROP: Backdrop = {
  alt: 'A black car with a red light in its nose racing along a desert road at night, and slowly taking off',
  tint: '#14121a',
  draw: () =>
    drawing(
      STYLE,
      [
        linear('sky', [0, '#070a1c'], [0.45, '#1c1c40'], [0.68, '#64375a'], [0.78, '#b4583f']),
        linear('sand', [0, '#4a2e38'], [1, '#150d14']),
        linear('road', [0, '#34333d'], [1, '#17171d']),
        linear('glass', [0, '#6a82a6'], [1, '#26344c']),
        radial('light', [0, '#ff2a20', 0.7], [1, '#ff2a20', 0]),
        radial('spot', [0, '#ffe0d8'], [0.3, '#ff4a38'], [1, '#ff1c10', 0]),
      ],
      [
        fill('url(#sky)'),
        stars(100, 520),
        crescent(1270, 170),
        `<g class="hills">${passing(x => `<g transform="translate(${x} 0)"><path fill="#4b2a48" d="M0 762V650H60L84 576H250L276 650H420L520 742H700L740 690H860L900 742H1120L1180 660H1236L1256 590H1400L1424 650H1601V762Z"/></g>`)}</g>`,
        '<path fill="#33203a" d="M0 770L160 720L420 748L700 726L980 750L1300 716L1600 744V810H0Z"/>',
        `<rect y="764" width="${WIDTH}" height="${HEIGHT - 764}" fill="url(#sand)"/>`,
        `<g class="land">${passing(x => cactus(x + 180, 1) + roadSign(x + 520) + cactus(x + 860, 0.7) + cactus(x + 1240, 0.86) + roadSign(x + 1470)
          + `<g fill="#5e3c44">${many(14, i => `<ellipse cx="${round(x + hash(i, 301) * WIDTH)}" cy="${round(800 + hash(i, 302) * 36)}" rx="${round(9 + hash(i, 303) * 16)}" ry="4"/>`)}</g>`)}</g>`,
        `<path fill="url(#road)" d="M0 850H${WIDTH}V964H0Z"/><path stroke="#7a7480" stroke-width="3" d="M0 852H${WIDTH}"/>`,
        `<path class="dashes" stroke="#d9b45a" stroke-width="5" stroke-dasharray="110 ${DASH - 110}" opacity="0.8" d="M0 942H${WIDTH + DASH}"/>`,
        at(RIGHT + 10, ROAD, [
          '<g class="shade"><ellipse cy="2" rx="126" ry="9" fill="#08080b"/><ellipse cx="80" cy="4" rx="120" ry="16" fill="url(#light)"/></g>',
          `<g class="trail" fill="#a08a92">${many(4, i => `<g transform="translate(${-104 - i * 12} -8)"><circle class="dust" r="${9 + i * 2}" opacity="0.2" style="animation-delay:${round(-i * 0.45)}s"/></g>`)}</g>`,
          `<g class="fly"><g class="pitch">${car.join('')}</g></g>`,
        ], 1.14),
      ],
    ),
}
