import { hash } from '../../shared/scene'
import { type Backdrop, LEFT, RIGHT, TWINKLE, WIDTH, at, crescent, drawing, fill, linear, lower, many, radial, round } from './kit'

const STYLE = `${TWINKLE}
${lower('window', 130)}
.glow{animation:glow 3s ease-in-out infinite alternate}
.flame{animation:sway 2.6s ease-in-out infinite alternate}
@keyframes glow{from{opacity:0.8}to{opacity:1}}
@keyframes sway{from{transform:skewX(-5deg) scaleY(0.94)}to{transform:skewX(5deg) scaleY(1.06)}}
`

/** A candle whose foot is at `x`, `y`. */
const candle = (x: number, y: number, height: number, half: number, delay: number) =>
  at(x, y, [
    `<ellipse cy="2" rx="${half + 22}" ry="10" fill="#8a6a35"/><ellipse cy="-2" rx="${half + 14}" ry="7" fill="#b98f4a"/>`,
    `<path fill="url(#wax)" d="M${-half} ${-height}V-4Q0 6 ${half} -4V${-height}Z"/>`,
    // Wax that ran down one side.
    `<path fill="#fff3d6" d="M${-half} ${-height}V${-height + 44}q5 12 10 0V${-height + 22}q5 8 9 0V${-height}Z"/>`,
    `<ellipse cy="${-height}" rx="${half}" ry="7" fill="#ffe9b8"/>`,
    at(0, -height, [
      '<path stroke="#3a2618" stroke-width="3" d="M0 0V-14"/>',
      `<g class="flame" style="animation-delay:${delay}s"><path fill="#ff9d2e" d="M0 -6C-18 -14 -14 -36 0 -66C14 -36 18 -14 0 -6Z"/><path fill="#fff0b0" d="M0 -8C-9 -14 -7 -26 0 -42C7 -26 9 -14 0 -8Z"/></g>`,
    ]),
  ])

export const CANDLE_BACKDROP: Backdrop = {
  alt: 'Candles on a table beside a window at night',
  tint: '#18110d',
  draw: () =>
    drawing(
      STYLE,
      [
        linear('wall', [0, '#1a1014'], [1, '#3a2220']),
        linear('night', [0, '#0a1230'], [1, '#2a3a62']),
        linear('wood', [0, '#5a3522'], [1, '#22130d']),
        linear('wax', [0, '#ffe2a6'], [0.4, '#eec98a'], [1, '#b98a55']),
        radial('light', [0, '#ffb45a', 0.6], [0.4, '#f08030', 0.22], [1, '#e06a20', 0]),
      ],
      [
        fill('url(#wall)'),
        // The window, the moon in it.
        '<g class="window">',
        at(LEFT, 380, [
          '<rect x="-128" y="-210" width="256" height="420" fill="#4a2d20"/><rect x="-112" y="-194" width="224" height="388" fill="url(#night)"/>',
          `<g fill="#f4f1e2">${many(16, i => `<circle cx="${round((hash(i, 81) - 0.5) * 210)}" cy="${round((hash(i, 82) - 0.5) * 370)}" r="${round(0.9 + hash(i, 83))}"${i % 3 === 0 ? ' class="twinkle"' : ''}/>`)}</g>`,
          crescent(52, -110),
          '<path fill="#0c1426" d="M-112 194V120L-60 70L-10 130L50 84L112 140V194Z"/>',
          '<path fill="#4a2d20" d="M-6 -194H6V194H-6ZM-112 -8H112V4H-112Z"/><rect x="-146" y="206" width="292" height="20" fill="#5e3a28"/>',
        ]),
        '</g>',
        // A picture on the other wall.
        '<rect x="1250" y="200" width="130" height="170" fill="#5e3a28"/><rect x="1262" y="212" width="106" height="146" fill="#2a2a3a"/><path fill="#3d4a5e" d="M1262 358V310L1296 268L1322 304L1342 284L1368 316V358Z"/>',
        `<rect y="820" width="${WIDTH}" height="180" fill="url(#wood)"/><rect y="816" width="${WIDTH}" height="10" fill="#7a4a30"/>`,
        `<path stroke="#1c0f0a" stroke-width="2" opacity="0.5" fill="none" d="M0 872Q400 862 800 874T1600 868M0 930Q500 942 900 928T1600 936"/>`,
        // Books.
        at(LEFT, 862, [
          '<path fill="#7a2f2a" d="M-110 -30H96V0H-110Z"/><path fill="#2f4a5e" d="M-96 -56H84V-30H-96Z"/><path fill="#8a6a30" d="M-84 -86H100V-56H-84Z"/>',
          '<path fill="#e8d8b4" d="M88 -26H96V-4H88ZM76 -52H84V-34H76ZM92 -82H100V-60H92Z"/>',
          '<g fill="none" stroke="#c8b48a" stroke-width="4"><circle cx="-24" cy="-102" r="15"/><circle cx="24" cy="-102" r="15"/><path d="M-9 -102H9"/></g>',
        ]),
        `<g class="glow">${at(RIGHT, 650, ['<circle r="420" fill="url(#light)"/><ellipse cy="225" rx="330" ry="50" fill="url(#light)"/>'])}</g>`,
        candle(RIGHT - 70, 868, 130, 22, -0.8),
        candle(RIGHT + 78, 866, 90, 24, -1.7),
        candle(RIGHT + 6, 892, 200, 26, 0),
      ],
    ),
}
