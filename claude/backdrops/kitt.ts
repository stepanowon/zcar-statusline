import { type Backdrop, HEIGHT, LEFT, RIGHT, TWINKLE, WIDTH, at, crescent, drawing, fill, linear, radial, stars } from './kit'

const STYLE = `${TWINKLE}
.eye{animation:eye 2.4s ease-in-out infinite alternate}
@keyframes eye{from{transform:translateX(-46px)}to{transform:translateX(46px)}}
`

export const KITT_BACKDROP: Backdrop = {
  alt: 'A black car with a red light in its nose on a desert road at night',
  tint: '#14121a',
  draw: () =>
    drawing(
      STYLE,
      [
        linear('sky', [0, '#070a1c'], [0.45, '#1c1c40'], [0.68, '#64375a'], [0.78, '#b4583f']),
        linear('sand', [0, '#3a2430'], [1, '#150d14']),
        linear('road', [0, '#2b2a33'], [1, '#121217']),
        linear('glass', [0, '#41536e'], [1, '#141a26']),
        linear('hood', [0, '#2a2c35'], [0.35, '#101116'], [1, '#08090c']),
        radial('light', [0, '#ff2a20', 0.7], [1, '#ff2a20', 0]),
        radial('spot', [0, '#ffe0d8'], [0.3, '#ff4a38'], [1, '#ff1c10', 0]),
      ],
      [
        fill('url(#sky)'),
        stars(100, 520),
        crescent(1270, 170),
        '<path fill="#4b2a48" d="M0 742V640H60L84 566H250L276 640H420L520 742ZM1120 742L1180 660H1236L1256 590H1400L1424 650H1600V742Z"/>',
        '<path fill="#33203a" d="M0 760L160 700L420 742L700 716L980 744L1300 704L1600 740V800H0Z"/>',
        `<rect y="750" width="${WIDTH}" height="${HEIGHT - 750}" fill="url(#sand)"/>`,
        `<path fill="url(#road)" d="M0 846H${WIDTH}V956H0Z"/>`,
        `<path stroke="#d9b45a" stroke-width="5" stroke-dasharray="70 50" opacity="0.8" d="M0 936H${WIDTH}"/>`,
        `<path stroke="#6a6470" stroke-width="3" opacity="0.7" d="M0 848H${WIDTH}"/>`,
        // A cactus and a road sign.
        at(LEFT - 50, 838, [
          '<g fill="none" stroke="#1d3a30" stroke-linecap="round" stroke-width="30"><path d="M0 0V-190"/><path stroke-width="20" d="M0 -70H-48V-124M0 -96H46V-150"/></g>',
          '<path stroke="#2f5a48" stroke-width="3" fill="none" d="M-6 -4V-188M6 -4V-188"/>',
        ]),
        at(LEFT + 90, 838, [
          '<path stroke="#8b8791" stroke-width="7" d="M0 0V-100"/>',
          '<path fill="#e0a83a" stroke="#2a2118" stroke-width="4" d="M0 -174L40 -134L0 -94L-40 -134Z"/>',
          '<path fill="none" stroke="#2a2118" stroke-width="7" stroke-linecap="round" d="M-8 -116C-8 -134 10 -134 8 -152"/>',
        ]),
        // The car, from the front.
        at(RIGHT, 900, [
          '<ellipse cy="4" rx="190" ry="26" fill="url(#light)"/><ellipse cy="2" rx="134" ry="11" fill="#050507"/>',
          '<path fill="#050507" d="M-116 -40H-80V2H-116ZM80 -40H116V2H80Z"/>',
          '<path fill="#0c0d12" d="M-78 -92L-52 -142Q0 -150 52 -142L78 -92Z"/>',
          '<path fill="url(#glass)" d="M-66 -94L-46 -134Q0 -141 46 -134L66 -94Z"/>',
          '<path fill="url(#hood)" stroke="#3a3d48" stroke-width="2" d="M-126 -26V-66Q-122 -90 -86 -98Q0 -108 86 -98Q122 -90 126 -66V-26Q126 -14 112 -14H-112Q-126 -14 -126 -26Z"/>',
          '<path fill="none" stroke="#343741" stroke-width="2" d="M-54 -100L-68 -72M54 -100L68 -72"/>',
          '<rect x="-76" y="-70" width="152" height="14" rx="6" fill="#250508"/>',
          '<g class="eye"><ellipse cy="-63" rx="66" ry="34" fill="url(#light)"/><ellipse cy="-63" rx="30" ry="6" fill="url(#spot)"/></g>',
          '<path fill="#191b22" d="M-112 -48H112V-28H-112Z"/>',
          '<path fill="#ffcf7a" d="M-106 -45H-80V-32H-106ZM80 -45H106V-32H80Z"/>',
          '<rect x="-24" y="-46" width="48" height="16" rx="2" fill="#d8d2b8"/>',
        ], 1.05),
      ],
    ),
}
