import { type Backdrop, FIREFLIES, HEIGHT, LEFT, RIGHT, TWINKLE, WIDTH, at, drawing, fill, fireflies, linear, many, radial, stars } from './kit'

const STYLE = `${TWINKLE}${FIREFLIES}
.tail{animation:wag 1.1s ease-in-out infinite alternate}
.head{animation:tilt 4s ease-in-out infinite alternate}
.ball{animation:bounce 1.3s cubic-bezier(0.3,0,0.7,1) infinite alternate}
.shade{animation:shade 1.3s cubic-bezier(0.3,0,0.7,1) infinite alternate}
@keyframes wag{from{transform:rotate(-14deg)}to{transform:rotate(20deg)}}
@keyframes tilt{from{transform:rotate(-5deg)}to{transform:rotate(6deg)}}
@keyframes bounce{from{transform:translateY(0)}to{transform:translateY(-110px)}}
@keyframes shade{from{transform:scaleX(1);opacity:0.5}to{transform:scaleX(0.6);opacity:0.2}}
`

export const PUPPY_BACKDROP: Backdrop = {
  alt: 'A puppy with its ball beside a kennel, in a garden at dusk',
  tint: '#17141c',
  draw: () =>
    drawing(
      STYLE,
      [
        linear('sky', [0, '#101534'], [0.5, '#46356a'], [0.75, '#c0637a'], [0.88, '#f0a070']),
        linear('grass', [0, '#2f5a40'], [1, '#12281f']),
        radial('light', [0, '#ffcf80', 0.55], [1, '#ffb050', 0]),
      ],
      [
        fill('url(#sky)'),
        stars(60, 380),
        '<path fill="#54406e" d="M0 720Q200 610 460 690T900 660T1300 690T1600 640V1000H0Z"/>',
        '<path fill="#3a3558" d="M0 760Q300 690 640 750T1200 730T1600 750V1000H0Z"/>',
        // The fence.
        `<path fill="#b8a4b4" opacity="0.8" d="${many(40, i => `M${i * 41 + 4} 822V738L${i * 41 + 18} 722L${i * 41 + 32} 738V822Z`)}M0 754H${WIDTH}V764H0ZM0 792H${WIDTH}V802H0Z"/>`,
        `<path fill="url(#grass)" d="M0 814Q400 796 800 816T${WIDTH} 808V${HEIGHT}H0Z"/>`,
        `<path stroke="#4a8058" stroke-width="3" stroke-linecap="round" fill="none" d="${many(54, i => `M${(i * 173) % 1600} ${846 + ((i * 67) % 130)}l-5 -14m5 14l1 -17m-1 17l7 -12`)}"/>`,
        // The kennel, a lamp in it.
        at(LEFT, 880, [
          '<ellipse cy="4" rx="140" ry="14" fill="#0c1a14" opacity="0.6"/><path fill="#a8623c" d="M-92 0V-104L0 -168L92 -104V0Z"/><path stroke="#7a4228" stroke-width="3" d="M-92 -26H92M-92 -52H92M-92 -78H92M-92 -104H92"/>',
          '<path fill="#2a1822" d="M-42 0V-56A42 42 0 0 1 42 -56V0Z"/><ellipse cy="-20" rx="38" ry="56" fill="url(#light)"/><path fill="none" stroke="#c23b44" stroke-width="20" stroke-linejoin="round" stroke-linecap="round" d="M-116 -92L0 -176L116 -92"/>',
          '<path fill="#f4e4c0" d="M-26 -132H26V-110H-26Z"/><g fill="#8a4a30"><path d="M-12 -124H12V-118H-12Z"/><circle cx="-13" cy="-124" r="4"/><circle cx="-13" cy="-118" r="4"/><circle cx="13" cy="-124" r="4"/><circle cx="13" cy="-118" r="4"/></g>',
          '<ellipse cy="10" rx="120" ry="24" fill="url(#light)"/><path fill="#5a7ab0" d="M46 34L54 12H106L114 34Z"/>',
        ]),
        // The puppy, sitting.
        at(RIGHT - 30, 886, [
          '<ellipse cy="4" rx="78" ry="10" fill="#0c1a14" opacity="0.6"/>',
          '<g transform="translate(40 -24)"><path class="tail" fill="none" stroke="#e0903a" stroke-width="20" stroke-linecap="round" d="M0 0C28 -2 42 -22 34 -48"/></g>',
          '<path fill="#e8983e" d="M-50 0C-60 -54 -40 -104 0 -106C40 -104 60 -54 50 0Z"/><path fill="#fff4e2" d="M-22 -4C-30 -46 -20 -88 0 -90C20 -88 30 -46 22 -4Z"/>',
          '<path fill="#fff4e2" d="M-40 2Q-40 -17 -21 -17T-3 2ZM3 2Q3 -17 21 -17T40 2Z"/>',
          '<path fill="none" stroke="#d03a44" stroke-width="11" stroke-linecap="round" d="M-32 -94Q0 -76 32 -94"/><circle cy="-78" r="8" fill="#ffd060"/>',
          '<g transform="translate(0 -100)"><g class="head">',
          '<path fill="#c0702a" d="M-46 -36L-52 -98L-14 -74ZM46 -36L52 -98L14 -74Z"/><path fill="#f8c8a8" d="M-41 -54L-45 -82L-26 -70ZM41 -54L45 -82L26 -70Z"/>',
          '<path fill="#e8983e" d="M0 -82C36 -82 54 -58 52 -34C50 -8 26 4 0 4C-26 4 -50 -8 -52 -34C-54 -58 -36 -82 0 -82Z"/><path fill="#fff4e2" d="M0 -46C18 -46 36 -28 34 -14C30 0 16 4 0 4C-16 4 -30 0 -34 -14C-36 -28 -18 -46 0 -46Z"/>',
          '<circle cx="-22" cy="-44" r="7" fill="#241820"/><circle cx="22" cy="-44" r="7" fill="#241820"/><circle cx="-20" cy="-47" r="2.5" fill="#ffffff"/><circle cx="24" cy="-47" r="2.5" fill="#ffffff"/>',
          '<ellipse cy="-27" rx="9" ry="7" fill="#241820"/><path fill="#ee7a86" d="M-9 -9H9V2A9 10 0 0 1 -9 2Z"/><path fill="none" stroke="#241820" stroke-width="3" stroke-linecap="round" d="M0 -20V-12M-15 -13Q-7 -5 0 -12Q7 -5 15 -13"/>',
          '</g></g>',
        ]),
        at(RIGHT + 92, 894, [
          '<ellipse class="shade" cy="4" rx="28" ry="6" fill="#0c1a14" opacity="0.5"/>',
          '<g class="ball"><circle cy="-23" r="23" fill="#4ab0d8"/><path fill="none" stroke="#f4fbff" stroke-width="5" d="M-20 -34Q0 -20 20 -34M-20 -12Q0 -26 20 -12"/></g>',
        ]),
        fireflies(9, LEFT, 720, 300, 131),
        fireflies(9, RIGHT, 700, 300, 141),
      ],
    ),
}
