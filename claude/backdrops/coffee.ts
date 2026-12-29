import { hash } from '../../shared/scene'
import { type Backdrop, HEIGHT, LEFT, RIGHT, WIDTH, at, blur, drawing, fill, linear, lower, many, radial, round, skyline } from './kit'

const LAMPS = ['#ffb45a', '#ff7a5a', '#7ac8e8', '#ffd98a', '#c890e0']

const STYLE = `
${lower('hanging', 265)}
.rain{animation:rain 5s linear infinite}
.rain.far{animation-duration:8s}
.steam{animation:steam 7s ease-in-out infinite}
.lamp{animation:lamp 6s ease-in-out infinite alternate}
@keyframes rain{from{transform:translateY(0)}to{transform:translateY(${HEIGHT}px)}}
@keyframes steam{from{transform:translateY(34px) scaleY(0.8);opacity:0}45%{opacity:0.6}to{transform:translate(8px,-46px) scaleY(1.15);opacity:0}}
@keyframes lamp{from{opacity:0.8}to{opacity:1}}
`

const rain = (count: number, length: number, seed: number) => {
  const drops = (up: number) =>
    many(count, i => `M${round(hash(i, seed) * WIDTH)} ${round(hash(i, seed + 1) * HEIGHT - up)}v${round(length * (0.6 + hash(i, seed + 2)))}`)

  return drops(0) + drops(HEIGHT)
}

export const COFFEE_BACKDROP: Backdrop = {
  alt: 'A cup of coffee by the window of a café, rain over the city outside',
  tint: '#17120f',
  draw: () =>
    drawing(
      STYLE,
      [
        linear('sky', [0, '#0c1424'], [0.6, '#24304a'], [0.85, '#4a4058']),
        linear('wood', [0, '#7a4a2c'], [1, '#2a170e']),
        linear('cup', [0, '#f8f0e2'], [1, '#c8b49a']),
        radial('light', [0, '#ffcf80', 0.6], [0.4, '#ffb050', 0.2], [1, '#ffa040', 0]),
        blur('soft', 7),
        blur('haze', 3),
      ],
      [
        fill('url(#sky)'),
        `<g filter="url(#haze)">${skyline(19, 840, 460, 191, '#1a2238', '#e8b060')}</g>`,
        // The street's lights, out of focus.
        `<g filter="url(#haze)" opacity="0.5">${many(34, i => `<circle cx="${round(hash(i, 201) * WIDTH)}" cy="${round(620 + hash(i, 202) * 190)}" r="${round(12 + hash(i, 203) * 22)}" fill="${LAMPS[i % LAMPS.length]}" opacity="${round(0.3 + hash(i, 204) * 0.5)}"/>`)}</g>`,
        `<g stroke="#c8dcf0" stroke-linecap="round" fill="none"><path class="rain far" stroke-width="1.5" opacity="0.2" d="${rain(60, 26, 211)}"/><path class="rain" stroke-width="2.2" opacity="0.28" d="${rain(34, 44, 221)}"/></g>`,
        // The window's frame.
        `<path fill="#2c1a12" d="M0 0H${WIDTH}V34H0ZM440 0H462V${HEIGHT}H440ZM1138 0H1160V${HEIGHT}H1138ZM0 470H440V484H0ZM1160 470H${WIDTH}V484H1160Z"/>`,
        // A lamp over the counter.
        at(LEFT, 0, [
          '<g class="hanging"><path stroke="#120b08" stroke-width="5" d="M0 -400V176"/><g class="lamp"><circle cy="250" r="280" fill="url(#light)"/></g><path fill="#b8503a" d="M-20 172H20L76 238H-76Z"/><path fill="#ffe6ac" d="M-60 238H60A60 26 0 0 1 -60 238Z"/></g>',
        ]),
        `<rect y="838" width="${WIDTH}" height="162" fill="url(#wood)"/><rect y="832" width="${WIDTH}" height="12" fill="#a0683e"/><path stroke="#1c0f0a" stroke-width="2" opacity="0.4" fill="none" d="M0 890Q400 880 800 892T1600 886M0 946Q500 956 900 944T1600 950"/>`,
        // A plant, and beans that were spilt.
        at(LEFT - 20, 872, [
          '<g fill="#3f7a54"><path d="M0 -84C-70 -110 -96 -160 -92 -206C-46 -190 -10 -150 0 -84Z"/><path d="M0 -84C70 -110 100 -150 98 -196C50 -184 14 -150 0 -84Z"/></g><path fill="#5a9a6a" d="M0 -80C-34 -130 -30 -200 2 -244C34 -200 36 -130 0 -80Z"/><path fill="none" stroke="#2c5a3e" stroke-width="3" d="M0 -80V-220M0 -84C-30 -130 -60 -170 -84 -198M0 -84C36 -124 64 -160 90 -188"/>',
          '<path fill="#c86a44" d="M-50 -84H50L38 0H-38Z"/><path fill="#e08a5e" d="M-56 -96H56V-76H-56Z"/>',
          `${many(7, i => `<g transform="translate(${88 + i * 17} ${8 + ((i * 13) % 26)}) rotate(${i * 47})"><ellipse rx="9" ry="6" fill="#4a2616"/><path stroke="#8a5434" stroke-width="1.5" d="M-7 0Q0 3 7 0"/></g>`)}`,
        ]),
        at(RIGHT, 876, [
          '<ellipse cy="4" rx="140" ry="20" fill="#1c0f0a" opacity="0.5"/><ellipse cy="-4" rx="126" ry="18" fill="#c8b49a"/><ellipse cy="-9" rx="122" ry="16" fill="#f4eadb"/>',
          '<path fill="none" stroke="#dccab0" stroke-width="17" d="M74 -104C130 -112 126 -44 62 -40"/>',
          '<path fill="url(#cup)" d="M-84 -128H84C84 -56 58 -12 34 -8H-34C-58 -12 -84 -56 -84 -128Z"/><ellipse cy="-128" rx="84" ry="18" fill="#fbf5ea"/><ellipse cy="-126" rx="73" ry="13" fill="#5a3018"/><path fill="none" stroke="#c89260" stroke-width="4" d="M-34 -127Q0 -138 32 -127Q0 -116 -34 -127Z"/>',
          '<path fill="#c86a44" d="M0 -48C-26 -66 -22 -88 -8 -86Q0 -84 0 -76Q0 -84 8 -86C22 -88 26 -66 0 -48Z"/>',
          '<g fill="none" stroke="#f4ece4" stroke-width="15" stroke-linecap="round" filter="url(#soft)"><path class="steam" opacity="0.4" d="M-34 -160C-56 -200 -14 -226 -34 -270"/><path class="steam" opacity="0.45" style="animation-delay:-2.4s" d="M2 -164C-20 -210 26 -240 4 -296"/><path class="steam" opacity="0.4" style="animation-delay:-4.8s" d="M38 -160C18 -200 58 -226 38 -270"/></g>',
        ]),
      ],
    ),
}
