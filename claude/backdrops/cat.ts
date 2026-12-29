import { type Backdrop, HEIGHT, LEFT, TWINKLE, WIDTH, at, drawing, fill, linear, lower, many, radial, skyline, stars } from './kit'

/** The ridge of the roof, on which the cat goes. */
const RIDGE = 846
/** The seconds for a hunt across the roof, and one back. */
const LAP = 24

// A hunt takes half a lap: the cat stalks the ball, stops short, leaps, runs
// after it as it rolls away, and stalks and leaps again on the other side. In
// the other half the same comes from the right.
const STYLE = `${TWINKLE}
${lower('moon', 170)}
.tail{animation:tail 1.7s ease-in-out infinite alternate}
.blink{animation:blink 6s linear infinite}
.leg{animation:leg 0.5s ease-in-out infinite alternate}
.leg.b{animation-direction:alternate-reverse}
.fast .leg{animation-name:stride;animation-duration:0.27s}
.hunt{animation:hunt ${LAP}s linear infinite}
.leap{animation:leap ${LAP}s infinite}
.crouch{animation:crouch ${LAP}s ease-in-out infinite}
.slow{animation:slow ${LAP}s step-end infinite}
.fast{opacity:0;animation:fast ${LAP}s step-end infinite}
.air{opacity:0;animation:air ${LAP}s step-end infinite}
.roll{animation:roll ${LAP}s infinite}
.spin{animation:spin ${LAP}s infinite}
.back{opacity:0;animation:there 1s linear infinite}
.back .hunt,.back .leap,.back .crouch,.back .slow,.back .fast,.back .air,.back .roll,.back .spin{animation-delay:-${LAP / 2}s}
@keyframes tail{from{transform:rotate(-12deg)}to{transform:rotate(14deg)}}
@keyframes blink{0%,92%,100%{transform:scaleY(1)}96%{transform:scaleY(0.1)}}
@keyframes leg{from{transform:rotate(-17deg)}to{transform:rotate(17deg)}}
@keyframes stride{from{transform:rotate(-40deg)}to{transform:rotate(38deg)}}
@keyframes hunt{0%{transform:translateX(-1400px)}20%,22.5%{transform:translateX(-1040px)}26%{transform:translateX(-800px)}37%{transform:translateX(-140px)}41%,43%{transform:translateX(-30px)}46.5%{transform:translateX(420px)}48%,100%{transform:translateX(620px)}}
@keyframes leap{0%,22.5%,26%,43%,46.5%,100%{transform:translateY(0) rotate(0deg);animation-timing-function:cubic-bezier(0.33,0.67,0.67,1)}23.3%,43.8%{transform:translateY(-84px) rotate(-14deg);animation-timing-function:cubic-bezier(0.33,0.67,0.67,1)}24.3%,44.8%{transform:translateY(-120px) rotate(0deg);animation-timing-function:cubic-bezier(0.33,0,0.67,0.33)}25.4%,45.9%{transform:translateY(-44px) rotate(15deg);animation-timing-function:linear}}
@keyframes crouch{0%,17%{transform:scaleY(0.9)}21.5%{transform:scaleY(0.74)}23%,37%{transform:scaleY(1)}40%{transform:scaleY(0.88)}42.4%{transform:scaleY(0.74)}44%,100%{transform:scaleY(1)}}
@keyframes slow{0%{opacity:1}22.5%{opacity:0}37%{opacity:1}43%,100%{opacity:0}}
@keyframes fast{0%{opacity:0}26%{opacity:1}37%,100%{opacity:0}}
@keyframes air{0%{opacity:0}22.5%{opacity:1}26%{opacity:0}43%,100%{opacity:1}}
@keyframes roll{0%{transform:translateX(-1490px);animation-timing-function:ease-out}8%,23.5%{transform:translateX(-1030px);animation-timing-function:cubic-bezier(0.2,0.5,0.5,1)}35%,44%{transform:translateX(0);animation-timing-function:ease-in}47%,100%{transform:translateX(330px)}}
@keyframes spin{0%{transform:rotate(-3280deg);animation-timing-function:ease-out}8%,23.5%{transform:rotate(-2266deg);animation-timing-function:cubic-bezier(0.2,0.5,0.5,1)}35%,44%{transform:rotate(0deg);animation-timing-function:ease-in}47%,100%{transform:rotate(726deg)}}
@keyframes there{from,to{opacity:1}}
`

/** A leg from its hip at `x`; the two on the far side are darker. */
const leg = (x: number, name: string, isFar: boolean, turn = 0) =>
  `<g transform="translate(${x} -34) rotate(${turn})"><g class="${name}"><path stroke="${isFar ? '#c4741f' : '#ef9838'}" stroke-width="14" stroke-linecap="round" d="M0 0V24"/><path stroke="${isFar ? '#d8c4a4' : '#fff1dc'}" stroke-width="13" stroke-linecap="round" d="M1 27H5"/></g></g>`

const legs = (isFar: boolean) => {
  const [hind, fore] = isFar ? [-38, 44] : [-48, 32]
  const [first, second] = isFar ? ['leg b', 'leg'] : ['leg', 'leg b']
  const going = leg(hind, first, isFar) + leg(fore, second, isFar)

  return `<g class="slow">${going}</g><g class="fast">${going}</g><g class="air">${leg(hind, 'still', isFar, 58)}${leg(fore, 'still', isFar, -62)}</g>`
}

/** The cat from its side, its head to the right and its feet on the ridge. */
const cat = [
  legs(true),
  '<g transform="translate(-60 -54)"><path class="tail" fill="none" stroke="#e0862e" stroke-width="13" stroke-linecap="round" d="M0 0C-30 0 -48 -20 -42 -50C-39 -64 -48 -74 -60 -72"/></g>',
  '<path fill="#ef9838" d="M-68 -40C-72 -68 -44 -74 -10 -69C20 -70 48 -78 58 -62C64 -42 52 -26 34 -26C10 -20 -20 -20 -46 -26C-60 -26 -68 -30 -68 -40Z"/>',
  '<path fill="none" stroke="#c96f20" stroke-width="6" stroke-linecap="round" d="M-46 -70L-42 -54M-28 -72L-25 -55M-10 -70L-8 -55M8 -70L9 -56"/>',
  legs(false),
  '<path fill="#ef9838" d="M42 -90L42 -128L66 -106ZM72 -106L96 -128L96 -90Z"/><path fill="#f8bcae" d="M47 -100L47 -118L59 -107ZM80 -107L91 -118L91 -100Z"/>',
  '<ellipse cx="69" cy="-83" rx="33" ry="27" fill="#ef9838"/><path fill="none" stroke="#c96f20" stroke-width="5" stroke-linecap="round" d="M71 -107V-97M61 -105V-98M81 -105V-98"/><ellipse cx="77" cy="-72" rx="17" ry="11" fill="#fff1dc"/>',
  '<g transform="translate(0 -87)"><g class="blink"><ellipse cx="60" rx="6" ry="7.5" fill="#d8f07a"/><ellipse cx="88" rx="6" ry="7.5" fill="#d8f07a"/><ellipse cx="62" rx="2.5" ry="6" fill="#1a1420"/><ellipse cx="90" rx="2.5" ry="6" fill="#1a1420"/></g></g>',
  '<path fill="#e0707a" d="M74 -78H84L79 -72Z"/><path stroke="#fff1dc" stroke-width="1.8" opacity="0.8" d="M60 -73L34 -78M60 -69L35 -67M94 -73L118 -78M94 -69L117 -67"/>',
].join('')

/** The hunt from left to right. */
const hunting = [
  at(1410, RIDGE - 24, [
    '<g class="roll"><g class="spin"><circle r="25" fill="#d85a6a"/><path fill="none" stroke="#f08a94" stroke-width="3" d="M-21 -10Q0 -22 21 -10M-24 2Q0 -10 25 4M-17 16Q0 2 19 14M-6 -23Q-16 0 -6 23"/></g></g>',
  ]),
  at(1280, RIDGE, [`<g class="hunt"><g class="leap"><g class="crouch">${cat}</g></g></g>`]),
].join('')

export const CAT_BACKDROP: Backdrop = {
  alt: 'A cat hunting a ball of wool along a roof above the city, under a full moon',
  tint: '#14121c',
  // Before it leaps, on either side.
  rest: { lap: LAP / 2, start: 5, spans: [[4.2, 5.3], [9.6, 10.3]] },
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
        at(LEFT, 270, ['<g class="moon"><circle r="210" fill="url(#halo)"/><circle r="84" fill="#f6ebc4"/><g fill="#e2d3a0"><circle cx="-28" cy="-18" r="15"/><circle cx="26" cy="22" r="20"/><circle cx="24" cy="-36" r="9"/></g></g>']),
        skyline(24, 830, 330, 111, '#251f42', '#e8b860'),
        skyline(15, 850, 220, 121, '#171430', '#ffce70'),
        // The roof, row upon row of tiles.
        `<path fill="url(#roof)" d="M0 850H${WIDTH}V${HEIGHT}H0Z"/><path fill="#7a4048" d="M0 842H${WIDTH}V858H0Z"/>`,
        `<path fill="none" stroke="#1c0f1a" stroke-width="3" opacity="0.6" d="${many(4, row => `M${row % 2 ? -25 : 0} ${884 + row * 34}${many(34, () => 'q25 22 50 0')}`)}"/>`,
        // A chimney, behind the cat.
        at(LEFT + 20, RIDGE, [
          '<path fill="#4a2a38" d="M-90 0V-120H-20V0Z"/><path fill="#6a3c48" d="M-98 -134H-12V-116H-98Z"/><path stroke="#2c1826" stroke-width="3" d="M-90 -86H-20M-90 -56H-20M-90 -26H-20M-60 -116V-86M-44 -86V-56M-68 -56V-26"/>',
        ]),
        hunting,
        `<g transform="translate(${WIDTH} 0) scale(-1 1)"><g class="back">${hunting}</g></g>`,
      ],
    ),
}
