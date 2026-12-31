import { hash } from '../../shared/scene'
import { BESIDE, type Backdrop, LEFT, TWINKLE, WIDTH, at, beside, blur, crescent, drawing, fill, linear, lower, many, radial, round, stars } from './kit'

/** Seconds from one turn of the glass to the next. */
const LAP = 44
/** Clear of the palms, however low the window brings it. */
const MOON = 450

// The sand is a block in each bulb that sinks or rises, and the bulb cuts it to
// its shape. Turned over, the pile below lies as the sand above does at first.
const STYLE = `${TWINKLE}${BESIDE}
${lower('moon', 150)}
.turn{animation:turn ${LAP}s ease-in-out infinite}
.above{animation:above ${LAP}s linear infinite}
.pile{animation:pile ${LAP}s linear infinite}
.stream{animation:stream ${LAP}s linear infinite}
.grains{animation:grains 1.2s linear infinite}
.glow{animation:glow 5s ease-in-out infinite alternate}
.drift{animation:drift 14s linear infinite}
.walk{animation:walk 160s linear infinite}
.sway{animation:sway 6s ease-in-out infinite alternate}
.ripple{animation:ripple 5s ease-in-out infinite alternate}
.step{animation:step 1.6s ease-in-out infinite alternate}
@keyframes turn{0%,90%{transform:translateY(0) rotate(0deg)}92%{transform:translateY(-56px) rotate(0deg)}98%{transform:translateY(-56px) rotate(180deg)}to{transform:translateY(0) rotate(180deg)}}
@keyframes above{from{transform:translateY(0)}4%{transform:translateY(62px)}88%,to{transform:translateY(222px)}}
@keyframes pile{0%,5%{transform:translateY(172px)}88%,to{transform:translateY(0)}}
@keyframes stream{0%,3%{opacity:0}6%,85%{opacity:1}88%,to{opacity:0}}
@keyframes grains{from{transform:translateY(-48px)}to{transform:translateY(0)}}
@keyframes glow{from{opacity:0.7}to{opacity:1}}
@keyframes drift{from{transform:translateX(-260px);opacity:0}25%,70%{opacity:0.5}to{transform:translateX(300px);opacity:0}}
@keyframes walk{from{transform:translateX(-160px)}to{transform:translateX(1760px)}}
@keyframes sway{from{transform:rotate(-2.5deg)}to{transform:rotate(3deg)}}
@keyframes ripple{from{transform:translateX(-7px);opacity:0.45}to{transform:translateX(7px);opacity:0.9}}
@keyframes step{from{transform:translateY(0)}to{transform:translateY(-3px)}}
`

/** The upper bulb, its neck at 0; the lower one is the same upside down. */
const BULB = 'M-128 -212H128C128 -104 12 -74 7 0H-7C-12 -74 -128 -104 -128 -212Z'
/** Both of them, painted alike. */
const bulbs = `<path d="${BULB}"/><path transform="scale(1 -1)" d="${BULB}"/>`

const camel = (x: number, delay: number) =>
  at(x, 0, [
    `<path class="step" style="animation-delay:${delay}s" d="M-24 -2L-22 -24C-24 -34 -16 -36 -11 -37C-8 -48 0 -48 3 -37C6 -48 14 -47 17 -36C24 -34 26 -42 28 -50L38 -51L39 -46L33 -44C32 -30 28 -24 20 -22L21 -2H18L15 -20H-14L-17 -2H-20L-19 -16L-21 -2Z"/>`,
  ])

/** The leaves of a palm: how far each is turned, how long it is, and whether it hangs to the left. */
const LEAVES = [
  [-62, 0.8, false],
  [-62, 0.8, true],
  [-34, 1, false],
  [-34, 1, true],
  [-6, 1.05, false],
  [-6, 1.05, true],
  [24, 0.85, false],
  [24, 0.85, true],
] as const
const LEAF = 'M0 0C26 -34 84 -40 128 14L112 8L110 22L94 4L88 18L74 -2L66 12L54 -5L44 6L34 -5Z'

/** A palm whose foot is at `x`, `y`, its top `lean` to the side; its crown sways. */
const palm = (x: number, y: number, height: number, lean: number, size: number, delay: number) =>
  at(x, y, [
    `<path fill="none" stroke="url(#trunk)" stroke-width="${round(17 * size)}" stroke-linecap="round" d="M0 0Q${round(lean * 0.1)} ${round(-height * 0.6)} ${lean} ${-height}"/>`,
    `<path fill="none" stroke="#2c1a1c" stroke-width="${round(17 * size)}" stroke-dasharray="2 ${round(13 * size)}" opacity="0.45" d="M0 0Q${round(lean * 0.1)} ${round(-height * 0.6)} ${lean} ${-height}"/>`,
    at(
      lean,
      -height,
      [
        `<g class="sway" style="animation-delay:${delay}s">${LEAVES.map(
          ([turn, long, isLeft], i) =>
            `<path fill="${i % 4 < 2 ? '#2f7a52' : '#1f5c44'}" transform="scale(${isLeft ? -long : long} ${long}) rotate(${turn})" d="${LEAF}"/>`,
        ).join('')}<g fill="#8a5228"><circle cx="-9" cy="9" r="9"/><circle cx="8" cy="11" r="9"/><circle cy="17" r="8"/></g></g>`,
      ],
      size,
    ),
  ])

/** Blades of grass that grow out of one place. */
const tuft = (x: number, y: number, size: number) =>
  at(x, y, ['<path fill="#3d8a58" d="M-4 0Q-20 -26 -34 -34Q-14 -30 -2 -6Q-10 -40 -14 -56Q2 -36 3 -6Q8 -36 20 -50Q14 -26 8 -4Q20 -22 36 -26Q18 -12 12 0Z"/>'], size)

/** A pyramid on the horizon, the moon on its left side. */
const pyramid = (x: number, foot: number, half: number, height: number) =>
  `<path fill="#a07a68" d="M${x} ${foot - height}L${x - half} ${foot}H${round(x + half * 0.3)}Z"/><path fill="#4c3a54" d="M${x} ${foot - height}L${round(x + half * 0.3)} ${foot}H${x + half}Z"/>`

export const HOURGLASS_BACKDROP: Backdrop = {
  alt: 'A great hourglass in a desert under the moon, palms around a pool, camels and pyramids far off',
  tint: '#15131c',
  // Not while it turns, nor right after, as the sand settles.
  rest: { lap: LAP, start: 12, spans: [[4, 38]] },
  draw: () =>
    drawing(
      STYLE,
      [
        linear('sky', [0, '#080c22'], [0.5, '#1c2450'], [0.82, '#5a4470'], [1, '#a0647a']),
        linear('far', [0, '#a87a62'], [1, '#5c4456']),
        linear('mid', [0, '#cc9460'], [1, '#6a4a50']),
        linear('near', [0, '#e2aa66'], [0.45, '#a06c48'], [1, '#4a3038']),
        linear('pool', [0, '#3f86a8'], [1, '#123a5c']),
        '<linearGradient id="trunk" gradientUnits="userSpaceOnUse" x1="-10" y1="0" x2="14" y2="0"><stop offset="0" stop-color="#a87448"/><stop offset="1" stop-color="#5a3a2c"/></linearGradient>',
        linear('sand', [0, '#ffdc8a'], [1, '#e09a3c']),
        '<linearGradient id="brass"><stop offset="0" stop-color="#6e4420"/><stop offset="0.35" stop-color="#e8b464"/><stop offset="1" stop-color="#5a3418"/></linearGradient>',
        '<linearGradient id="pane"><stop offset="0" stop-color="#cfe4ff" stop-opacity="0.34"/><stop offset="0.3" stop-color="#9cc0f0" stop-opacity="0.08"/><stop offset="1" stop-color="#cfe4ff" stop-opacity="0.26"/></linearGradient>',
        radial('light', [0, '#ffc868', 0.5], [0.45, '#f09a48', 0.16], [1, '#e08040', 0]),
        radial('moonlight', [0, '#dfe6ff', 0.4], [0.45, '#dfe6ff', 0.12], [1, '#dfe6ff', 0]),
        blur('soft', 6),
        `<clipPath id="upper"><path d="${BULB}"/></clipPath><clipPath id="under"><path transform="scale(1 -1)" d="${BULB}"/></clipPath>`,
      ],
      [
        fill('url(#sky)'),
        stars(130, 620),
        `<g class="moon">${at(MOON, 250, ['<circle r="190" fill="url(#moonlight)"/>'])}${crescent(MOON, 250)}</g>`,
        pyramid(610, 716, 120, 118),
        pyramid(745, 716, 78, 74),
        // The dunes, each with the side of it that the moon does not reach.
        `<path fill="url(#far)" d="M0 716Q150 650 330 690Q520 730 760 694Q1000 640 1200 704T${WIDTH} 676V1000H0Z"/><path fill="#4a3650" opacity="0.6" d="M190 672Q330 690 420 712Q300 722 262 790Q250 720 190 672ZM1010 672Q1130 678 1230 712Q1120 716 1090 790Q1080 716 1010 672Z"/>`,
        `<g class="walk"><g fill="#1c1630" transform="translate(0 708)">${many(3, i => camel(-i * 78, -i * 0.5))}</g></g>`,
        `<path fill="url(#mid)" d="M0 800Q240 720 480 772Q720 826 940 760Q1160 690 1330 744Q1480 790 ${WIDTH} 762V1000H0Z"/><path fill="#5a3e4c" opacity="0.6" d="M1140 722Q1290 726 1420 772Q1270 772 1200 880Q1210 776 1140 722ZM250 754Q400 754 540 788Q400 792 350 880Q340 796 250 754Z"/>`,
        `<path fill="url(#near)" d="M0 846Q300 806 620 862Q900 912 1130 872Q1360 836 ${WIDTH} 878V1000H0Z"/>`,
        // The oasis: a pool with the moon in it, and what grows around it.
        at(LEFT, 0, [
          tuft(-196, 878, 0.9),
          palm(-128, 884, 250, -46, 0.95, -1),
          palm(-84, 880, 330, 44, 1.1, -3.2),
          palm(150, 878, 210, 40, 0.85, -4.6),
          '<ellipse cy="908" rx="236" ry="38" fill="#7a5040"/><ellipse cy="908" rx="222" ry="32" fill="url(#pool)"/>',
          '<path fill="#0c2c40" opacity="0.4" d="M-206 896Q-130 872 0 876Q120 874 200 894Q110 886 60 892Q-20 886 -90 898Q-150 890 -206 896Z"/>',
          '<g fill="none" stroke="#f1ecd8" stroke-linecap="round"><path class="ripple" stroke-width="5" d="M-20 900H26"/><path class="ripple" style="animation-delay:-2s" stroke-width="5" d="M-34 911H40"/><path class="ripple" style="animation-delay:-3.5s" stroke-width="4" d="M-16 922H20"/><path class="ripple" style="animation-delay:-1.2s" stroke="#8fd0e4" stroke-width="2.5" d="M-160 908H-110M96 904H150M80 922H124M-120 924H-80"/></g>',
          tuft(-214, 914, 0.8),
          tuft(206, 902, 1),
          tuft(166, 932, 0.75),
          tuft(-150, 938, 0.9),
        ]),
        `<path fill="none" stroke="#ffd9a0" stroke-width="2" opacity="0.18" d="M560 926Q720 936 900 914M300 968Q540 930 820 968M900 958Q1200 906 ${WIDTH} 940"/>`,
        // Sand that the wind takes along the ground.
        `<g fill="#ffdca0" filter="url(#soft)">${many(6, i => at(round(hash(i, 301) * WIDTH), round(880 + hash(i, 302) * 90), [`<ellipse class="drift" opacity="0.4" style="animation-delay:${round(-i * 2.3)}s" rx="120" ry="5"/>`]))}</g>`,
        beside('right', 766, [
          at(0, 0, [
            '<circle class="glow" r="430" fill="url(#light)"/><ellipse cy="256" rx="190" ry="20" fill="#1a1020" opacity="0.5"/>',
            '<g class="turn">',
            `<g fill="#18203c" opacity="0.55">${bulbs}</g>`,
            '<g clip-path="url(#upper)"><path class="above" fill="url(#sand)" d="M-140 -212H140V-92Q0 -46 -140 -92Z"/></g>',
            '<g clip-path="url(#under)"><g class="stream"><path class="grains" stroke="#ffdc8a" stroke-width="6" stroke-dasharray="17 7" d="M0 -48V270"/><path stroke="#ffc860" stroke-width="3" d="M0 -4V212"/></g><path class="pile" fill="url(#sand)" d="M-140 212H140V92Q0 46 -140 92Z"/></g>',
            `<g fill="url(#pane)" stroke="#d8e8ff" stroke-opacity="0.75" stroke-width="4">${bulbs}</g>`,
            '<path fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity="0.4" d="M-106 -186C-100 -146 -78 -120 -56 -100M-106 186C-100 146 -78 120 -56 100"/>',
            // The posts, and the plates they hold.
            '<path fill="url(#brass)" d="M-158 -214H-144V214H-158ZM144 -214H158V214H144Z"/><path fill="url(#brass)" d="M-176 -246H176V-212H-176ZM-176 212H176V246H-176Z"/><path fill="#ffe0a0" opacity="0.5" d="M-176 -246H176V-240H-176ZM-176 212H176V218H-176Z"/>',
            '</g>',
            // Sand blown up against its foot.
            '<path fill="#c08a58" d="M-230 262Q-130 226 -20 246T220 262Q0 292 -230 262Z"/>',
          ], 0.43),
        ]),
      ],
    ),
}
