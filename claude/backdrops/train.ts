import { type Backdrop, HEIGHT, LEFT, RIGHT, TWINKLE, WIDTH, at, blur, crescent, drawing, fill, forest, linear, many, radial, stars } from './kit'

/** The top of the viaduct, where the rails are. */
const RAILS = 800

const STYLE = `${TWINKLE}
.train{animation:ride 44s linear -22s infinite}
.wheel{animation:turn 5s linear infinite}
.puff{animation:puff 6s ease-out infinite}
@keyframes ride{from{transform:translateX(-1520px)}to{transform:translateX(1100px)}}
@keyframes turn{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes puff{from{transform:translate(50px,40px) scale(0.35);opacity:0}20%{opacity:0.6}to{transform:translate(-90px,-36px) scale(1.35);opacity:0}}
`

const wheel = (x: number, r: number) =>
  at(x, -r, [
    `<g class="wheel"><circle r="${r}" fill="#17181f" stroke="#c23b34" stroke-width="4"/><path stroke="#c23b34" stroke-width="3" d="M${-r} 0H${r}M0 ${-r}V${r}"/></g>`,
  ])

const carriage = (x: number) =>
  at(x, RAILS, [
    '<path fill="#17181f" d="M-126 -26H126V-14H-126Z"/><path fill="#7a2c34" d="M-120 -104H120V-26H-120Z"/><path fill="#4a1a24" d="M-126 -104Q-120 -122 -100 -122H100Q120 -122 126 -104Z"/><path fill="#d8a850" d="M-120 -46H120V-41H-120Z"/>',
    `<path fill="#ffdf90" d="${many(5, i => `M${-106 + i * 45} -92h32v34h-32Z`)}"/>`,
    wheel(-84, 15), wheel(-46, 15), wheel(46, 15), wheel(84, 15),
  ])

export const TRAIN_BACKDROP: Backdrop = {
  alt: 'A steam train crossing a viaduct in the mountains at night',
  tint: '#12141c',
  // While any of it is on the bridge.
  rest: { lap: 44, start: 0, spans: [[24, 62]] },
  draw: () =>
    drawing(
      STYLE,
      [
        linear('sky', [0, '#070d20'], [0.55, '#1e2c50'], [0.8, '#54506e']),
        linear('hill', [0, '#33406a'], [1, '#1c2440']),
        linear('stone', [0, '#5a5668'], [1, '#26242f']),
        radial('light', [0, '#ffe6a0', 0.75], [1, '#ffcf70', 0]),
        blur('soft', 6),
      ],
      [
        fill('url(#sky)'),
        stars(100, 520),
        crescent(LEFT + 20, 180),
        '<path fill="url(#hill)" d="M0 660L140 470L250 590L400 400L560 600L760 480L960 620L1160 430L1290 560L1420 380L1600 580V1000H0Z"/><path fill="#d8def0" opacity="0.75" d="M400 400L446 458L414 450L392 474L366 442ZM1420 380L1466 432L1432 426L1408 452L1382 424ZM1160 430L1198 470L1164 466L1144 484L1124 464Z"/>',
        `<path fill="#18223a" d="${forest(28, 800, 200, 261)}M0 780H${WIDTH}V${HEIGHT}H0Z"/>`,
        // The viaduct: stone, with arches cut out of it.
        `<path fill="url(#stone)" fill-rule="evenodd" d="M0 ${RAILS + 8}H${WIDTH}V${HEIGHT}H0Z${many(10, i => `M${i * 164 + 14} ${HEIGHT}V910A68 68 0 0 1 ${i * 164 + 150} 910V${HEIGHT}Z`)}"/>`,
        `<path fill="#77738a" d="M0 ${RAILS + 8}H${WIDTH}V${RAILS + 22}H0Z"/><path fill="#a8a6b8" d="M0 ${RAILS}H${WIDTH}V${RAILS + 5}H0Z"/>`,
        `<path fill="none" stroke="#3a3846" stroke-width="5" d="${many(10, i => `M${i * 164 + 10} 912A72 72 0 0 1 ${i * 164 + 154} 912`)}"/>`,
        // The train, whose engine rests on the right.
        '<g class="train">',
        carriage(1038), carriage(774), carriage(510), carriage(LEFT - 39),
        at(RIGHT, RAILS, [
          '<ellipse cx="190" cy="-62" rx="230" ry="80" fill="url(#light)"/>',
          `<g fill="#d8dcea" filter="url(#soft)">${many(5, i => `<g transform="translate(${64 - i * 34} ${-180 - i * 22})"><circle class="puff" r="${26 + i * 7}" opacity="0.4" style="animation-delay:${-i * 1.2}s"/></g>`)}</g>`,
          '<path fill="#17181f" d="M-140 -30H112V-16H-140ZM100 -34L142 -2H100Z"/>',
          '<path fill="#26443c" d="M-136 -86H-76V-26H-136Z"/><path fill="#14100e" d="M-132 -86Q-106 -106 -80 -86Z"/>',
          '<path fill="#2f5a4c" d="M-66 -132H-8V-26H-66Z"/><path fill="#17181f" d="M-76 -144H2V-130H-76Z"/><path fill="#ffdf90" d="M-54 -118H-20V-86H-54Z"/>',
          '<rect x="-8" y="-96" width="112" height="62" rx="8" fill="#2f5a4c"/><path fill="#d8a850" d="M22 -96H28V-34H22ZM60 -96H66V-34H60Z"/><rect x="98" y="-92" width="12" height="54" rx="4" fill="#17181f"/>',
          '<path fill="#17181f" d="M70 -96V-128L62 -146H98L90 -128V-96Z"/><path fill="#d8a850" d="M26 -96Q26 -116 38 -116T50 -96Z"/><circle cx="112" cy="-74" r="9" fill="#fff2c0"/>',
          wheel(-116, 14), wheel(-92, 14), wheel(-40, 25), wheel(16, 25), wheel(66, 17), wheel(100, 14),
          '<path stroke="#c8ccd8" stroke-width="6" stroke-linecap="round" d="M-40 -25H16"/>',
        ]),
        '</g>',
      ],
    ),
}
