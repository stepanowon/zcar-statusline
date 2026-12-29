import { hash } from '../../shared/scene'
import { type Backdrop, HEIGHT, LEFT, RIGHT, TWINKLE, WIDTH, at, drawing, fill, linear, lower, many, radial, round, stars } from './kit'

/** A swell comes round again after this much, so it runs on without a seam. */
const SWELL = 400
/** The seconds from one leap of a dolphin to its next. */
const LAP = 7

// A leap takes the first third of a lap: evenly across, up and down as things
// fall, the nose up and then down. In the rest the dolphin turns, deep under water.
const STYLE = `${TWINKLE}
${lower('lighthouse', 45)}
.swell{animation:run 26s linear infinite}
.swell.b{animation-duration:19s;animation-direction:reverse}
.swell.c{animation-duration:14s}
.swell.d{animation-duration:10s}
.boat{animation:bob 5s ease-in-out infinite alternate}
.lamp{animation:lamp 4s ease-in-out infinite alternate}
.across{animation:across ${LAP}s linear infinite}
.up{animation:up ${LAP}s infinite}
.turn{animation:turn ${LAP}s linear infinite}
.tail{animation:tail 0.7s ease-in-out infinite alternate}
.drop{opacity:0;animation:splash ${LAP}s ease-out infinite}
@keyframes run{from{transform:translateX(0)}to{transform:translateX(-${SWELL}px)}}
@keyframes bob{from{transform:translateY(-3px) rotate(-3deg)}to{transform:translateY(3px) rotate(3deg)}}
@keyframes lamp{from{opacity:0.45}to{opacity:1}}
@keyframes across{0%{transform:translateX(-150px)}34%,40%{transform:translateX(150px)}41%,100%{transform:translateX(-150px)}}
@keyframes up{0%{transform:translateY(330px);animation-timing-function:cubic-bezier(0.33,0.67,0.67,1)}17%{transform:translateY(0);animation-timing-function:cubic-bezier(0.33,0,0.67,0.33)}34%{transform:translateY(330px)}40%,96%{transform:translateY(500px)}100%{transform:translateY(330px)}}
@keyframes turn{0%{transform:rotate(-62deg)}34%,40%{transform:rotate(62deg)}41%,100%{transform:rotate(-62deg)}}
@keyframes tail{from{transform:rotate(-8deg)}to{transform:rotate(12deg)}}
@keyframes splash{0%{transform:translate(0,34px);opacity:0}3%{opacity:0.9}14%,100%{transform:translate(var(--x),var(--y));opacity:0}}
`

/** One row of swells, a crest of foam along it. */
function swell(y: number, height: number, color: string, foam: number, name: string): string {
  const crest = `M0 ${y}${many(WIDTH / SWELL + 1, () => `c${SWELL * 0.2} 0 ${SWELL * 0.26} ${-height} ${SWELL * 0.5} ${-height}s${SWELL * 0.3} ${height} ${SWELL * 0.5} ${height}`)}`

  return `<g class="swell ${name}"><path fill="${color}" d="${crest}V${HEIGHT}H0Z"/><path fill="none" stroke="#cfeaf2" stroke-width="3" opacity="${foam}" d="${crest}"/></g>`
}

/** Drops thrown up `x` from the middle of the leap, `since` seconds into the lap. */
const splash = (x: number, y: number, since: number, delay: number, seed: number) =>
  at(x, y, [
    many(9, i => {
      const aside = round((i - 4) * 17 + (hash(i, seed) - 0.5) * 14)
      const high = round(-50 - hash(i, seed + 1) * 80)

      return `<circle class="drop" r="${round(3 + hash(i, seed + 2) * 5)}" style="--x:${aside}px;--y:${high}px;animation-delay:${round(delay + since)}s"/>`
    }),
  ])

/** A dolphin that leaps to the right over `x`, as high as `top`, or to the left if `isBack`. */
const dolphin = (x: number, top: number, isBack: boolean, delay: number, seed: number) => {
  const timed = `style="animation-delay:${delay}s"`

  return `<g transform="translate(${x} ${top}) scale(${isBack ? -1 : 1} 1)">${[
    `<g class="across" ${timed}><g class="up" ${timed}><g class="turn" ${timed}>`,
    '<g transform="translate(-84 4)"><path class="tail" fill="#6c84a8" d="M8 -10C-14 -10 -34 -8 -52 8C-36 8 -24 13 -16 21C-22 34 -20 48 -10 58C-6 42 2 26 14 10Z"/></g>',
    '<path fill="#6c84a8" d="M-8 -42C-12 -62 -28 -76 -46 -80C-38 -66 -38 -50 -36 -34Z"/>',
    '<path fill="#8ca4c4" d="M112 10C104 0 90 -4 78 -6C64 -34 30 -48 -4 -46C-46 -44 -78 -20 -98 10C-72 4 -46 6 -20 14C14 28 50 28 74 16C88 17 104 18 112 10Z"/>',
    '<path fill="#ecf4ff" d="M110 12C96 10 86 8 76 8C48 10 14 4 -14 4C-34 4 -52 6 -66 7C-48 6 -34 10 -20 14C14 28 50 28 74 16C88 17 102 18 110 12Z"/>',
    '<path fill="#6c84a8" d="M34 16C28 38 12 52 -8 56C-2 42 0 28 8 16Z"/><circle cx="66" cy="-8" r="5" fill="#1c2238"/><circle cx="67.5" cy="-9.5" r="1.6" fill="#ffffff"/>',
    '</g></g></g>',
    `<g fill="#dff2fa">${splash(-140, 860 - top, 0, delay, seed)}${splash(140, 860 - top, LAP * 0.3, delay, seed + 5)}</g>`,
  ].join('')}</g>`
}

export const WAVE_BACKDROP: Backdrop = {
  alt: 'Dolphins leaping out of the waves under the moon, by a lighthouse',
  tint: '#0c151e',
  // While one of the two is in the air.
  rest: { lap: LAP / 2, start: 1.2, spans: [[0.7, 1.7]] },
  draw: () =>
    drawing(
      STYLE,
      [
        linear('sky', [0, '#060d20'], [0.5, '#12304e'], [0.72, '#2f6078']),
        radial('halo', [0, '#dcefff', 0.45], [1, '#9fd0f0', 0]),
        radial('light', [0, '#ffe6a0', 0.9], [0.2, '#ffd27a', 0.4], [1, '#ffc860', 0]),
      ],
      [
        fill('url(#sky)'),
        stars(90, 520),
        at(1300, 210, ['<circle r="190" fill="url(#halo)"/><circle r="52" fill="#f3f0de"/><g fill="#dcd8c0"><circle cx="-16" cy="-10" r="9"/><circle cx="16" cy="14" r="12"/><circle cx="14" cy="-22" r="6"/></g>']),
        '<rect y="690" width="1600" height="310" fill="#163f57"/>',
        '<g fill="#d8eef4" opacity="0.35"><rect x="1240" y="700" width="120" height="4"/><rect x="1262" y="714" width="90" height="4"/><rect x="1230" y="728" width="110" height="4"/></g>',
        // A boat far out.
        at(1400, 722, [
          '<g class="boat"><path fill="#f2ede0" d="M4 -34V-168L84 -34Z"/><path fill="#d8674a" d="M-6 -34V-146L-62 -34Z"/><path stroke="#5a3a26" stroke-width="5" d="M0 -20V-176"/><path fill="#6b3f28" d="M-84 -26H92L64 16H-58Z"/></g>',
        ], 0.36),
        swell(752, 24, '#14506a', 0.2, 'a'),
        // The lighthouse on its rock.
        '<g class="lighthouse">',
        at(LEFT, 800, [
          '<path fill="#0f1f2a" d="M-170 30L-120 -30L-60 -52L40 -56L96 -24L160 30Z"/>',
          '<path fill="#e6e2d6" d="M-30 -54L-20 -262H20L30 -54Z"/><path fill="#c23b34" d="M-27.5 -106L-25 -158H25L27.5 -106ZM-22.5 -210L-20 -262H20L22.5 -210Z"/>',
          '<path fill="#1a2630" d="M-30 -262H30V-272H-30ZM-20 -306H20L0 -330Z"/><rect x="-15" y="-306" width="30" height="34" fill="#ffe9a8"/>',
          '<g class="lamp"><circle cy="-289" r="170" fill="url(#light)"/></g>',
        ]),
        '</g>',
        swell(812, 34, '#0f4059', 0.3, 'b'),
        // They come out from behind the next swell, and go in behind it.
        dolphin(RIGHT, 560, false, 0, 311),
        dolphin(LEFT + 10, 640, true, -LAP / 2, 321),
        swell(868, 40, '#0b3249', 0.42, 'c'),
        swell(940, 46, '#072538', 0.5, 'd'),
      ],
    ),
}
