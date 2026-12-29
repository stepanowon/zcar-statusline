import { type Backdrop, HEIGHT, LEFT, RIGHT, TWINKLE, WIDTH, at, drawing, fill, linear, many, radial, skyline, stars } from './kit'

const STYLE = `${TWINKLE}
.tail{animation:tail 3.4s ease-in-out infinite alternate}
.blink{animation:blink 6s linear infinite}
.breath{animation:breath 3s ease-in-out infinite alternate}
@keyframes tail{from{transform:rotate(-9deg)}to{transform:rotate(13deg)}}
@keyframes blink{0%,92%,100%{transform:scaleY(1)}96%{transform:scaleY(0.1)}}
@keyframes breath{from{transform:scaleY(1)}to{transform:scaleY(1.025)}}
`

export const CAT_BACKDROP: Backdrop = {
  alt: 'A cat sitting on a roof above the city, under a full moon',
  tint: '#14121c',
  draw: () =>
    drawing(
      STYLE,
      [
        linear('sky', [0, '#0a0b22'], [0.6, '#2a2350'], [0.9, '#6a3f6a']),
        radial('halo', [0, '#fff0c0', 0.4], [1, '#ffd890', 0]),
        linear('roof', [0, '#5a2f3a'], [1, '#241420']),
      ],
      [
        fill('url(#sky)'),
        stars(90, 520),
        at(LEFT, 270, ['<circle r="210" fill="url(#halo)"/><circle r="84" fill="#f6ebc4"/><g fill="#e2d3a0"><circle cx="-28" cy="-18" r="15"/><circle cx="26" cy="22" r="20"/><circle cx="24" cy="-36" r="9"/></g>']),
        skyline(24, 830, 330, 111, '#251f42', '#e8b860'),
        skyline(15, 850, 220, 121, '#171430', '#ffce70'),
        // The roof, row upon row of tiles.
        `<path fill="url(#roof)" d="M0 850H${WIDTH}V${HEIGHT}H0Z"/><path fill="#7a4048" d="M0 842H${WIDTH}V858H0Z"/>`,
        `<path fill="none" stroke="#1c0f1a" stroke-width="3" opacity="0.6" d="${many(4, row => `M${row % 2 ? -25 : 0} ${884 + row * 34}${many(34, () => 'q25 22 50 0')}`)}"/>`,
        // A chimney, and the ball of wool left beside it.
        at(LEFT + 20, 846, [
          '<path fill="#4a2a38" d="M-90 0V-120H-20V0Z"/><path fill="#6a3c48" d="M-98 -134H-12V-116H-98Z"/><path stroke="#2c1826" stroke-width="3" d="M-90 -86H-20M-90 -56H-20M-90 -26H-20M-60 -116V-86M-44 -86V-56M-68 -56V-26"/>',
          '<circle cx="56" cy="-24" r="26" fill="#d85a6a"/><path fill="none" stroke="#f08a94" stroke-width="3" d="M34 -34Q56 -46 78 -34M31 -22Q56 -34 81 -20M38 -8Q56 -22 76 -8M76 -8Q104 6 122 -4"/>',
        ]),
        at(RIGHT, 848, [
          '<g transform="translate(34 -14)"><path class="tail" fill="none" stroke="#e0862e" stroke-width="17" stroke-linecap="round" d="M0 0C52 8 74 -28 58 -72C52 -90 62 -104 74 -106"/></g>',
          '<g class="breath"><path fill="#ef9838" d="M-44 0C-56 -56 -36 -106 0 -108C36 -106 56 -56 44 0Z"/><path fill="#fff1dc" d="M-19 0C-26 -36 -18 -74 0 -76C18 -74 26 -36 19 0Z"/>',
          '<path fill="none" stroke="#c96f20" stroke-width="6" stroke-linecap="round" d="M-46 -34L-31 -36M-44 -56L-30 -56M46 -34L31 -36M44 -56L30 -56"/></g>',
          '<path fill="#fff1dc" d="M-32 0Q-32 -15 -16 -15T-2 0ZM2 0Q2 -15 16 -15T32 0Z"/>',
          '<path fill="#ef9838" d="M-42 -128L-44 -184L-10 -162H10L44 -184L42 -128Z"/><path fill="#f8bcae" d="M-36 -150L-37 -171L-22 -160ZM36 -150L37 -171L22 -160Z"/>',
          '<ellipse cy="-128" rx="46" ry="37" fill="#ef9838"/><path fill="none" stroke="#c96f20" stroke-width="6" stroke-linecap="round" d="M0 -161V-147M-13 -159V-149M13 -159V-149"/>',
          '<ellipse cy="-114" rx="21" ry="15" fill="#fff1dc"/>',
          '<g transform="translate(0 -132)"><g class="blink"><ellipse cx="-20" rx="8" ry="10" fill="#d8f07a"/><ellipse cx="20" rx="8" ry="10" fill="#d8f07a"/><ellipse cx="-20" rx="3" ry="8" fill="#1a1420"/><ellipse cx="20" rx="3" ry="8" fill="#1a1420"/></g></g>',
          '<path fill="#e0707a" d="M-6 -122H6L0 -115Z"/><path fill="none" stroke="#7a4a3a" stroke-width="2.5" stroke-linecap="round" d="M0 -115Q-2 -107 -10 -108M0 -115Q2 -107 10 -108"/>',
          '<path stroke="#fff1dc" stroke-width="2" opacity="0.8" d="M-28 -116L-64 -122M-28 -111L-63 -107M28 -116L64 -122M28 -111L63 -107"/>',
        ]),
      ],
    ),
}
