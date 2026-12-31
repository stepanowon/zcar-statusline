import { BESIDE, type Backdrop, TWINKLE, WIDTH, at, beside, crescent, drawing, fill, linear, many, radial, round, stars, tuft } from './kit'

const CELLS = 5
/** The seconds in which the gleam goes through all cells once. */
const LAP = 7.5

const STYLE = `${TWINKLE}${BESIDE}
.spin{animation:spin 9s linear infinite}
.cell{animation:cell ${LAP}s ease-in-out infinite}
.flow{animation:flow 2.4s linear infinite}
.glow{animation:glow 4s ease-in-out infinite alternate}
.nod{animation:nod 5s ease-in-out infinite alternate}
.bar{animation:bar 4.5s ease-in-out infinite alternate}
.haze{animation:haze 60s ease-in-out infinite alternate}
@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes cell{0%,to{opacity:0}20%{opacity:0.75}42%{opacity:0}}
@keyframes flow{from{stroke-dashoffset:0}to{stroke-dashoffset:-96px}}
@keyframes glow{from{opacity:0.7}to{opacity:1}}
@keyframes nod{from{transform:rotate(-2deg)}to{transform:rotate(4deg)}}
@keyframes bar{from{transform:scaleX(0.35)}to{transform:scaleX(1)}}
@keyframes haze{from{transform:translateX(-60px)}to{transform:translateX(60px)}}
`

const BLADE = 'M-3 0C-9 -20 -7 -64 0 -118C5 -64 8 -20 3 0Z'
/** A wind turbine whose foot is at `x`, `y`; its blades turn, as large as it. */
const turbine = (x: number, y: number, size: number, delay: number) =>
  at(
    x,
    y,
    [
      '<path fill="url(#mast)" d="M-5 -250H5L10 0H-10Z"/>',
      at(0, -252, [
        `<g class="spin" style="animation-delay:${delay}s" fill="#dce6f2">${[0, 120, 240].map(turn => `<path transform="rotate(${turn})" d="${BLADE}"/>`).join('')}</g><circle r="9" fill="#f4f8fc"/>`,
      ]),
    ],
    size,
  )

/** The cable that the power runs along: itself, and the sparks in it. */
const cable = (path: string) =>
  `<g fill="none" stroke-linecap="round"><path stroke="#0a121c" stroke-width="11" d="${path}"/><path stroke="#34485a" stroke-width="6" d="${path}"/><path class="flow" stroke="#8cf8b0" stroke-width="4" stroke-dasharray="14 82" d="${path}"/></g>`

const BOLT = 'M14 -52L-26 8H-4L-14 52L28 -12H4Z'

/** A robot that dozes while it is charged; the light of the battery is on its right. */
const robot = at(0, 0, [
  '<ellipse cx="4" cy="4" rx="104" ry="14" fill="#050a10" opacity="0.45"/>',
  '<path fill="#4c6074" d="M-52 -34H-14V0H-60Q-60 -26 -52 -34ZM14 -34H52Q60 -26 60 0H14Z"/><path fill="#6c8298" d="M-46 -46H46V-28H-46Z"/>',
  '<path fill="none" stroke="#566c82" stroke-width="17" stroke-linecap="round" d="M-60 -112Q-92 -84 -76 -46M60 -112Q92 -84 76 -46"/>',
  '<rect x="-62" y="-136" width="124" height="98" rx="20" fill="url(#shell)"/><rect x="-36" y="-108" width="72" height="34" rx="8" fill="#0e1a22"/><g transform="translate(-30 -91)"><rect class="bar" y="-10" width="60" height="20" rx="4" fill="#44d880"/></g>',
  '<g class="nod" style="transform-origin:0 -140px"><path fill="#566c82" d="M-14 -152H14V-134H-14Z"/><rect x="-74" y="-244" width="148" height="98" rx="30" fill="url(#shell)"/><rect x="-56" y="-226" width="112" height="62" rx="20" fill="#0e1a22"/><path fill="none" stroke="#8cf8b0" stroke-width="6" stroke-linecap="round" d="M-36 -198Q-25 -188 -14 -198M14 -198Q25 -188 36 -198M-8 -180Q0 -174 8 -180"/><path fill="none" stroke="#8ca0b4" stroke-width="6" d="M0 -244V-268"/><circle class="glow" cy="-276" r="10" fill="#ffd048"/><path fill="none" stroke="#b8f8cc" stroke-width="4" stroke-linecap="round" opacity="0.6" d="M62 -232Q72 -222 72 -204V-182"/></g>',
])

export const BATTERY_BACKDROP: Backdrop = {
  alt: 'A robot dozing on a hill at night while a great battery charges it, wind turbines turning behind',
  tint: '#101a20',
  draw: () => drawing(STYLE, [
    linear('sky', [0, '#070d20'], [0.5, '#12264a'], [0.8, '#24506c'], [1, '#3c7c84']),
    linear('far', [0, '#1c4454'], [1, '#12303c']),
    linear('mid', [0, '#174038'], [1, '#0c241f']),
    linear('near', [0, '#1e5040'], [0.4, '#12332a'], [1, '#081814']),
    linear('mast', [0, '#e4ecf6'], [1, '#7c90a8']),
    linear('shell', [0, '#c4d2e0'], [1, '#7488a0']),
    linear('case', [0, '#8c9cb0'], [0.2, '#e4ecf4'], [0.5, '#a4b4c6'], [1, '#54667c']),
    linear('charge', [0, '#7cf4a4'], [0.35, '#38d070'], [1, '#148048']),
    linear('gold', [0, '#f8dc9c'], [1, '#a07030']),
    radial('shine', [0, '#48f090', 0.42], [0.5, '#30c878', 0.13], [1, '#30c878', 0]),
    radial('moonlight', [0, '#dfe6ff', 0.38], [0.45, '#dfe6ff', 0.1], [1, '#dfe6ff', 0]),
  ], [
    fill('url(#sky)'),
    stars(140, 620),
    at(660, 210, ['<circle r="180" fill="url(#moonlight)"/>']),
    crescent(660, 210),
    `<g class="haze" fill="#8cc4d0" opacity="0.1"><ellipse cx="420" cy="640" rx="420" ry="26"/><ellipse cx="1180" cy="600" rx="380" ry="20"/></g>`,
    `<path fill="url(#far)" d="M0 730Q190 640 420 704T860 690T1260 676T${WIDTH} 700V1000H0Z"/>`,
    turbine(560, 706, 0.62, -1),
    turbine(800, 704, 0.86, -4),
    turbine(1010, 696, 0.55, -6.5),
    `<path fill="url(#mid)" d="M0 800Q260 716 560 782T1120 762T${WIDTH} 790V1000H0Z"/>`,
    turbine(140, 800, 1.2, -2.5),
    turbine(1215, 776, 1, -5),
    `<path fill="url(#near)" d="M0 872Q360 826 760 868T${WIDTH} 860V1000H0Z"/>`,
    beside('left', 0, [
      // It runs off to the battery, whichever window this is.
      cable('M50 880C140 930 260 950 420 934S800 906 1400 926'),
      at(0, 896, [robot], 0.92),
      tuft(-150, 910, 0.8),
      tuft(124, 936, 0.7),
      tuft(-96, 950, 0.65),
    ]),
    beside('right', 742, [
      at(0, 0, [
        '<circle class="glow" r="380" fill="url(#shine)"/><ellipse cy="178" rx="150" ry="18" fill="#050a10" opacity="0.5"/>',
        // Its pole, its case and the cells in it, which gleam from below.
        '<rect x="-42" y="-206" width="84" height="34" rx="10" fill="url(#gold)"/><rect x="-116" y="-176" width="232" height="352" rx="34" fill="url(#case)"/><rect x="-94" y="-154" width="188" height="308" rx="20" fill="#0a161c"/>',
        many(CELLS, i => {
          const y = 148 - (i + 1) * 59.2 + 4

          return `<rect x="-84" y="${round(y)}" width="168" height="51" rx="9" fill="url(#charge)"/><rect class="cell" style="animation-delay:${round(-LAP + (i * LAP) / CELLS)}s" x="-84" y="${round(y)}" width="168" height="51" rx="9" fill="#e0ffe8"/>`
        }),
        `<path fill="#0a161c" opacity="0.5" transform="scale(1.62)" d="${BOLT}"/><path fill="#ffd840" transform="scale(1.4)" d="${BOLT}"/>`,
        '<path fill="#ffffff" opacity="0.28" d="M-110 -140Q-110 -164 -94 -169Q-101 -150 -101 -130V140Q-110 140 -110 124Z"/>',
      ], 0.92),
      tuft(-150, 182, 0.9),
      tuft(146, 190, 1),
      tuft(110, 214, 0.7),
    ]),
  ]),
}
