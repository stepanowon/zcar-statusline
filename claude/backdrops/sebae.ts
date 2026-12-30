import { hash } from '../../shared/scene'
import { type Backdrop, HEIGHT, LEFT, RIGHT, TWINKLE, WIDTH, at, drawing, fill, linear, lower, many, radial, round, stars } from './kit'

/** Where the children stand, and kneel. */
const YARD = 912
/** The seconds from one bow to the next. */
const LAP = 14
/** How much later the girl bows. */
const LATER = 0.6

// Seen from the front, a child is a head, a body, two sleeves with the hands
// between them, and what it wears below. For a bow the sleeves go up to the
// brow, all sinks as the legs fold, and the head comes down over the hands,
// the back round behind it. Each part has its own share in the same lap.
const STYLE = `${TWINKLE}
.legs,.upper,.body,.head,.face,.hat,.arms,.braid,.words{animation-delay:0s;animation-duration:${LAP}s;animation-iteration-count:infinite;animation-timing-function:ease-in-out}
.her .legs,.her .upper,.her .body,.her .head,.her .face,.her .hat,.her .arms,.her .braid{animation-delay:${LATER - LAP}s}
.legs{animation-name:legs}.her .legs{animation-name:skirt}
.upper{animation-name:upper}.body{animation-name:body}.head{animation-name:head}.face{animation-name:face}.hat{animation-name:hat}.arms{animation-name:arms}
.braid{animation-name:braid}.words{animation-name:words}
.sway{animation:sway 6s ease-in-out infinite alternate}
.kite{animation:kite 11s ease-in-out infinite alternate}
.tail{animation:tail 2.6s ease-in-out infinite alternate}
.dawn{animation:dawn 12s ease-in-out infinite alternate}
.snow{animation:fall 46s linear infinite}
@keyframes legs{0%,20%,86%,100%{transform:scale(1,1)}34%,72%{transform:scale(1.5,0.42)}}
@keyframes skirt{0%,20%,86%,100%{transform:scale(1,1)}34%,72%{transform:scale(1.42,0.5)}}
@keyframes upper{0%,20%,86%,100%{transform:translateY(0)}34%,72%{transform:translateY(56px)}}
@keyframes body{0%,34%,72%,100%{transform:scale(1,1)}46%,60%{transform:scale(1.5,1.12)}}
@keyframes head{0%,34%,72%,100%{transform:translateY(0) scale(1)}46%,60%{transform:translateY(100px) scale(1.08)}}
@keyframes face{0%,34%,72%,100%{transform:translateY(0) scale(1,1)}46%,60%{transform:translateY(22px) scale(0.86,0.1)}}
@keyframes hat{0%,34%,72%,100%{transform:translateY(0)}46%,60%{transform:translateY(27px)}}
@keyframes arms{0%,8%,94%,100%{transform:translateY(0)}18%,34%{transform:translateY(-84px)}46%,60%{transform:translateY(44px) scale(1.3,1)}72%,86%{transform:translateY(-6px)}}
@keyframes braid{0%,34%,72%,100%{transform:translateY(0)}46%,60%{transform:translateY(42px)}}
@keyframes words{0%,8%{opacity:1}16%,76%{opacity:0}88%,100%{opacity:1}}
@keyframes sway{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}
@keyframes kite{from{transform:translate(-22px,12px) rotate(-7deg)}to{transform:translate(24px,-14px) rotate(6deg)}}
@keyframes tail{from{transform:rotate(-3deg)}to{transform:rotate(9deg)}}
@keyframes dawn{from{opacity:0.65}to{opacity:1}}
@keyframes fall{from{transform:translateY(0)}to{transform:translateY(${HEIGHT}px)}}
${lower('high', 130)}
`

type Child = {
  /** What hangs down its back. */
  braid?: string
  hair: string
  /** What is on its head, over the hair. */
  hat: string
  jacket: string
  shade: string
  ribbon: string
  legs: string
}

/** The five colors at the end of a sleeve, from the hand on. */
const STRIPES = ['#fdf8ee', '#e2574c', '#f2c14e', '#4f9e63', '#4a7fc0']

/** A sleeve to the right of the hands, which hangs in a round; the other is its mirror. */
const sleeve = (jacket: string, shade: string) =>
  [
    `<path fill="${jacket}" d="M6 -14C30 -20 48 -44 58 -52L78 -30C76 2 54 24 34 20C20 18 10 12 6 10Z"/>`,
    ...STRIPES.map((color, i) => `<path fill="${color}" d="M${8 + i * 5} ${-14 - i * 1.6}h5V${round(13 + i * 1.5)}h-5Z"/>`),
    `<path fill="none" stroke="${shade}" stroke-width="2.5" stroke-linecap="round" d="M34 20C54 24 76 2 78 -30"/>`,
  ].join('')

const child = ({ braid = '', hair, hat, jacket, shade, ribbon, legs }: Child) =>
  [
    '<ellipse cy="4" rx="92" ry="11" fill="#1a0f14" opacity="0.4"/>',
    `<g class="legs">${legs}</g>`,
    '<g class="upper">',
    braid,
    // The body, its collar and the ribbon that ties it.
    `<g transform="translate(0 -92)"><g class="body"><path fill="${jacket}" d="M-24 -76Q0 -84 24 -76Q50 -66 54 -30Q50 0 40 6Q0 16 -40 6Q-50 0 -54 -30Q-50 -66 -24 -76Z"/><path fill="none" stroke="#fdf8ee" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" d="M-20 -74L4 -42L22 -74"/><path fill="${ribbon}" d="M2 -44L24 -34L20 -24L4 -36L10 8L-4 10Z"/></g></g>`,
    // The head.
    '<g transform="translate(0 -206)"><g class="head">',
    hair,
    '<g class="face"><path fill="#ffe0c4" d="M-38 -8C-38 -26 38 -26 38 -8C40 22 22 40 0 40C-22 40 -40 22 -38 -8Z"/><g fill="#2a1a18"><circle cx="-16" cy="6" r="5"/><circle cx="16" cy="6" r="5"/></g><g fill="#ff9d93" opacity="0.75"><ellipse cx="-26" cy="18" rx="8" ry="5"/><ellipse cx="26" cy="18" rx="8" ry="5"/></g><path fill="none" stroke="#b4544c" stroke-width="3.5" stroke-linecap="round" d="M-8 20Q0 28 8 20"/></g>',
    `<g class="hat">${hat}</g>`,
    '</g></g>',
    // The hands, one over the other, and the sleeves.
    `<g transform="translate(0 -112)"><g class="arms">${sleeve(jacket, shade)}<g transform="scale(-1 1)">${sleeve(jacket, shade)}</g><path fill="#ffe0c4" d="M-13 -8Q0 -16 13 -8Q16 4 8 10Q0 13 -8 10Q-16 4 -13 -8Z"/><path fill="none" stroke="#dba587" stroke-width="2" stroke-linecap="round" d="M-8 0Q0 -5 9 -1"/></g></g>`,
    '</g>',
  ].join('')

const BOY = child({
  hair: '<path fill="#2b1d1c" d="M-42 -4C-46 -56 46 -56 42 -4L38 14H-38Z"/>',
  // A cap of black silk with gold on it, its tails behind the ears.
  hat: '<path fill="#26356e" d="M-46 -8C-52 -40 -34 -58 -8 -60L0 -70L8 -60C34 -58 52 -40 46 -8Q0 -28 -46 -8Z"/><path fill="none" stroke="#f0c860" stroke-width="5" d="M-45 -12Q0 -32 45 -12"/><path fill="#f0c860" d="M0 -52L9 -42L0 -32L-9 -42Z"/><path fill="#26356e" d="M-46 -10Q-54 14 -46 32L-36 26Q-42 8 -38 -10ZM46 -10Q54 14 46 32L36 26Q42 8 38 -10Z"/>',
  jacket: '#57b9c6',
  shade: '#3a94a4',
  ribbon: '#26356e',
  legs: '<path fill="#cdbbe4" d="M-42 -100H42C54 -60 54 -30 40 -12H8L0 -56L-8 -12H-40C-54 -30 -54 -60 -42 -100Z"/><path fill="#26356e" d="M-38 -16H-10V-8H-38ZM10 -16H38V-8H10Z"/><path fill="#fdf8ee" d="M-42 0Q-44 -10 -34 -10H-10Q-6 0 -10 2H-40ZM42 0Q44 -10 34 -10H10Q6 0 10 2H40Z"/>',
})

const GIRL = child({
  braid: '<g transform="translate(0 -206)"><g class="braid"><path fill="none" stroke="#33211e" stroke-width="15" stroke-linecap="round" d="M34 22Q58 40 52 74"/><path fill="#d8394c" d="M44 70L64 74L60 112L50 98L38 110Z"/></g></g>',
  hair: '<path fill="#33211e" d="M-44 6C-52 -60 52 -60 44 6Q40 28 28 32H-28Q-40 28 -44 6Z"/>',
  // Her parting, and a small crown of flowers.
  hat: '<path fill="#33211e" d="M-41 2C-44 -36 -18 -44 0 -44C18 -44 44 -36 41 2C34 -14 16 -20 0 -32C-16 -20 -34 -14 -41 2Z"/><path fill="none" stroke="#6b4a42" stroke-width="2" d="M0 -46V-32"/><path fill="#1f2d5c" d="M-17 -44Q0 -52 17 -44L13 -62Q0 -68 -13 -62Z"/><g fill="#ff8fa3"><circle cx="-8" cy="-55" r="4"/><circle cx="8" cy="-55" r="4"/></g><circle cy="-58" r="4.5" fill="#f0c860"/>',
  jacket: '#fbd45f',
  shade: '#d6a836',
  ribbon: '#d8394c',
  legs: '<path fill="#dd4359" d="M-30 -108H30C56 -80 80 -34 82 -4Q42 10 0 8Q-42 10 -82 -4C-80 -34 -56 -80 -30 -108Z"/><path fill="none" stroke="#b52c44" stroke-width="3" stroke-linecap="round" d="M-16 -92Q-36 -50 -44 0M0 -92V2M16 -92Q36 -50 44 0"/><path fill="none" stroke="#f0c860" stroke-width="5" d="M-81 -14Q-42 0 0 -2T81 -14"/>',
})

/** The straw mat under each child. */
const mat = '<path fill="#8c3c48" d="M-150 -22H150L176 34H-176Z"/><path fill="#c8a462" d="M-132 -18H132L154 28H-154Z"/><path fill="none" stroke="#a88548" stroke-width="2" d="M-138 -6H138M-144 8H144M-149 19H149"/>'

/** What they wish, on paper above them: two short lines, as a panel of the app may cover what is beside them. */
const wish = (first: string, second: string, half: number) =>
  `<g class="words"><path fill="#fbf3e0" opacity="0.94" d="M${-half} -58Q${-half} -72 ${14 - half} -72H${half - 14}Q${half} -72 ${half} -58V6Q${half} 20 ${half - 14} 20H12L0 36L-12 20H${14 - half}Q${-half} 20 ${-half} 6Z"/><g font-family="system-ui, sans-serif" font-size="25" font-weight="600" text-anchor="middle" fill="#7a2436"><text y="-34">${first}</text><text y="1">${second}</text></g></g>`

/** A lantern of red and blue silk, hung at its top. */
const lantern = (delay: number) =>
  `<circle cy="62" r="90" fill="url(#glow)"/><g class="sway" style="animation-delay:${delay}s"><path stroke="#5a3a2c" stroke-width="3" d="M0 -6V22"/><path fill="#7a4a30" d="M-20 20H20V28H-20ZM-20 98H20V106H-20Z"/><path fill="#e8505a" d="M-22 28H22Q32 46 30 63H-30Q-32 46 -22 28Z"/><path fill="#4a78c8" d="M-30 63H30Q32 80 22 98H-22Q-32 80 -30 63Z"/><path fill="#ffe6a8" opacity="0.55" d="M-10 32H10Q15 63 10 94H-10Q-15 63 -10 32Z"/><path stroke="#f0c860" stroke-width="4" stroke-linecap="round" d="M0 106V130"/></g>`

/** A door of paper on a lattice, lit from within. */
const door = (x: number) =>
  `<g transform="translate(${x} 612)"><rect width="84" height="190" fill="#6a4430"/><rect x="7" y="7" width="70" height="176" fill="url(#paper)"/><path fill="none" stroke="#7a5238" stroke-width="3" d="M24 7V183M42 7V183M60 7V183M7 40H77M7 74H77M7 108H77M7 142H77"/></g>`

const HOUSE = [
  '<rect y="590" width="520" height="222" fill="#d9c3a0" opacity="0.5"/><rect y="590" width="520" height="222" fill="#33232c" opacity="0.55"/>',
  door(16),
  door(104),
  door(216),
  door(304),
  door(408),
  '<path fill="#5a3828" d="M196 570H212V812H196ZM392 570H406V812H392ZM500 570H520V812H500ZM0 574H524V592H0Z"/>',
  '<path fill="#8a8078" d="M-10 806H548V830H-10Z"/>',
  // The roof, its eaves turned up at the corner, with snow on the ridge.
  '<path fill="#262b3c" d="M-10 400H440C470 470 530 520 610 534Q604 556 580 562Q300 590 -10 584Z"/>',
  `<path fill="none" stroke="#3b4258" stroke-width="7" d="${many(13, i => `M${i * 36 - 4} 408C${round(i * 38)} 470 ${round(i * 42)} 530 ${round(i * 45 - 4)} 578`)}"/>`,
  '<path fill="none" stroke="#4a526c" stroke-width="9" stroke-linecap="round" d="M-10 582Q300 588 580 560Q600 554 610 534"/>',
  '<path fill="#1c2030" d="M-10 384H436L450 412H-10Z"/><path fill="#e8edf6" opacity="0.85" d="M-10 376Q200 366 432 380L438 390H-10Z"/>',
].join('')

/** The wall round the yard, stones under a row of tiles. */
const WALL = [
  '<rect x="520" y="690" width="1080" height="130" fill="#5c4a4a"/>',
  `<g fill="#75605c">${many(44, i => `<rect x="${round(528 + (i % 22) * 49 + hash(i, 41) * 8)}" y="${i < 22 ? 722 : 770}" width="${round(30 + hash(i, 42) * 12)}" height="${round(24 + hash(i, 43) * 10)}" rx="9"/>`)}</g>`,
  '<path fill="#262b3c" d="M510 668H1600V704H510Z"/>',
  `<path fill="none" stroke="#3b4258" stroke-width="6" d="${many(39, i => `M${520 + i * 28} 672V704`)}"/>`,
  '<path fill="#e8edf6" opacity="0.8" d="M510 670Q540 658 700 662T1100 660T1600 662V674H510Z"/>',
].join('')

/** A bare persimmon tree with a few fruits left for the magpie, which brings good news. */
const TREE = [
  '<path fill="none" stroke="#2c1d20" stroke-linecap="round" stroke-width="30" d="M1530 830C1520 720 1548 640 1520 540"/>',
  '<path fill="none" stroke="#2c1d20" stroke-linecap="round" stroke-width="15" d="M1524 610C1490 540 1440 520 1392 520M1522 560C1540 500 1590 470 1620 460M1520 545C1500 480 1510 430 1490 390"/>',
  '<path fill="none" stroke="#2c1d20" stroke-linecap="round" stroke-width="7" d="M1450 527C1430 500 1410 490 1384 484M1500 440C1470 420 1452 416 1430 420M1506 470C1540 440 1548 420 1552 396"/>',
  `<g fill="#f08a3c">${[[1386, 500], [1432, 436], [1552, 412], [1488, 408], [1578, 494]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13"/>`).join('')}</g>`,
  at(1446, 520, [
    '<g class="tail"><path fill="#1b2438" d="M14 -22L74 2L66 12L8 -8Z"/></g>',
    '<path fill="#1b2438" d="M-34 -44C-34 -62 -8 -62 -4 -46C14 -42 26 -24 20 -10C6 2 -20 0 -26 -18C-30 -28 -34 -36 -34 -44Z"/><path fill="#f4f6fa" d="M-24 -20C-16 -30 6 -26 12 -10C2 -1 -18 -2 -24 -20Z"/><path fill="#3f6cb4" d="M-2 -40C14 -36 24 -24 22 -14L2 -24Z"/><path fill="#10141e" d="M-32 -52L-50 -44L-32 -42Z"/><circle cx="-23" cy="-49" r="3" fill="#f4f6fa"/><path stroke="#10141e" stroke-width="3" d="M-8 -2V6M2 -2V6"/>',
  ]),
].join('')

/** A shield kite with a red spot, on its string. */
const KITE = `<g class="high">${at(1180, 270, [
  '<g class="kite"><path fill="none" stroke="#f4f1e2" stroke-width="1.5" opacity="0.5" d="M0 20C-40 160 -120 280 -260 400"/><path fill="#f6eedc" d="M-46 -60H46V60H-46Z"/><path fill="#3f6cb4" d="M-46 -60H46V-40H-46Z"/><path fill="#d8394c" d="M-46 44H46V60H-46Z"/><circle r="19" fill="#d8394c"/><circle r="9" fill="#1c1626"/><path stroke="#8a6a48" stroke-width="2" d="M-46 -60L46 60M46 -60L-46 60"/></g>',
])}</g>`

export const SEBAE_BACKDROP: Backdrop = {
  alt: 'A boy and a girl in hanbok making a deep bow for the new year, in the yard of a Korean house at dawn',
  tint: '#1a1422',
  // On their feet, their wish above them.
  rest: { lap: LAP, start: 0.5, spans: [[13.5, 15]] },
  draw: () =>
    drawing(
      STYLE,
      [
        linear('sky', [0, '#0c1030'], [0.4, '#2a2050'], [0.58, '#74365c'], [0.7, '#d4704e']),
        linear('yard', [0, '#8a7f92'], [1, '#4c4258']),
        linear('paper', [0, '#ffdc98'], [1, '#f6b45c']),
        radial('sun', [0, '#fff0c0'], [0.2, '#ffc070', 0.85], [0.55, '#ff9c5c', 0.3], [1, '#ff8a50', 0]),
        radial('glow', [0, '#ffb060', 0.5], [1, '#ff9048', 0]),
      ],
      [
        fill('url(#sky)'),
        stars(80, 420),
        // The first sun of the year.
        '<circle class="dawn" cx="830" cy="640" r="330" fill="url(#sun)"/><circle cx="830" cy="640" r="58" fill="#ffe2a0"/>',
        '<path fill="#5a3358" d="M0 640Q160 560 320 610T640 600T900 640T1180 570T1420 600T1600 560V760H0Z"/>',
        '<path fill="#3c2546" d="M0 690Q240 640 520 680T980 690T1320 640T1600 660V780H0Z"/>',
        KITE,
        WALL,
        `<path fill="url(#yard)" d="M0 812Q400 800 800 814T1600 808V${HEIGHT}H0Z"/>`,
        '<g fill="#e8edf6" opacity="0.5"><path d="M560 846Q700 826 860 844Q780 862 640 860ZM1000 950Q1080 936 1180 950Q1100 964 1020 962ZM20 962Q90 948 160 962Q100 974 40 972Z"/></g>',
        HOUSE,
        TREE,
        at(82, 582, [lantern(-1)]),
        at(560, 566, [lantern(-4)]),
        at(LEFT, YARD, [mat, BOY]),
        at(RIGHT, YARD, [mat, `<g class="her">${GIRL}</g>`]),
        at(LEFT, YARD - 322, [wish('새해 복', '많이 받으세요', 92)]),
        at(RIGHT, YARD - 322, [wish('Happy', 'New Year', 72)]),
        `<g class="snow" fill="#ffffff" opacity="0.6">${many(34, i => {
          const x = round(hash(i, 141) * WIDTH)
          const y = round(hash(i, 142) * HEIGHT)
          const r = round(1.2 + hash(i, 143) * 1.8)

          return `<circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x}" cy="${round(y - HEIGHT)}" r="${r}"/>`
        })}</g>`,
      ],
    ),
}
