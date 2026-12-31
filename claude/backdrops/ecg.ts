import { BESIDE, type Backdrop, TWINKLE, WIDTH, at, beside, crescent, drawing, fill, linear, many, radial, round, skyline, stars } from './kit'

/** The columns of the screen from one beat to the next, and the seconds between them. */
const PITCH = 130
const BEAT = 1.6
/** One beat of the trace, which starts at `x`. */
const beatAt = (x: number) => `L${x + 24} 0Q${x + 33} -15 ${x + 42} 0L${x + 52} 0L${x + 57} 9L${x + 66} -78L${x + 75} 34L${x + 81} 0L${x + 92} 0Q${x + 104} -24 ${x + 116} 0L${x + PITCH} 0`

const STYLE = `${TWINKLE}${BESIDE}
.paper{animation:paper ${BEAT}s linear infinite}
.heart{animation:heart ${BEAT}s ease-in-out infinite}
.breath{animation:breath 3.4s ease-in-out infinite alternate}
.drip{animation:drip 4s ease-in infinite}
.doze{animation:doze 7.5s linear infinite}
.glow{animation:glow 4s ease-in-out infinite alternate}
@keyframes paper{from{transform:translateX(0)}to{transform:translateX(-${PITCH}px)}}
@keyframes heart{0%,to{transform:scale(1)}35%{transform:scale(1.22)}70%{transform:scale(1)}}
@keyframes breath{from{transform:scaleY(1)}to{transform:scaleY(1.05)}}
@keyframes drip{0%{transform:translateY(0);opacity:0}30%{transform:translateY(3px);opacity:0.9}70%{transform:translateY(26px);opacity:0.9}to{transform:translateY(30px);opacity:0}}
@keyframes doze{from{transform:translate(0,0) scale(0.5);opacity:0}25%{opacity:0.85}70%{opacity:0.7}to{transform:translate(60px,-120px) scale(1.25);opacity:0}}
@keyframes glow{from{opacity:0.7}to{opacity:1}}
`

const HEART = 'M0 14C-26 -4 -20 -22 -9 -22C-3 -22 0 -17 0 -14C0 -17 3 -22 9 -22C20 -22 26 -4 0 14Z'

export const ECG_BACKDROP: Backdrop = {
  alt: 'A teddy bear asleep in a hospital bed at night, and a monitor that shows the beat of its heart',
  tint: '#111a22',
  draw: () => drawing(STYLE, [
    linear('wall', [0, '#16222e'], [1, '#22323e']),
    linear('floor', [0, '#1c2a34'], [1, '#0f1820']),
    linear('night', [0, '#0a1230'], [1, '#2c3a6a']),
    linear('quilt', [0, '#5c9cc0'], [1, '#33617f']),
    linear('screen', [0, '#07201e'], [1, '#04120f']),
    linear('case', [0, '#dfe6ea'], [1, '#93a2ac']),
    radial('shine', [0, '#3ce888', 0.34], [0.5, '#2cb878', 0.1], [1, '#2cb878', 0]),
    radial('moonlight', [0, '#dfe6ff', 0.35], [1, '#dfe6ff', 0]),
    '<linearGradient id="fade"><stop offset="0" stop-color="#04120f"/><stop offset="0.35" stop-color="#04120f" stop-opacity="0"/></linearGradient>',
    '<clipPath id="glass"><rect x="-128" y="-86" width="256" height="172" rx="8"/></clipPath><clipPath id="pane"><rect width="420" height="330"/></clipPath>',
  ], [
    fill('url(#wall)'),
    `<path fill="url(#floor)" d="M0 850H${WIDTH}V1000H0Z"/><path fill="#33454f" d="M0 838H${WIDTH}V852H0Z"/><path fill="#1a2832" d="M0 640H${WIDTH}V646H0Z"/>`,
    // The window, with the town asleep under the moon.
    at(560, 250, [
      `<g clip-path="url(#pane)"><rect width="420" height="330" fill="url(#night)"/>${at(0, 0, [stars(90, 220)])}<circle cx="300" cy="90" r="110" fill="url(#moonlight)"/>${crescent(300, 90)}${at(0, 0, [skyline(30, 330, 130, 21, '#141c38', '#ffd98a')])}</g>`,
      '<path fill="none" stroke="#4c606c" stroke-width="14" d="M-7 -7H427V337H-7ZM210 -7V337"/><path fill="#5c727e" d="M-30 337H450V353H-30Z"/>',
    ]),
    beside('left', 860, [
      // The drip on its pole.
      '<path fill="#6c7e8a" d="M142 -420H150V30H142ZM112 -420H180V-413H112ZM112 30H180V38H112Z"/><path fill="#a8d4e8" opacity="0.55" d="M112 -404H144V-330Q128 -312 112 -330Z"/><path fill="#5cb0dc" opacity="0.7" d="M112 -372H144V-330Q128 -312 112 -330Z"/><rect x="121" y="-314" width="14" height="40" rx="5" fill="#a8d4e8" opacity="0.4"/><circle class="drip" cx="128" cy="-308" r="3.4" fill="#d4f0ff"/><path fill="none" stroke="#a8d4e8" stroke-width="3" opacity="0.6" d="M128 -274C128 -190 60 -220 10 -170S-30 -130 -34 -112"/>',
      // The bed, and the bear in it.
      '<path fill="#8a9aa6" d="M-214 -190Q-214 -204 -200 -204T-186 -190V40H-214ZM172 -96H190V40H172Z"/><path fill="#6c7c88" d="M-200 -34H180V-10H-200Z"/><path fill="#dfe6ea" d="M-190 -74H176V-34H-190Z"/>',
      '<path fill="#f4f6f8" d="M-184 -134C-190 -160 -80 -166 -72 -134C-66 -96 -76 -74 -92 -72H-172C-186 -80 -182 -104 -184 -134Z"/>',
      '<g fill="#b47c48"><circle cx="-160" cy="-184" r="19"/><circle cx="-88" cy="-184" r="19"/><ellipse cx="-124" cy="-146" rx="55" ry="48"/></g><g fill="#e8bc88"><circle cx="-160" cy="-184" r="10"/><circle cx="-88" cy="-184" r="10"/><ellipse cx="-122" cy="-132" rx="24" ry="18"/></g><path fill="#4c2c1c" d="M-131 -144H-113Q-114 -134 -122 -132Q-130 -134 -131 -144Z"/><path fill="none" stroke="#4c2c1c" stroke-width="4" stroke-linecap="round" d="M-122 -132V-125M-131 -122Q-122 -114 -113 -122M-156 -150Q-148 -142 -140 -150M-106 -150Q-98 -142 -90 -150"/><g transform="rotate(-24 -146 -176)"><rect x="-166" y="-182" width="40" height="13" rx="6" fill="#f6dcc0"/><rect x="-152" y="-180" width="12" height="9" fill="#e0b890"/></g>',
      `<g transform="translate(0 -36)"><g class="breath"><path fill="url(#quilt)" d="M-96 0C-104 -50 -84 -84 -40 -88C20 -96 60 -74 110 -70C152 -66 182 -50 182 0Z"/><path fill="#f4f6f8" d="M-96 0C-104 -50 -84 -84 -40 -88L-22 -89C-66 -76 -78 -44 -70 0Z"/><g fill="#ffffff" opacity="0.28"><path transform="translate(20 -40) scale(0.8)" d="${HEART}"/><path transform="translate(86 -32) scale(0.8)" d="${HEART}"/><path transform="translate(146 -26) scale(0.7)" d="${HEART}"/><path transform="translate(-30 -30) scale(0.7)" d="${HEART}"/></g></g></g><ellipse cx="-50" cy="-104" rx="32" ry="17" transform="rotate(24 -50 -104)" fill="#b47c48"/>`,
      // Its lead runs off to the monitor.
      '<path fill="none" stroke="#7c94a0" stroke-width="3" d="M-36 -98C20 -130 60 -60 200 -6S420 34 1300 34"/>',
      `<g fill="#cfe0ff" font-family="system-ui, sans-serif" font-size="34" font-weight="700">${many(3, i => at(-70, -210, [`<text class="doze" style="animation-delay:${round(-i * 2.5)}s">z</text>`]))}</g>`,
    ]),
    beside('right', 634, [
      at(0, 0, [
        '<circle class="glow" r="400" fill="url(#shine)"/>',
        // The stand, the case and the screen in it.
        '<path fill="#5c6c78" d="M-7 110H7V268H-7ZM-84 268Q0 246 84 268V280H-84Z"/><g fill="#26323a"><circle cx="-70" cy="286" r="10"/><circle cx="70" cy="286" r="10"/></g>',
        '<rect x="-150" y="-108" width="300" height="236" rx="18" fill="url(#case)"/><rect x="-134" y="-92" width="268" height="184" rx="12" fill="#1c262c"/><rect x="-128" y="-86" width="256" height="172" rx="8" fill="url(#screen)"/>',
        `<g clip-path="url(#glass)"><path stroke="#1a4a42" stroke-width="1" opacity="0.6" d="${many(8, i => `M${-112 + i * 32} -86V86`)}${many(5, i => `M-128 ${-64 + i * 32}H128`)}"/>`,
        `<g transform="translate(0 34)"><g class="paper"><path fill="none" stroke="#3ce888" stroke-opacity="0.25" stroke-width="10" stroke-linejoin="round" d="M-140 0${many(4, i => beatAt(-140 + i * PITCH))}"/><path fill="none" stroke="#5cf8a4" stroke-width="3.6" stroke-linejoin="round" d="M-140 0${many(4, i => beatAt(-140 + i * PITCH))}"/></g></g><rect x="-128" y="-86" width="256" height="172" fill="url(#fade)"/></g>`,
        `<g transform="translate(-98 -54)"><path class="heart" fill="#ff5470" d="${HEART}"/></g><text x="-70" y="-46" font-family="system-ui, sans-serif" font-size="28" font-weight="700" fill="#5cf8a4">zcar</text>`,
        '<g fill="#6c7c88"><circle cx="-112" cy="110" r="6"/><circle cx="-90" cy="110" r="6"/><rect x="40" y="105" width="80" height="10" rx="5"/></g><circle cx="-134" cy="110" r="5" fill="#3ce888"/>',
      ], 0.86),
    ]),
  ]),
}
