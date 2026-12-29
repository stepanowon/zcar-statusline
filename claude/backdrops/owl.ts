import { type Backdrop, FIREFLIES, HEIGHT, LEFT, RIGHT, TWINKLE, WIDTH, at, blur, drawing, fill, fireflies, forest, linear, lower, many, radial, stars } from './kit'

/** The seconds for the owl to come, sit, leave and stay away. */
const LAP = 20

// It comes in the first quarter of a lap, sits for the next, and then flies back
// to where it came from. Its wings are folded only while it sits.
const STYLE = `${TWINKLE}${FIREFLIES}
${lower('moon', 120)}
${lower('perch', 185)}
.look{animation:look 6s ease-in-out infinite}
.blink{animation:blink 5s linear infinite}
.mist{animation:drift 24s ease-in-out infinite alternate}
.way{animation:way ${LAP}s infinite}
.climb{animation:climb ${LAP}s ease-in-out infinite}
.lean{animation:lean ${LAP}s ease-in-out infinite}
.folded{animation:folded ${LAP}s linear infinite}
.spread{opacity:0;animation:spread ${LAP}s linear infinite}
.wing{animation:flap 0.55s ease-in-out infinite alternate}
.far{animation:far 27s linear -6s infinite}
@keyframes look{0%,15%,100%{transform:translateX(0)}30%,45%{transform:translateX(-9px)}65%,82%{transform:translateX(9px)}}
@keyframes blink{0%,91%,100%{transform:scaleY(1)}95.5%{transform:scaleY(0.08)}}
@keyframes drift{from{transform:translateX(-70px)}to{transform:translateX(70px)}}
@keyframes way{0%{transform:translateX(-1520px);animation-timing-function:cubic-bezier(0.35,0.35,0.6,1)}29%,52%{transform:translateX(0);animation-timing-function:cubic-bezier(0.4,0,0.65,0.65)}81%,100%{transform:translateX(-1520px)}}
@keyframes climb{0%{transform:translateY(-60px)}14%{transform:translateY(-190px)}29%,52%{transform:translateY(0)}60%{transform:translateY(-190px)}81%,100%{transform:translateY(-90px)}}
@keyframes lean{0%,20%{transform:rotate(13deg)}29%,52%{transform:rotate(0deg)}57%,81%{transform:rotate(-13deg)}81.1%,100%{transform:rotate(13deg)}}
@keyframes folded{0%,28.5%{opacity:0}29.5%,51.5%{opacity:1}52.5%,100%{opacity:0}}
@keyframes spread{0%,28.5%{opacity:1}29.5%,51.5%{opacity:0}52.5%,100%{opacity:1}}
@keyframes flap{from{transform:rotate(-34deg)}to{transform:rotate(26deg) scaleY(0.9)}}
@keyframes far{from{transform:translateX(1500px)}to{transform:translateX(-700px)}}
`

/** A wing held out to the right of the shoulder it starts at. */
const wing = [
  '<path fill="#7a5436" d="M-6 -22C36 -62 96 -68 158 -34C156 -18 148 -8 136 -2C132 12 120 20 106 20C98 32 84 36 72 32C62 42 46 44 34 38C22 42 8 40 -6 30Z"/>',
  '<path fill="#94694a" d="M-6 -22C36 -62 96 -68 158 -34C120 -38 70 -34 -6 4Z"/>',
  '<path fill="none" stroke="#e6cfa4" stroke-width="4" stroke-linecap="round" opacity="0.75" d="M34 16Q40 24 48 16M68 10Q74 18 82 10M100 2Q106 9 113 1M50 -6Q56 2 64 -6M84 -14Q90 -7 98 -15"/>',
].join('')
const wings = `<g transform="translate(48 -104)"><g class="wing">${wing}</g></g><g transform="translate(-48 -104) scale(-1 1)"><g class="wing">${wing}</g></g>`

export const OWL_BACKDROP: Backdrop = {
  alt: 'An owl flying over a misty forest to a branch before the full moon, and off again',
  tint: '#10171a',
  // On its branch, or in flight at the side of the conversation.
  rest: { lap: LAP, start: 7, spans: [[5.9, 11.3], [14.6, 15.4], [21, 21.5]] },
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
        at(RIGHT - 10, 400, ['<g class="moon"><circle r="330" fill="url(#halo)"/><circle r="142" fill="#f2ecc8"/><g fill="#dcd4a4"><circle cx="-76" cy="-50" r="20"/><circle cx="80" cy="-70" r="14"/><circle cx="-92" cy="34" r="13"/><circle cx="96" cy="26" r="22"/></g></g>']),
        `<path fill="#1d4048" d="${forest(26, 800, 260, 151)}M0 780H${WIDTH}V${HEIGHT}H0Z"/>`,
        '<ellipse class="mist" cx="800" cy="800" rx="1000" ry="46" fill="#a8ccc8" opacity="0.3" filter="url(#soft)"/>',
        `<path fill="#10282e" d="${forest(17, 900, 330, 161)}M0 880H${WIDTH}V${HEIGHT}H0Z"/>`,
        // Another one, far off.
        at(400, 330, [
          `<g class="far"><g fill="#0c1c24"><ellipse cy="-90" rx="42" ry="70"/><path d="M-40 -120L-44 -178L0 -150L44 -178L40 -120Z"/></g><g opacity="0.95">${wings.replace(/#7a5436|#94694a/g, '#0c1c24').replaceAll('#e6cfa4', '#0c1c24')}</g></g>`,
        ], 0.34),
        '<ellipse class="mist" cx="700" cy="910" rx="1000" ry="36" fill="#a8ccc8" opacity="0.2" filter="url(#soft)"/>',
        // An old tree on the left, with a hollow.
        at(LEFT - 60, 1000, [
          '<path fill="url(#bark)" d="M-90 0C-40 -160 -50 -400 -80 -1010H50C26 -640 40 -200 100 0Z"/><path fill="none" stroke="#241b18" stroke-width="34" stroke-linecap="round" d="M10 -560C80 -590 110 -640 190 -650"/><path fill="none" stroke="#231a17" stroke-width="16" stroke-linecap="round" d="M110 -622C140 -660 150 -690 146 -726"/>',
          '<ellipse cx="-6" cy="-400" rx="26" ry="38" fill="#080606"/><path fill="none" stroke="#4a3a32" stroke-width="4" opacity="0.7" d="M-56 -90C-30 -260 -44 -520 -58 -900M36 -60C10 -240 14 -300 24 -340M22 -480C10 -640 10 -760 22 -960"/>',
          `<path fill="#2e5a48" d="${many(7, i => `M${128 + i * 11} ${-640 - (i % 3) * 7}q${i % 2 ? 24 : -14} -26 4 -46q18 22 -4 46Z`)}"/>`,
        ]),
        // The branch, and the owl on it.
        '<g class="perch">',
        at(RIGHT, 560, [
          '<path fill="none" stroke="#2a1f1b" stroke-width="26" stroke-linecap="round" d="M330 -40C200 0 100 10 -120 18"/><path fill="none" stroke="#2a1f1b" stroke-width="12" stroke-linecap="round" d="M-60 16C-90 40 -110 44 -136 70M150 0C130 40 136 60 112 92"/>',
          `<path fill="#2e5a48" d="${many(6, i => `M${-140 + i * 9} ${66 - (i % 3) * 14}q${i % 2 ? 22 : -24} 14 -8 38q22 -14 8 -38Z`)}${many(5, i => `M${112 + (i % 2) * 8} ${84 - i * 10}q-26 10 -18 34q24 -8 18 -34Z`)}"/>`,
          '<g class="way"><g class="climb"><g class="lean">',
          `<g class="spread">${wings}</g>`,
          '<path fill="#6b4a32" d="M-22 -8L-16 66L0 54L16 66L22 -8Z"/>',
          '<path fill="#8a6242" d="M0 -186C50 -186 66 -146 64 -104C66 -40 40 6 0 6C-40 6 -66 -40 -64 -104C-66 -146 -50 -186 0 -186Z"/>',
          '<path fill="#e6cfa4" d="M0 -92C32 -92 40 -40 0 -4C-40 -40 -32 -92 0 -92Z"/><path fill="none" stroke="#a8804e" stroke-width="4" stroke-linecap="round" d="M-18 -68q6 8 12 0M6 -68q6 8 12 0M-6 -52q6 8 12 0M-20 -48q5 7 9 0M11 -48q5 7 9 0M-13 -32q6 7 11 0M2 -32q6 7 11 0"/>',
          '<g class="folded"><path fill="#5a3c28" d="M-62 -104C-74 -60 -62 -20 -36 -2C-34 -44 -40 -78 -62 -104ZM62 -104C74 -60 62 -20 36 -2C34 -44 40 -78 62 -104Z"/></g>',
          '<path fill="#8a6242" d="M-52 -152L-62 -206L-18 -184ZM52 -152L62 -206L18 -184Z"/>',
          '<circle cx="-25" cy="-136" r="29" fill="#e6cfa4"/><circle cx="25" cy="-136" r="29" fill="#e6cfa4"/>',
          '<g transform="translate(0 -136)"><g class="blink"><circle cx="-25" r="19" fill="#ffc43a"/><circle cx="25" r="19" fill="#ffc43a"/><g class="look"><circle cx="-25" r="9" fill="#17110f"/><circle cx="25" r="9" fill="#17110f"/><circle cx="-22" cy="-4" r="3" fill="#ffffff"/><circle cx="28" cy="-4" r="3" fill="#ffffff"/></g></g></g>',
          '<path fill="#e8a040" d="M-8 -122H8L0 -102Z"/><path fill="none" stroke="#e8a040" stroke-width="7" stroke-linecap="round" d="M-26 4V20M-16 4V22M16 4V22M26 4V20"/>',
          '</g></g></g>',
        ]),
        '</g>',
        fireflies(12, LEFT + 60, 780, 330, 171),
        fireflies(12, RIGHT, 800, 330, 181),
      ],
    ),
}
