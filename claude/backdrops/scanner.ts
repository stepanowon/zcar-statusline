import { type Backdrop, HEIGHT, WIDTH, drawing, fill, linear, many, radial, skyline } from './kit'

/** Where the lamps run, from edge to edge, with the floor below. */
const LAMPS = 690
const FLOOR = 722

const STYLE = `
.head{animation:sweep 7s ease-in-out infinite alternate}
@keyframes sweep{from{transform:translateX(-1130px)}to{transform:translateX(130px)}}
`

export const SCANNER_BACKDROP: Backdrop = {
  alt: 'A red light that runs to and fro below a dark city',
  tint: '#140c0e',
  // At one end of its way.
  rest: { lap: 7, start: 7, spans: [[6, 8]] },
  draw: () =>
    drawing(
      STYLE,
      [
        linear('sky', [0, '#07060c'], [0.45, '#170a14'], [0.7, '#4a1018']),
        linear('floor', [0, '#22080d'], [1, '#070406']),
        radial('light', [0, '#ff3b30', 0.75], [0.3, '#ff2a20', 0.3], [1, '#ff2a20', 0]),
        radial('spot', [0, '#ffd9d0'], [0.25, '#ff5a48'], [0.6, '#ff2418', 0.8], [1, '#ff2418', 0]),
      ],
      [
        fill('url(#sky)'),
        skyline(26, LAMPS, 250, 61, '#1d0c15', '#8c3540'),
        skyline(17, LAMPS, 170, 71, '#10070d', '#c0563f'),
        `<rect y="${FLOOR}" width="${WIDTH}" height="${HEIGHT - FLOOR}" fill="url(#floor)"/>`,
        // The floor's lines meet behind the conversation.
        `<path stroke="#a3202a" stroke-width="1.6" opacity="0.5" fill="none" d="${many(33, i => `M${800 + (i - 16) * 34} ${FLOOR}L${800 + (i - 16) * 210} ${HEIGHT}`)}${many(8, i => `M0 ${FLOOR + 6 + i * i * 5}H${WIDTH}`)}"/>`,
        `<rect y="${LAMPS - 6}" width="${WIDTH}" height="38" fill="#0b0608"/>`,
        `<path fill="#4a0d12" d="${many(50, i => `M${i * 32 + 3} ${LAMPS + 3}h26v20h-26Z`)}"/>`,
        // The light, with what it throws on the city and the floor.
        `<g class="head"><ellipse cx="1310" cy="${LAMPS + 13}" rx="330" ry="200" fill="url(#light)"/><ellipse cx="1310" cy="${LAMPS + 150}" rx="190" ry="120" fill="url(#light)"/><ellipse cx="1310" cy="${LAMPS + 13}" rx="120" ry="15" fill="url(#spot)"/></g>`,
        // The gaps between the lamps stay dark.
        `<path fill="#0b0608" d="${many(51, i => `M${i * 32 - 3} ${LAMPS - 2}h6v30h-6Z`)}"/>`,
      ],
    ),
}
