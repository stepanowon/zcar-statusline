import { hash } from '../../shared/scene'
import { type Backdrop, HEIGHT, LEFT, RIGHT, WIDTH, at, blur, drawing, fill, linear, lower, many, round } from './kit'

const STYLE = `
${lower('high', 60)}
.ray{animation:ray 9s ease-in-out infinite alternate}
.ray.b{animation-duration:12s;animation-direction:alternate-reverse}
.weed{animation:weed 5s ease-in-out infinite alternate}
.swim{animation:hover 6s ease-in-out infinite alternate}
.fin{animation:fin 1.2s ease-in-out infinite alternate}
.bubble{fill:#c8f0ff;fill-opacity:0.2;stroke:#d8f6ff;stroke-width:1.5;opacity:0.7;animation:rise 12s linear infinite}
.shoal{animation:cross 48s linear infinite}
@keyframes ray{from{transform:translateX(-50px);opacity:0.5}to{transform:translateX(50px);opacity:0.95}}
@keyframes weed{from{transform:skewX(-6deg)}to{transform:skewX(6deg)}}
@keyframes hover{from{transform:translate(-16px,-12px)}to{transform:translate(18px,14px)}}
@keyframes fin{from{transform:scaleX(1)}to{transform:scaleX(0.72)}}
@keyframes rise{from{transform:translateY(300px);opacity:0}15%{opacity:0.8}85%{opacity:0.7}to{transform:translateY(-440px);opacity:0}}
@keyframes cross{from{transform:translateX(-1100px)}to{transform:translateX(1020px)}}
`

const weed = (x: number, y: number, height: number, color: string, delay: number) =>
  at(x, y, [
    `<path class="weed" style="animation-delay:${delay}s" fill="none" stroke="${color}" stroke-width="15" stroke-linecap="round" d="M0 0C-26 ${-height * 0.25} 26 ${-height * 0.45} 0 ${-height * 0.65}S14 ${-height * 0.9} 4 ${-height}"/>`,
  ])

const bubbles = (x: number, y: number, seed: number) =>
  many(9, i => {
    const r = round(3 + hash(i, seed) * 8)

    return `<circle class="bubble" cx="${round(x + (hash(i, seed + 1) - 0.5) * 130)}" cy="${round(y - hash(i, seed + 2) * 380)}" r="${r}" style="animation-duration:${round(9 + hash(i, seed + 3) * 7)}s;animation-delay:${round(-hash(i, seed + 4) * 16)}s"/>`
  })

export const FISH_BACKDROP: Backdrop = {
  alt: 'Fish among seaweed and corals at the bottom of the sea',
  tint: '#0a171e',
  draw: () =>
    drawing(
      STYLE,
      [
        linear('sea', [0, '#1f7a9a'], [0.35, '#0f4a6e'], [1, '#061c34']),
        linear('beam', [0, '#c8f4ff', 0.34], [1, '#c8f4ff', 0]),
        linear('sand', [0, '#8a7a5e'], [1, '#33302e']),
        linear('scales', [0, '#ffb03a'], [1, '#e8601e']),
        blur('soft', 10),
      ],
      [
        fill('url(#sea)'),
        '<g filter="url(#soft)"><path class="ray" fill="url(#beam)" d="M120 -20H230L420 760H150ZM980 -20H1060L1130 720H930Z"/><path class="ray b" fill="url(#beam)" d="M330 -20H400L640 700H470ZM1240 -20H1370L1440 800H1190Z"/></g>',
        '<path fill="#0b3350" d="M0 800L90 700L200 740L330 640L450 760L700 790L980 750L1150 780L1260 660L1390 730L1500 640L1600 720V1000H0Z"/>',
        // A shoal that comes by, far off.
        `<g class="shoal" fill="#6ab4c8" opacity="0.65">${many(9, i => `<g transform="translate(${round(620 + hash(i, 231) * 260)} ${round(300 + hash(i, 232) * 170)})"><path d="M26 0Q8 -13 -14 0Q8 13 26 0ZM-10 0L-26 -10V10Z"/></g>`)}</g>`,
        `<path fill="url(#sand)" d="M0 880Q240 840 520 880T1040 876T${WIDTH} 862V${HEIGHT}H0Z"/>`,
        weed(LEFT - 90, 890, 260, '#2f8a5e', 0), weed(LEFT - 56, 896, 190, '#3fa86e', -1.6), weed(LEFT - 118, 900, 160, '#25704e', -3),
        weed(RIGHT + 96, 890, 280, '#2f8a5e', -2.2), weed(RIGHT + 66, 898, 180, '#3fa86e', -0.8), weed(RIGHT + 122, 900, 200, '#25704e', -3.6),
        // Corals, a stone and a starfish.
        at(LEFT + 60, 900, [
          '<g fill="none" stroke="#e8607a" stroke-linecap="round" stroke-width="15"><path d="M0 0V-104M0 -36C-34 -44 -42 -70 -42 -98M0 -56C30 -64 40 -84 40 -120M-42 -66C-60 -74 -64 -86 -64 -104M40 -84C56 -90 62 -100 62 -114"/></g>',
        ]),
        at(RIGHT - 80, 904, [
          '<path fill="#4a4a5a" d="M-64 0C-66 -44 -30 -62 4 -56C40 -52 60 -26 58 0Z"/><path fill="#5e5e70" d="M-46 -22C-40 -44 -16 -52 6 -48C-10 -40 -30 -36 -46 -22Z"/>',
          '<g fill="#b070d8"><ellipse cx="70" cy="-26" rx="9" ry="28"/><ellipse cx="88" cy="-34" rx="10" ry="36"/><ellipse cx="107" cy="-22" rx="9" ry="24"/></g>',
        ]),
        at(LEFT - 10, 934, ['<path fill="#ffa04a" d="M0 -26L8 -8L27 -6L13 7L17 26L0 16L-17 26L-13 7L-27 -6L-8 -8Z"/>']),
        // The large fish, and a small one that looks at it.
        '<g class="high">',
        at(RIGHT, 520, [
          '<g class="swim"><g transform="translate(62 0)"><path class="fin" fill="#f07a24" d="M-6 0C22 -14 40 -44 62 -48C52 -20 52 20 62 48C40 44 22 14 -6 0Z"/></g>',
          '<path fill="#f07a24" d="M-26 -44C-10 -82 34 -78 48 -62L38 -26ZM-6 42C0 66 26 72 36 64L30 30Z"/><path fill="url(#scales)" d="M-92 4C-70 -46 -14 -62 34 -38Q58 -24 70 0Q58 24 34 38C-14 60 -70 46 -92 4Z"/>',
          '<path fill="#fff6e6" d="M-42 -45Q-18 0 -42 43Q-28 49 -14 49Q8 0 -14 -50Q-28 -50 -42 -45ZM28 -41Q44 0 28 41L42 34Q56 0 42 -34Z"/><path fill="#ffc870" d="M0 6C18 -4 30 4 34 18C20 24 6 20 0 6Z"/>',
          '<circle cx="-60" cy="-8" r="11" fill="#ffffff"/><circle cx="-63" cy="-8" r="6" fill="#14202c"/><path fill="none" stroke="#9a3c14" stroke-width="3" stroke-linecap="round" d="M-88 12Q-78 18 -72 12"/></g>',
        ], 1.1),
        at(LEFT + 20, 430, [
          '<g class="swim" style="animation-delay:-3s"><g transform="translate(-34 0)"><path class="fin" fill="#2a7ad0" d="M4 0C-12 -6 -22 -22 -34 -24Q-26 0 -34 24C-22 22 -12 6 4 0Z"/></g><path fill="#4aa0f0" d="M54 2C40 -28 6 -36 -22 -20Q-34 -12 -40 0Q-34 12 -22 20C6 34 40 28 54 2Z"/><path fill="#ffe070" d="M10 -30Q22 0 10 30Q0 32 -8 28Q4 0 -8 -28Q0 -32 10 -30Z"/><circle cx="34" cy="-5" r="7" fill="#ffffff"/><circle cx="36" cy="-5" r="4" fill="#14202c"/></g>',
        ]),
        '</g>',
        bubbles(RIGHT - 60, 800, 241),
        bubbles(LEFT + 40, 800, 251),
      ],
    ),
}
