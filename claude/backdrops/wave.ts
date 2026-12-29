import { type Backdrop, HEIGHT, LEFT, RIGHT, TWINKLE, WIDTH, at, drawing, fill, linear, many, radial, stars } from './kit'

/** A swell comes round again after this much, so it runs on without a seam. */
const SWELL = 400

const STYLE = `${TWINKLE}
.swell{animation:run 26s linear infinite}
.swell.b{animation-duration:19s;animation-direction:reverse}
.swell.c{animation-duration:14s}
.swell.d{animation-duration:10s}
.boat{animation:bob 5s ease-in-out infinite alternate}
.lamp{animation:lamp 4s ease-in-out infinite alternate}
@keyframes run{from{transform:translateX(0)}to{transform:translateX(-${SWELL}px)}}
@keyframes bob{from{transform:translateY(-7px) rotate(-3deg)}to{transform:translateY(8px) rotate(3deg)}}
@keyframes lamp{from{opacity:0.45}to{opacity:1}}
`

/** One row of swells, a crest of foam along it. */
function swell(y: number, height: number, color: string, foam: number, name: string): string {
  const crest = `M0 ${y}${many(WIDTH / SWELL + 1, () => `c${SWELL * 0.2} 0 ${SWELL * 0.26} ${-height} ${SWELL * 0.5} ${-height}s${SWELL * 0.3} ${height} ${SWELL * 0.5} ${height}`)}`

  return `<g class="swell ${name}"><path fill="${color}" d="${crest}V${HEIGHT}H0Z"/><path fill="none" stroke="#cfeaf2" stroke-width="3" opacity="${foam}" d="${crest}"/></g>`
}

export const WAVE_BACKDROP: Backdrop = {
  alt: 'Waves under the moon, a lighthouse and a sailing boat',
  tint: '#0c151e',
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
        swell(752, 24, '#14506a', 0.2, 'a'),
        // The lighthouse on its rock.
        at(LEFT, 800, [
          '<path fill="#0f1f2a" d="M-170 30L-120 -30L-60 -52L40 -56L96 -24L160 30Z"/>',
          '<path fill="#e6e2d6" d="M-30 -54L-20 -262H20L30 -54Z"/><path fill="#c23b34" d="M-27.5 -106L-25 -158H25L27.5 -106ZM-22.5 -210L-20 -262H20L22.5 -210Z"/>',
          '<path fill="#1a2630" d="M-30 -262H30V-272H-30ZM-20 -306H20L0 -330Z"/><rect x="-15" y="-306" width="30" height="34" fill="#ffe9a8"/>',
          '<g class="lamp"><circle cy="-289" r="170" fill="url(#light)"/></g>',
        ]),
        swell(812, 34, '#0f4059', 0.3, 'b'),
        at(RIGHT, 822, [
          '<g class="boat"><path fill="#f2ede0" d="M4 -34V-168L84 -34Z"/><path fill="#d8674a" d="M-6 -34V-146L-62 -34Z"/><path stroke="#5a3a26" stroke-width="5" d="M0 -20V-176"/><path fill="#6b3f28" d="M-84 -26H92L64 16H-58Z"/><path fill="#8f5a3a" d="M-84 -26H92L87 -17H-78Z"/></g>',
        ]),
        swell(868, 40, '#0b3249', 0.42, 'c'),
        swell(940, 46, '#072538', 0.5, 'd'),
      ],
    ),
}
