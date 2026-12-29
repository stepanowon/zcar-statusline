import { hash } from '../../shared/scene'
import { type Backdrop, HEIGHT, LEFT, TWINKLE, WIDTH, at, blur, drawing, fill, linear, many, radial, round, stars } from './kit'

/** Where the feet of the one that crosses are. */
const PATH = 912
/** The seconds for it to come, slide away and have the other way walked too. */
const LAP = 20

// The one that crosses is drawn twice, on its feet and on its belly, and one
// takes the place of the other as it throws itself down. It has half a lap to
// cross; in the other half the same comes from the right.
const STYLE = `${TWINKLE}
.aurora{animation:drift 16s ease-in-out infinite alternate}
.aurora.b{animation-duration:21s;animation-direction:alternate-reverse}
.waddle{animation:waddle 0.55s ease-in-out infinite alternate}
.waddle.slow{animation-duration:1.9s}
.foot{animation:step 0.55s ease-in-out infinite alternate}
.foot.b{animation-direction:alternate-reverse}
.walk{animation:walk ${LAP}s linear infinite}
.drop{animation:drop ${LAP}s ease-in infinite}
.slide{animation:slide ${LAP}s infinite}
.spray{animation:spray 0.9s linear infinite}
.back{opacity:0;animation:there 1s linear infinite}
.back .walk,.back .drop,.back .slide{animation-delay:-${LAP / 2}s}
.floe{animation:bob 7s ease-in-out infinite alternate}
.snow{animation:fall 34s linear infinite}
@keyframes drift{from{transform:translate(-60px,8px);opacity:0.45}to{transform:translate(60px,-12px);opacity:0.8}}
@keyframes waddle{from{transform:rotate(-8deg)}to{transform:rotate(8deg)}}
@keyframes step{from{transform:translateY(0)}to{transform:translateY(-9px)}}
@keyframes walk{0%{transform:translateX(-470px)}28%,100%{transform:translateX(0)}}
@keyframes drop{0%,27%{transform:rotate(0deg);opacity:1}29.6%{transform:translate(26px,-12px) rotate(66deg);opacity:1}29.9%,100%{transform:translate(26px,-12px) rotate(72deg);opacity:0}}
@keyframes slide{0%,29.6%{transform:translateX(-880px);opacity:0}29.8%{transform:translateX(-880px);opacity:1;animation-timing-function:cubic-bezier(0.3,0.2,0.75,0.85)}47%{transform:translateX(480px);opacity:1}48%,100%{transform:translateX(480px);opacity:0}}
@keyframes spray{from{transform:translate(20px,0);opacity:0.9}to{transform:translate(-70px,-26px);opacity:0}}
@keyframes there{from,to{opacity:1}}
@keyframes bob{from{transform:translateY(-4px)}to{transform:translateY(5px)}}
@keyframes fall{from{transform:translateY(0)}to{transform:translateY(${HEIGHT}px)}}
`

/** A foot with three toes. Its upper half is under the body, however that leans. */
const foot = (x: number, name: string) =>
  `<g transform="translate(${x} 0)"><path class="${name}" fill="#f29a2e" stroke="#c8741a" stroke-width="2" stroke-linejoin="round" d="M-13 -26H13C18 -16 25 -4 26 7Q18 3 13 10Q6 4 0 10Q-6 4 -13 10Q-18 3 -26 7C-25 -4 -18 -16 -13 -26Z"/></g>`

/** A penguin on its feet, which its body leaves in sight. */
const standing = (pace: string) =>
  [
    '<ellipse cy="7" rx="54" ry="8" fill="#5f8cae" opacity="0.5"/>',
    foot(-23, 'foot'),
    foot(23, 'foot b'),
    `<g class="waddle ${pace}"><g transform="translate(0 -4)">`,
    '<path fill="#1a2233" d="M-44 -72Q-86 -62 -84 -40Q-60 -42 -38 -50ZM44 -72Q86 -62 84 -40Q60 -42 38 -50Z"/>',
    '<path fill="#1a2233" d="M0 -168C34 -168 40 -140 40 -118C55 -84 58 -32 44 -12Q36 -2 0 -2Q-36 -2 -44 -12C-58 -32 -55 -84 -40 -118C-40 -140 -34 -168 0 -168Z"/>',
    '<path fill="#f6f8fb" d="M0 -98C32 -98 38 -10 0 -10C-38 -10 -32 -98 0 -98ZM-16 -146C-32 -144 -28 -108 0 -106C28 -108 32 -144 16 -146Q0 -146 0 -136Q0 -146 -16 -146Z"/>',
    '<circle cx="-13" cy="-130" r="5" fill="#10141e"/><circle cx="13" cy="-130" r="5" fill="#10141e"/><path fill="#f29a2e" d="M-9 -122H9L0 -108Z"/>',
    '</g></g>',
  ].join('')

/** One on its belly, its head to the right, snow flying up behind it. */
const lying = [
  '<ellipse cy="2" rx="104" ry="8" fill="#5f8cae" opacity="0.5"/>',
  `<g fill="#ffffff">${many(7, i => `<g transform="translate(${-92 - i * 11} ${-6 - (i % 3) * 9})"><circle class="spray" r="${4 + (i % 3) * 2}" opacity="0.8" style="animation-delay:${round(-i * 0.13)}s"/></g>`)}</g>`,
  '<path transform="translate(8 0)" fill="#f29a2e" stroke="#c8741a" stroke-width="2" stroke-linejoin="round" d="M-82 -34L-112 -52Q-114 -44 -124 -44Q-120 -36 -128 -30Q-118 -28 -116 -20L-84 -22ZM-84 -20L-114 -22Q-114 -14 -124 -12Q-118 -6 -122 2Q-112 -1 -106 4L-82 -6Z"/>',
  '<path fill="#1a2233" d="M-92 -18C-98 -52 -52 -76 0 -74C32 -74 46 -92 74 -90C104 -88 116 -62 106 -44C92 -20 60 -4 10 -2C-40 0 -88 -2 -92 -18Z"/>',
  '<path fill="#f6f8fb" d="M-84 -10C-50 -34 14 -30 66 -34C72 -44 62 -58 70 -70C82 -76 98 -70 100 -58C104 -48 104 -40 98 -34C84 -14 50 -3 10 -2C-40 0 -76 -2 -84 -10Z"/>',
  '<circle cx="86" cy="-60" r="5" fill="#10141e"/><path fill="#f29a2e" d="M102 -62L126 -52L102 -46Z"/>',
  '<path fill="#2c384e" d="M10 -54C-18 -62 -46 -72 -70 -98C-72 -68 -46 -40 -6 -36Z"/>',
].join('')

/** It waddles in from the left, throws itself on its belly and slides out on the right. */
const crossing = [
  // On its feet it comes as far as here.
  at(LEFT + 105, PATH, [`<g class="walk"><g class="drop">${standing('')}</g></g>`], 0.95),
  at(1280, PATH, [`<g class="slide">${lying}</g>`], 0.95),
].join('')

export const PENGUIN_BACKDROP: Backdrop = {
  alt: 'A penguin waddling over the ice and sliding away on its belly, under the northern lights',
  tint: '#0f1822',
  // On its feet, before it throws itself down, on either side.
  rest: { lap: LAP / 2, start: 4.8, spans: [[4.6, 5.3]] },
  draw: () =>
    drawing(
      STYLE,
      [
        linear('sky', [0, '#050b1e'], [0.6, '#123050'], [0.8, '#2f6480']),
        linear('green', [0, '#3fe0a0', 0], [0.6, '#48e8b0', 0.75], [1, '#40c8d8', 0]),
        linear('violet', [0, '#a060e0', 0], [0.6, '#8a70f0', 0.6], [1, '#40c8d8', 0]),
        linear('ice', [0, '#c8e0ee'], [1, '#7ba6c2']),
        linear('berg', [0, '#d8ecf6'], [1, '#6d9cba']),
        radial('light', [0, '#ffd080', 0.7], [1, '#ffb050', 0]),
        blur('soft', 16),
      ],
      [
        fill('url(#sky)'),
        stars(90, 560),
        '<g filter="url(#soft)"><path class="aurora" fill="url(#green)" d="M-80 330C200 160 380 420 700 260S1240 120 1700 300V480C1240 330 1000 500 700 440S200 370 -80 520Z"/><path class="aurora b" fill="url(#violet)" d="M-80 210C240 330 500 90 820 190S1360 330 1700 150V330C1340 470 1100 300 820 340S260 450 -80 380Z"/></g>',
        '<rect y="700" width="1600" height="300" fill="#1c4a66"/>',
        '<path fill="url(#berg)" opacity="0.75" d="M60 716L130 590L190 640L250 560L350 716ZM1130 716L1200 620L1262 566L1330 650L1390 610L1480 716Z"/>',
        '<g class="floe"><path fill="#b8d6e6" d="M420 768L520 742H700L760 770L640 784H470ZM940 760L1010 744H1120L1160 764L1080 776Z"/></g>',
        `<path fill="url(#ice)" d="M0 812Q300 770 620 822T1140 818T${WIDTH} 796V${HEIGHT}H0Z"/>`,
        '<path fill="none" stroke="#eef8fd" stroke-width="5" opacity="0.8" d="M0 812Q300 770 620 822T1140 818T1600 796"/>',
        // The igloo, lit from within.
        at(LEFT - 20, 846, [
          '<ellipse cy="2" rx="150" ry="14" fill="#5f8cae" opacity="0.5"/>',
          '<path fill="#e4f1f8" d="M-124 0A124 116 0 0 1 124 0Z"/>',
          '<g fill="none" stroke="#9cc0d6" stroke-width="3"><path d="M-118 -36H118M-98 -72H98M-60 -102H60M-70 -36V0M-84 -72V-36M-24 -72V-36M36 -72V-36M88 -72V-36M-46 -102V-72M10 -102V-72M94 -36V0"/></g>',
          '<path fill="#cfe4f0" d="M-52 0V-24A52 52 0 0 1 52 -24V0Z"/><path fill="#ffc870" d="M-34 0V-20A34 36 0 0 1 34 -20V0Z"/><ellipse cy="8" rx="110" ry="30" fill="url(#light)"/>',
        ], 0.8),
        // A young one looks on.
        at(1395, 852, [standing('slow').replaceAll('class="foot', 'class="still')], 0.5),
        crossing,
        `<g transform="translate(${WIDTH} 0) scale(-1 1)"><g class="back">${crossing}</g></g>`,
        `<g class="snow" fill="#ffffff" opacity="0.7">${many(46, i => {
          const x = round(hash(i, 101) * WIDTH)
          const y = round(hash(i, 102) * HEIGHT)
          const r = round(1.2 + hash(i, 103) * 2)

          return `<circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x}" cy="${round(y - HEIGHT)}" r="${r}"/>`
        })}</g>`,
      ],
    ),
}
