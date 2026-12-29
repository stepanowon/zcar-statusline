import { type Backdrop, FIREFLIES, HEIGHT, LEFT, RIGHT, TWINKLE, WIDTH, at, drawing, fill, fireflies, linear, many, radial, stars } from './kit'

/** The seconds for a run after the ball, a rest, and the same back. */
const LAP = 14

// The ball sets off first and bounces past the puppy, which runs after it from
// one side to the other, sits there for a while, and runs back.
const STYLE = `${TWINKLE}${FIREFLIES}
.tail{animation:wag 0.45s ease-in-out infinite alternate}
.head{animation:tilt 2.4s ease-in-out infinite alternate}
.run{animation:run ${LAP}s infinite}
.face{animation:face ${LAP}s step-end infinite}
.sits{animation:sits ${LAP}s step-end infinite}
.runs{opacity:0;animation:runs ${LAP}s step-end infinite}
.gallop{animation:gallop 0.29s ease-in-out infinite alternate}
.leg{animation:stride 0.29s ease-in-out infinite alternate}
.leg.b{animation-direction:alternate-reverse}
.ball{animation:ball ${LAP}s infinite}
.bounce{animation:bounce 0.5s cubic-bezier(0.33,0.67,0.67,1) infinite alternate}
.shade{animation:shade 0.5s cubic-bezier(0.33,0.67,0.67,1) infinite alternate}
@keyframes wag{from{transform:rotate(-14deg)}to{transform:rotate(20deg)}}
@keyframes tilt{from{transform:rotate(-5deg)}to{transform:rotate(6deg)}}
@keyframes run{0%,3%{transform:translateX(-910px);animation-timing-function:cubic-bezier(0.4,0.1,0.65,0.9)}24%,53%{transform:translateX(0);animation-timing-function:cubic-bezier(0.4,0.1,0.65,0.9)}74%,100%{transform:translateX(-910px)}}
@keyframes face{0%{transform:scaleX(1)}53%{transform:scaleX(-1)}100%{transform:scaleX(1)}}
@keyframes sits{0%{opacity:1}3%{opacity:0}24%{opacity:1}53%{opacity:0}74%,100%{opacity:1}}
@keyframes runs{0%{opacity:0}3%{opacity:1}24%{opacity:0}53%{opacity:1}74%,100%{opacity:0}}
@keyframes gallop{from{transform:translateY(0) rotate(4deg)}to{transform:translateY(-13px) rotate(-5deg)}}
@keyframes stride{from{transform:rotate(-42deg)}to{transform:rotate(40deg)}}
@keyframes ball{0%{transform:translateX(-1180px);animation-timing-function:cubic-bezier(0.3,0.2,0.6,1)}21%,50%{transform:translateX(0);animation-timing-function:cubic-bezier(0.3,0.2,0.6,1)}71%,100%{transform:translateX(-1180px)}}
@keyframes bounce{from{transform:translateY(0)}to{transform:translateY(-125px)}}
@keyframes shade{from{transform:scaleX(1);opacity:0.5}to{transform:scaleX(0.6);opacity:0.2}}
`

/** A leg from its hip at `x`; the two on the far side are darker. */
const leg = (x: number, name: string, isFar: boolean) =>
  `<g transform="translate(${x} -36)"><g class="${name}"><path stroke="${isFar ? '#bd7428' : '#e8983e'}" stroke-width="16" stroke-linecap="round" d="M0 0V24"/><path stroke="${isFar ? '#dcccb0' : '#fff4e2'}" stroke-width="15" stroke-linecap="round" d="M1 28H6"/></g></g>`

/** The puppy from its side as it runs, its head to the right. */
const running = [
  '<g class="gallop">',
  leg(-36, 'leg', true), leg(38, 'leg b', true),
  '<g transform="translate(-56 -62)"><path class="tail" fill="none" stroke="#e0903a" stroke-width="18" stroke-linecap="round" d="M0 0C-22 -6 -34 -26 -22 -44"/></g>',
  '<path fill="#e8983e" d="M-64 -44C-68 -72 -42 -80 -8 -76C22 -78 46 -84 56 -66C62 -44 50 -28 32 -28C10 -22 -20 -22 -44 -28C-56 -28 -64 -34 -64 -44Z"/><path fill="#fff4e2" d="M57 -62C60 -42 50 -28 32 -28C22 -25 12 -24 2 -24C26 -32 40 -46 57 -62Z"/>',
  leg(-46, 'leg', false), leg(28, 'leg b', false),
  '<path fill="none" stroke="#d03a44" stroke-width="10" stroke-linecap="round" d="M34 -80Q44 -64 60 -62"/>',
  '<path fill="#c0702a" d="M36 -104L26 -146L60 -124ZM64 -126L84 -152L88 -112Z"/><path fill="#f8c8a8" d="M40 -114L34 -134L52 -123Z"/>',
  '<path fill="#e8983e" d="M64 -132C90 -132 100 -112 98 -96C94 -76 78 -68 62 -68C44 -68 30 -80 30 -98C30 -118 42 -132 64 -132Z"/>',
  '<path fill="#fff4e2" d="M78 -106C96 -110 116 -102 116 -90C116 -76 98 -70 82 -70C70 -70 62 -76 64 -88C66 -98 70 -104 78 -106Z"/><path fill="#ee7a86" d="M82 -76H98V-64A8 9 0 0 1 82 -64Z"/><path fill="none" stroke="#241820" stroke-width="3" stroke-linecap="round" d="M74 -82Q90 -70 108 -80"/>',
  '<ellipse cx="112" cy="-97" rx="8" ry="6.5" fill="#241820"/><circle cx="73" cy="-108" r="6.5" fill="#241820"/><circle cx="75" cy="-110.5" r="2.2" fill="#ffffff"/>',
  '</g>',
].join('')

export const PUPPY_BACKDROP: Backdrop = {
  alt: 'A puppy running after a bouncing ball past its kennel, in a garden at dusk',
  tint: '#17141c',
  // Where it sits, the ball on the ground, as it is at each full second.
  rest: { lap: LAP, start: 5, spans: [4, 5, 6, 7, 11, 12, 13, 14].map(at => [at, at]) },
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
        at(LEFT - 40, 858, [
          '<ellipse cy="4" rx="140" ry="14" fill="#0c1a14" opacity="0.6"/><path fill="#a8623c" d="M-92 0V-104L0 -168L92 -104V0Z"/><path stroke="#7a4228" stroke-width="3" d="M-92 -26H92M-92 -52H92M-92 -78H92M-92 -104H92"/>',
          '<path fill="#2a1822" d="M-42 0V-56A42 42 0 0 1 42 -56V0Z"/><ellipse cy="-20" rx="38" ry="56" fill="url(#light)"/><path fill="none" stroke="#c23b44" stroke-width="20" stroke-linejoin="round" stroke-linecap="round" d="M-116 -92L0 -176L116 -92"/>',
          '<path fill="#f4e4c0" d="M-26 -132H26V-110H-26Z"/><g fill="#8a4a30"><path d="M-12 -124H12V-118H-12Z"/><circle cx="-13" cy="-124" r="4"/><circle cx="-13" cy="-118" r="4"/><circle cx="13" cy="-124" r="4"/><circle cx="13" cy="-118" r="4"/></g>',
          '<ellipse cy="10" rx="120" ry="24" fill="url(#light)"/><path fill="#5a7ab0" d="M46 34L54 12H106L114 34Z"/>',
        ], 0.88),
        // The puppy, which sits or runs.
        at(RIGHT - 40, 896, [
          '<g class="run"><ellipse cy="4" rx="78" ry="10" fill="#0c1a14" opacity="0.6"/>',
          `<g class="face"><g class="runs">${running}</g></g><g class="sits">`,
          '<g transform="translate(40 -24)"><path class="tail" fill="none" stroke="#e0903a" stroke-width="20" stroke-linecap="round" d="M0 0C28 -2 42 -22 34 -48"/></g>',
          '<path fill="#e8983e" d="M-50 0C-60 -54 -40 -104 0 -106C40 -104 60 -54 50 0Z"/><path fill="#fff4e2" d="M-22 -4C-30 -46 -20 -88 0 -90C20 -88 30 -46 22 -4Z"/>',
          '<path fill="#fff4e2" d="M-40 2Q-40 -17 -21 -17T-3 2ZM3 2Q3 -17 21 -17T40 2Z"/>',
          '<path fill="none" stroke="#d03a44" stroke-width="11" stroke-linecap="round" d="M-32 -94Q0 -76 32 -94"/><circle cy="-78" r="8" fill="#ffd060"/>',
          '<g transform="translate(0 -100)"><g class="head">',
          '<path fill="#c0702a" d="M-46 -36L-52 -98L-14 -74ZM46 -36L52 -98L14 -74Z"/><path fill="#f8c8a8" d="M-41 -54L-45 -82L-26 -70ZM41 -54L45 -82L26 -70Z"/>',
          '<path fill="#e8983e" d="M0 -82C36 -82 54 -58 52 -34C50 -8 26 4 0 4C-26 4 -50 -8 -52 -34C-54 -58 -36 -82 0 -82Z"/><path fill="#fff4e2" d="M0 -46C18 -46 36 -28 34 -14C30 0 16 4 0 4C-16 4 -30 0 -34 -14C-36 -28 -18 -46 0 -46Z"/>',
          '<circle cx="-22" cy="-44" r="7" fill="#241820"/><circle cx="22" cy="-44" r="7" fill="#241820"/><circle cx="-20" cy="-47" r="2.5" fill="#ffffff"/><circle cx="24" cy="-47" r="2.5" fill="#ffffff"/>',
          '<ellipse cy="-27" rx="9" ry="7" fill="#241820"/><path fill="#ee7a86" d="M-9 -9H9V2A9 10 0 0 1 -9 2Z"/><path fill="none" stroke="#241820" stroke-width="3" stroke-linecap="round" d="M0 -20V-12M-15 -13Q-7 -5 0 -12Q7 -5 15 -13"/>',
          '</g></g></g></g>',
        ]),
        at(RIGHT + 88, 904, [
          '<g class="ball"><ellipse class="shade" cy="4" rx="28" ry="6" fill="#0c1a14" opacity="0.5"/>',
          '<g class="bounce"><circle cy="-23" r="23" fill="#4ab0d8"/><path fill="none" stroke="#f4fbff" stroke-width="5" d="M-20 -34Q0 -20 20 -34M-20 -12Q0 -26 20 -12"/></g></g>',
        ]),
        fireflies(9, LEFT, 720, 300, 131),
        fireflies(9, RIGHT, 700, 300, 141),
      ],
    ),
}
