import { hash } from '../../shared/scene'
import { type Backdrop, LEFT, RIGHT, TWINKLE, WIDTH, at, blur, crescent, drawing, fill, linear, lower, many, radial, round, stars } from './kit'

/** Seconds from one turn of the glass to the next. */
const LAP = 44

// The sand is a block in each bulb that sinks or rises, and the bulb cuts it to
// its shape. Turned over, the pile below lies as the sand above does at first.
const STYLE = `${TWINKLE}
${lower('moon', 230)}
.turn{animation:turn ${LAP}s ease-in-out infinite}
.above{animation:above ${LAP}s linear infinite}
.pile{animation:pile ${LAP}s linear infinite}
.stream{animation:stream ${LAP}s linear infinite}
.grains{animation:grains 1.2s linear infinite}
.glow{animation:glow 5s ease-in-out infinite alternate}
.drift{animation:drift 14s linear infinite}
.walk{animation:walk 160s linear infinite}
.step{animation:step 1.6s ease-in-out infinite alternate}
@keyframes turn{0%,90%{transform:translateY(0) rotate(0deg)}92%{transform:translateY(-56px) rotate(0deg)}98%{transform:translateY(-56px) rotate(180deg)}to{transform:translateY(0) rotate(180deg)}}
@keyframes above{from{transform:translateY(0)}4%{transform:translateY(62px)}88%,to{transform:translateY(222px)}}
@keyframes pile{0%,5%{transform:translateY(172px)}88%,to{transform:translateY(0)}}
@keyframes stream{0%,3%{opacity:0}6%,85%{opacity:1}88%,to{opacity:0}}
@keyframes grains{from{transform:translateY(-48px)}to{transform:translateY(0)}}
@keyframes glow{from{opacity:0.7}to{opacity:1}}
@keyframes drift{from{transform:translateX(-260px);opacity:0}25%,70%{opacity:0.5}to{transform:translateX(300px);opacity:0}}
@keyframes walk{from{transform:translateX(-160px)}to{transform:translateX(1760px)}}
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

/** What still stands of a column, leaning by some degrees. */
const column = (x: number, height: number, lean: number) =>
  `<g transform="translate(${x} 0) rotate(${lean})"><path fill="url(#stone)" d="M-26 20V${-height}L-14 ${-height - 9}L-2 ${-height + 4}L12 ${-height - 12}L26 ${-height}V20Z"/><path stroke="#39344a" stroke-width="3" opacity="0.6" d="M-13 10V${-height + 6}M0 10V${-height + 8}M13 10V${-height + 6}"/></g>`

export const HOURGLASS_BACKDROP: Backdrop = {
  alt: 'A great hourglass in a desert under the moon, camels passing by far off',
  tint: '#15131c',
  // Not while it turns, nor right after, as the sand settles.
  rest: { lap: LAP, start: 12, spans: [[4, 38]] },
  draw: () =>
    drawing(
      STYLE,
      [
        linear('sky', [0, '#080c22'], [0.5, '#1c2450'], [0.82, '#5a4470'], [1, '#a0647a']),
        linear('far', [0, '#5c4866'], [1, '#33294a']),
        linear('mid', [0, '#7c5a5c'], [1, '#352840']),
        linear('near', [0, '#b8804e'], [0.35, '#6e4a42'], [1, '#241a28']),
        linear('stone', [0, '#a08c8c'], [1, '#4c4256']),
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
        `<g class="moon">${at(LEFT, 250, ['<circle r="190" fill="url(#moonlight)"/>'])}${crescent(LEFT, 250)}</g>`,
        `<path fill="url(#far)" d="M0 730Q180 640 380 700T800 690Q1000 620 1200 700T${WIDTH} 660V1000H0Z"/>`,
        `<g class="walk"><g fill="#1c1630" transform="translate(0 722)">${many(3, i => camel(-i * 78, -i * 0.5))}</g></g>`,
        `<path fill="url(#mid)" d="M0 790Q260 700 560 770Q760 812 960 760Q1250 690 ${WIDTH} 790V1000H0Z"/>`,
        // What is left of a temple.
        at(LEFT, 862, [
          column(-120, 150, -3),
          column(-20, 232, 0),
          column(82, 96, 4),
          '<path fill="url(#stone)" transform="translate(150 6) rotate(82)" d="M-22 60V-50H22V60Z"/>',
        ]),
        `<path fill="url(#near)" d="M0 856Q300 810 620 872Q900 918 1130 876Q1360 838 ${WIDTH} 880V1000H0Z"/>`,
        `<path fill="none" stroke="#ffd9a0" stroke-width="2" opacity="0.18" d="M0 906Q300 866 640 918M80 950Q420 910 800 962M900 958Q1200 906 ${WIDTH} 940"/>`,
        // Sand that the wind takes along the ground.
        `<g fill="#ffdca0" filter="url(#soft)">${many(6, i => at(round(hash(i, 301) * WIDTH), round(880 + hash(i, 302) * 90), [`<ellipse class="drift" opacity="0.4" style="animation-delay:${round(-i * 2.3)}s" rx="120" ry="5"/>`]))}</g>`,
        at(
          RIGHT,
          660,
          [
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
            '<path fill="#8a5e48" d="M-230 262Q-130 226 -20 246T220 262Q0 292 -230 262Z"/>',
          ],
          0.86,
        ),
      ],
    ),
}
