import { type Backdrop, FIREFLIES, HEIGHT, LEFT, RIGHT, TWINKLE, WIDTH, at, blur, drawing, fill, fireflies, forest, linear, many, radial, stars } from './kit'

const STYLE = `${TWINKLE}${FIREFLIES}
.look{animation:look 9s ease-in-out infinite}
.blink{animation:blink 7s linear infinite}
.mist{animation:drift 24s ease-in-out infinite alternate}
@keyframes look{0%,20%,100%{transform:translateX(0)}35%,50%{transform:translateX(-9px)}68%,84%{transform:translateX(9px)}}
@keyframes blink{0%,91%,100%{transform:scaleY(1)}95.5%{transform:scaleY(0.08)}}
@keyframes drift{from{transform:translateX(-70px)}to{transform:translateX(70px)}}
`

export const OWL_BACKDROP: Backdrop = {
  alt: 'An owl on a branch before a full moon, above a misty forest',
  tint: '#10171a',
  draw: () =>
    drawing(
      STYLE,
      [
        linear('sky', [0, '#06101c'], [0.55, '#143244'], [0.85, '#2f5a5e']),
        radial('halo', [0, '#f4f0c8', 0.5], [0.5, '#c8e0c0', 0.16], [1, '#c8e0c0', 0]),
        linear('bark', [0, '#2e2420'], [1, '#17110f']),
        blur('soft', 22),
      ],
      [
        fill('url(#sky)'),
        stars(80, 520),
        at(RIGHT - 10, 400, ['<circle r="330" fill="url(#halo)"/><circle r="142" fill="#f2ecc8"/><g fill="#dcd4a4"><circle cx="-76" cy="-50" r="20"/><circle cx="80" cy="-70" r="14"/><circle cx="-92" cy="34" r="13"/><circle cx="96" cy="26" r="22"/></g>']),
        `<path fill="#1d4048" d="${forest(26, 800, 260, 151)}M0 780H${WIDTH}V${HEIGHT}H0Z"/>`,
        '<ellipse class="mist" cx="800" cy="800" rx="1000" ry="46" fill="#a8ccc8" opacity="0.3" filter="url(#soft)"/>',
        `<path fill="#10282e" d="${forest(17, 900, 330, 161)}M0 880H${WIDTH}V${HEIGHT}H0Z"/>`,
        '<ellipse class="mist" cx="700" cy="910" rx="1000" ry="36" fill="#a8ccc8" opacity="0.2" filter="url(#soft)"/>',
        // An old tree on the left, with a hollow.
        at(LEFT - 60, 1000, [
          '<path fill="url(#bark)" d="M-90 0C-40 -160 -50 -400 -80 -1010H50C26 -640 40 -200 100 0Z"/><path fill="none" stroke="#241b18" stroke-width="34" stroke-linecap="round" d="M10 -560C80 -590 110 -640 190 -650"/><path fill="none" stroke="#231a17" stroke-width="16" stroke-linecap="round" d="M110 -622C140 -660 150 -690 146 -726"/>',
          '<ellipse cx="-6" cy="-400" rx="26" ry="38" fill="#080606"/><path fill="none" stroke="#4a3a32" stroke-width="4" opacity="0.7" d="M-56 -90C-30 -260 -44 -520 -58 -900M36 -60C10 -240 14 -300 24 -340M22 -480C10 -640 10 -760 22 -960"/>',
          `<path fill="#2e5a48" d="${many(7, i => `M${128 + i * 11} ${-640 - (i % 3) * 7}q${i % 2 ? 24 : -14} -26 4 -46q18 22 -4 46Z`)}"/>`,
        ]),
        // The branch, and the owl on it.
        at(RIGHT, 560, [
          '<path fill="none" stroke="#2a1f1b" stroke-width="26" stroke-linecap="round" d="M330 -40C200 0 100 10 -120 18"/><path fill="none" stroke="#2a1f1b" stroke-width="12" stroke-linecap="round" d="M-60 16C-90 40 -110 44 -136 70M150 0C130 40 136 60 112 92"/>',
          `<path fill="#2e5a48" d="${many(6, i => `M${-140 + i * 9} ${66 - (i % 3) * 14}q${i % 2 ? 22 : -24} 14 -8 38q22 -14 8 -38Z`)}${many(5, i => `M${112 + (i % 2) * 8} ${84 - i * 10}q-26 10 -18 34q24 -8 18 -34Z`)}"/>`,
          '<path fill="#6b4a32" d="M-22 -8L-16 66L0 54L16 66L22 -8Z"/>',
          '<path fill="#8a6242" d="M0 -186C50 -186 66 -146 64 -104C66 -40 40 6 0 6C-40 6 -66 -40 -64 -104C-66 -146 -50 -186 0 -186Z"/>',
          '<path fill="#e6cfa4" d="M0 -92C32 -92 40 -40 0 -4C-40 -40 -32 -92 0 -92Z"/><path fill="none" stroke="#a8804e" stroke-width="4" stroke-linecap="round" d="M-18 -68q6 8 12 0M6 -68q6 8 12 0M-6 -52q6 8 12 0M-20 -48q5 7 9 0M11 -48q5 7 9 0M-13 -32q6 7 11 0M2 -32q6 7 11 0"/>',
          '<path fill="#5a3c28" d="M-62 -104C-74 -60 -62 -20 -36 -2C-34 -44 -40 -78 -62 -104ZM62 -104C74 -60 62 -20 36 -2C34 -44 40 -78 62 -104Z"/>',
          '<path fill="#8a6242" d="M-52 -152L-62 -206L-18 -184ZM52 -152L62 -206L18 -184Z"/>',
          '<circle cx="-25" cy="-136" r="29" fill="#e6cfa4"/><circle cx="25" cy="-136" r="29" fill="#e6cfa4"/>',
          '<g transform="translate(0 -136)"><g class="blink"><circle cx="-25" r="19" fill="#ffc43a"/><circle cx="25" r="19" fill="#ffc43a"/><g class="look"><circle cx="-25" r="9" fill="#17110f"/><circle cx="25" r="9" fill="#17110f"/><circle cx="-22" cy="-4" r="3" fill="#ffffff"/><circle cx="28" cy="-4" r="3" fill="#ffffff"/></g></g></g>',
          '<path fill="#e8a040" d="M-8 -122H8L0 -102Z"/><path fill="none" stroke="#e8a040" stroke-width="7" stroke-linecap="round" d="M-26 4V20M-16 4V22M16 4V22M26 4V20"/>',
        ]),
        fireflies(12, LEFT + 60, 780, 330, 171),
        fireflies(12, RIGHT, 800, 330, 181),
      ],
    ),
}
