import { hash } from '../../shared/scene'
import { type Backdrop, HEIGHT, RIGHT, TWINKLE, WIDTH, at, crescent, drawing, fill, linear, many, radial, round, stars } from './kit'

/** Where the wheels meet the road. */
const ROAD = 908
/** From one dash of the road to the next. */
const DASH = 200

// The car keeps its place, and the land goes by: the road and what stands along
// it at one speed, the hills behind them slowly. Now and then the car leaps.
const STYLE = `${TWINKLE}
.land{animation:pass 5.4s linear infinite}
.hills{animation:pass 70s linear infinite}
.dashes{animation:dash 0.675s linear infinite}
.wheel{animation:turn 0.9s linear infinite}
.eye{animation:eye 1.4s ease-in-out infinite alternate}
.leap{animation:leap 11s infinite}
.pitch{animation:pitch 11s ease-in-out infinite}
.jet{opacity:0;animation:jet 11s linear infinite}
.shade{animation:shade 11s infinite}
.dust{animation:dust 1.8s linear infinite}
@keyframes pass{from{transform:translateX(0)}to{transform:translateX(-${WIDTH}px)}}
@keyframes dash{from{transform:translateX(0)}to{transform:translateX(-${DASH}px)}}
@keyframes turn{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes eye{from{transform:translateX(-13px)}to{transform:translateX(13px)}}
@keyframes leap{0%,30%{transform:translateY(0);animation-timing-function:cubic-bezier(0.33,0.67,0.67,1)}41%{transform:translateY(-190px);animation-timing-function:cubic-bezier(0.33,0,0.67,0.33)}52%,100%{transform:translateY(0)}}
@keyframes pitch{0%,29%{transform:rotate(0deg)}34%{transform:rotate(-11deg)}41%{transform:rotate(-2deg)}49%{transform:rotate(8deg)}54%,100%{transform:rotate(0deg)}}
@keyframes jet{0%,28%{opacity:0}31%,45%{opacity:1}50%,100%{opacity:0}}
@keyframes shade{0%,30%{transform:scaleX(1);opacity:1}41%{transform:scaleX(0.6);opacity:0.35}52%,100%{transform:scaleX(1);opacity:1}}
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
  '<g class="jet"><path fill="#ff7a24" d="M-112 -44C-150 -50 -176 -38 -206 -30C-176 -24 -150 -16 -112 -22Z"/><path fill="#ffe08a" d="M-112 -39C-136 -42 -152 -36 -168 -31C-152 -27 -136 -24 -112 -26Z"/></g>',
  '<path fill="#0b0c11" stroke="#5a5f70" stroke-width="2" d="M-116 -24L-118 -48L-104 -50C-96 -51 -90 -51 -84 -51L-48 -68C-36 -73 -16 -73 -6 -70L34 -49C68 -48 102 -43 118 -31V-22Q116 -13 106 -13H-106Q-116 -13 -116 -24Z"/>',
  '<path fill="url(#glass)" d="M-74 -52L-45 -65L-36 -67.5V-52ZM-30 -52V-68C-22 -69.5 -14 -69 -8 -67L22 -51Z"/>',
  '<path fill="none" stroke="#2e313c" stroke-width="2" d="M-114 -33H72M-33 -50V-17M26 -49L20 -17M40 -46L104 -39"/>',
  '<rect x="-116" y="-44" width="9" height="8" fill="#e02a24"/><path fill="#ffcf7a" d="M106 -26H117V-20H106Z"/>',
  '<path fill="#33060a" d="M76 -44L114 -36V-30L76 -36Z"/>',
  '<g transform="translate(96 -37) rotate(10)"><g class="eye"><ellipse rx="44" ry="24" fill="url(#light)" opacity="0.7"/><ellipse rx="17" ry="5" fill="url(#spot)"/></g></g>',
  wheel(-70), wheel(72),
]

export const KITT_BACKDROP: Backdrop = {
  alt: 'A black car with a red light in its nose racing along a desert road at night, and leaping',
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
          `<g fill="#a08a92">${many(4, i => `<g transform="translate(${-104 - i * 12} -8)"><circle class="dust" r="${9 + i * 2}" opacity="0.2" style="animation-delay:${round(-i * 0.45)}s"/></g>`)}</g>`,
          `<g class="leap"><g class="pitch">${car.join('')}</g></g>`,
        ], 1.14),
      ],
    ),
}
