import { hash } from '../../shared/scene'
import { BESIDE, type Backdrop, HEIGHT, WIDTH, at, beside, drawing, fill, forest, linear, many, radial, round, tuft } from './kit'

// Lightning may not flash here: it wells up behind the clouds and dies away again,
// each over more than a second.
const STYLE = `${BESIDE}
.rain{animation:rain 1.5s linear infinite}
.drift{animation:drift 48s ease-in-out infinite alternate}
.bolt{animation:bolt 13s ease-in-out infinite}
.vane{animation:vane 7s ease-in-out infinite alternate}
.smoke{animation:smoke 9s linear infinite}
.ring{animation:ring 2.4s ease-out infinite}
.sway{animation:sway 5s ease-in-out infinite alternate}
.lamp{animation:lamp 5s ease-in-out infinite alternate}
@keyframes rain{from{transform:translate(40px,-200px)}to{transform:translate(0,0)}}
@keyframes drift{from{transform:translateX(-90px)}to{transform:translateX(90px)}}
@keyframes bolt{0%,20%{opacity:0}32%{opacity:1}40%{opacity:0.85}58%,to{opacity:0}}
@keyframes vane{from{transform:scaleX(1)}to{transform:scaleX(0.55)}}
@keyframes smoke{from{transform:translate(0,0) scale(0.4);opacity:0}20%{opacity:0.5}to{transform:translate(-120px,-130px) scale(1.9);opacity:0}}
@keyframes ring{from{transform:scale(0.2);opacity:0.8}to{transform:scale(1);opacity:0}}
@keyframes sway{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}
@keyframes lamp{from{opacity:0.75}to{opacity:1}}
`

/** A cloud about 400 wide, flat at its foot. */
const CLOUD = 'M-190 40C-236 40 -240 -20 -194 -28C-196 -78 -136 -100 -104 -72C-86 -130 6 -140 30 -88C64 -118 128 -98 128 -52C186 -64 224 -8 190 24C186 36 172 40 160 40Z'
const cloud = (x: number, y: number, size: number, paint: string, delay: number) =>
  `<g class="drift" style="animation-delay:${delay}s">${at(x, y, [`<path fill="url(#${paint})" d="${CLOUD}"/>`], size)}</g>`

/** Lightning behind a cloud: the light in it, and the bolt below. */
const lightning = (x: number, y: number, size: number, delay: number) =>
  at(x, y, [
    `<g class="bolt" style="animation-delay:${delay}s"><circle r="270" fill="url(#flare)"/><path fill="#fff4b8" d="M6 20L-34 112H-8L-40 196L-26 192L-52 290L30 168H2L44 84H14L40 20Z"/></g>`,
  ], size)

/** The rain, so near that its drops are so long; the picture repeats after 200, as it falls. */
const rain = (count: number, long: number, wide: number, opacity: number, seed: number, delay: number) => {
  const drops = many(count, i => {
    const x = round(hash(i, seed) * (WIDTH + 80))
    const y = round(hash(i, seed + 1) * 200)

    return many((HEIGHT + 400) / 200, row => `M${round(x - row * 40)} ${round(y + row * 200 - 200)}l${round(-long / 5)} ${long}`)
  })

  return `<path class="rain" style="animation-delay:${delay}s" fill="none" stroke="#b4d8f0" stroke-width="${wide}" stroke-linecap="round" opacity="${opacity}" d="${drops}"/>`
}

/** Where a drop falls into a puddle. */
const ring = (x: number, y: number, i: number) =>
  at(x, y, [`<ellipse class="ring" style="animation-delay:${round(-i * 0.7)}s" rx="34" ry="8" fill="none" stroke="#c4e4f4" stroke-width="2.4"/>`])

const puddle = (x: number, y: number, wide: number) =>
  `<ellipse cx="${x}" cy="${y}" rx="${wide}" ry="${round(wide * 0.17)}" fill="#486c84" opacity="0.75"/>${ring(x - wide * 0.4, y, 1)}${ring(x + wide * 0.35, y + 2, 2.6)}`

const COTTAGE = [
  '<ellipse cy="6" rx="190" ry="16" fill="#0a1418" opacity="0.5"/>',
  many(3, i => at(84, -262, [`<circle class="smoke" style="animation-delay:${-i * 3}s" r="26" fill="#8c98a8"/>`])),
  '<path fill="#6c4c48" d="M66 -262H104V-170H66Z"/><path fill="#8c645c" d="M60 -270H110V-256H60Z"/>',
  '<path fill="url(#plaster)" d="M-140 -126H140V4H-140Z"/><path fill="#4c342c" d="M-140 -14H140V4H-140Z"/>',
  '<path fill="url(#roof)" d="M-176 -116L-104 -232H104L176 -116Z"/><path fill="none" stroke="#5c2c34" stroke-width="4" opacity="0.6" d="M-158 -144H158M-140 -174H140M-122 -204H122"/>',
  '<circle class="lamp" cx="-70" cy="-70" r="120" fill="url(#light)"/>',
  '<path fill="#5c3c2c" d="M22 -96H78V4H22Z"/><circle cx="68" cy="-44" r="4" fill="#ffd070"/>',
  '<g fill="#ffd884"><rect x="-108" y="-98" width="76" height="58" rx="4"/><rect x="98" y="-92" width="30" height="40" rx="4"/></g><path fill="none" stroke="#5c3c2c" stroke-width="6" d="M-108 -98H-32V-40H-108ZM-70 -98V-40M-108 -69H-32M98 -92H128V-52H98Z"/>',
  // A cat looks out at the rain.
  '<path fill="#2c2028" d="M-62 -43V-58Q-64 -72 -60 -80L-54 -74H-46L-40 -80Q-36 -72 -38 -58V-43Z"/>',
  // The vane on its roof.
  '<path fill="none" stroke="#2c3440" stroke-width="5" d="M-62 -232V-292"/><g transform="translate(-62 -288)"><path class="vane" fill="#2c3440" d="M-38 -3H22V-13L42 0L22 13V3H-38L-48 12V-12ZM-14 -4C-22 -18 -14 -30 -4 -26C-2 -34 8 -34 8 -26L15 -22L8 -19C8 -10 4 -6 0 -4Z"/></g>',
]

/** A frog under its umbrella, glad of the rain. */
const FROG = [
  '<ellipse cy="4" rx="120" ry="15" fill="#0a1418" opacity="0.5"/>',
  '<g class="sway" style="transform-origin:56px -60px"><path fill="none" stroke="#d8c4a0" stroke-width="7" stroke-linecap="round" d="M56 -34V-290"/><path fill="url(#shade)" d="M-124 -204C-116 -320 6 -352 56 -306C120 -350 232 -310 236 -204Q212 -226 188 -204Q162 -228 134 -204Q96 -232 56 -204Q18 -232 -22 -204Q-48 -228 -74 -204Q-98 -226 -124 -204Z"/><path fill="none" stroke="#8c1c34" stroke-width="4" opacity="0.55" d="M56 -306Q-14 -280 -22 -204M56 -306Q-60 -290 -74 -204M56 -306Q126 -280 134 -204M56 -306Q176 -290 188 -204"/><path fill="#ffe0a0" d="M52 -306H60V-326H52Z"/></g>',
  '<path fill="#3c9c50" d="M-80 -6C-104 -44 -78 -92 -46 -92L-30 -6ZM80 -6C104 -44 78 -92 46 -92L30 -6Z"/><path fill="url(#skin)" d="M-62 -6C-82 -70 -60 -132 0 -132S82 -70 62 -6Z"/><path fill="#d8f0a8" d="M-40 -6C-50 -52 -34 -84 0 -84S50 -52 40 -6Z"/>',
  '<path fill="url(#skin)" d="M-74 -138C-74 -178 -40 -190 0 -190S74 -178 74 -138S40 -98 0 -98S-74 -98 -74 -138Z"/><circle cx="-40" cy="-184" r="25" fill="#5cc060"/><circle cx="40" cy="-184" r="25" fill="#5cc060"/><circle cx="-40" cy="-186" r="16" fill="#fcfcf0"/><circle cx="40" cy="-186" r="16" fill="#fcfcf0"/><circle cx="-37" cy="-189" r="8" fill="#1c2420"/><circle cx="43" cy="-189" r="8" fill="#1c2420"/>',
  '<path fill="none" stroke="#1c5c30" stroke-width="5" stroke-linecap="round" d="M-40 -136Q0 -108 40 -136"/><g fill="#f49c9c" opacity="0.7"><ellipse cx="-52" cy="-138" rx="10" ry="6"/><ellipse cx="52" cy="-138" rx="10" ry="6"/></g>',
  '<path fill="none" stroke="#48ac58" stroke-width="17" stroke-linecap="round" d="M-56 -84Q-84 -66 -72 -42M54 -88Q74 -82 57 -64"/><path fill="#48ac58" d="M-96 2Q-92 -14 -66 -14H-28Q-22 -4 -28 4H-92ZM96 2Q92 -14 66 -14H28Q22 -4 28 4H92Z"/>',
]

export const WEATHER_BACKDROP: Backdrop = {
  alt: 'A frog under a red umbrella in the rain, a cottage with its lamps lit, and lightning behind the clouds',
  tint: '#141a24',
  draw: () => drawing(STYLE, [
    linear('sky', [0, '#10162a'], [0.5, '#26344e'], [0.85, '#48607a'], [1, '#5c7888']),
    linear('high', [0, '#56647e'], [1, '#2c364c']),
    linear('deep', [0, '#46526a'], [1, '#1e2638']),
    linear('hill', [0, '#2a4a4c'], [1, '#1a3034']),
    linear('grass', [0, '#34684c'], [0.4, '#214634'], [1, '#0e221c']),
    linear('plaster', [0, '#c8b49c'], [1, '#94806c']),
    linear('roof', [0, '#a04c50'], [1, '#6c2c38']),
    linear('shade', [0, '#f45c64'], [1, '#c02848']),
    linear('skin', [0, '#6cd06c'], [1, '#349450']),
    radial('light', [0, '#ffc860', 0.55], [0.5, '#ffb040', 0.16], [1, '#ffb040', 0]),
    radial('flare', [0, '#fff4c8', 0.75], [0.4, '#c4c8ff', 0.28], [1, '#a0b0ff', 0]),
  ], [
    fill('url(#sky)'),
    cloud(180, 190, 1.3, 'high', -4),
    cloud(760, 130, 1.5, 'high', -20),
    cloud(1400, 180, 1.35, 'high', -33),
    lightning(860, 300, 1, -7),
    lightning(1450, 330, 0.8, -1),
    `<path fill="#1e383e" d="${forest(26, 748, 130, 61)}"/>`,
    `<path fill="url(#hill)" d="M0 760Q240 690 560 744T1100 728T${WIDTH} 752V1000H0Z"/>`,
    cloud(420, 280, 1.15, 'deep', -12),
    cloud(1010, 270, 1.3, 'deep', -40),
    cloud(1560, 290, 1, 'deep', -27),
    rain(26, 26, 1.6, 0.35, 71, 0),
    `<path fill="url(#grass)" d="M0 850Q300 800 700 846T${WIDTH} 836V1000H0Z"/>`,
    puddle(760, 926, 120),
    beside('left', 878, [at(0, 0, COTTAGE, 0.98), tuft(-176, 24, 0.9), tuft(150, 40, 0.8), puddle(20, 72, 84)]),
    beside('right', 892, [puddle(-20, 24, 150), at(-66, 0, FROG, 0.88), tuft(-160, 10, 0.9), tuft(150, 26, 1), ring(60, 60, 4)]),
    // In front of all, and nearer.
    rain(20, 48, 2.4, 0.4, 81, -0.7),
  ]),
}
