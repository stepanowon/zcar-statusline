import { hash } from '../../shared/scene'
import { type Backdrop, HEIGHT, LEFT, RIGHT, WIDTH, at, drawing, fill, linear, lower, many, radial, round } from './kit'

/** The seconds for a rocket to come up from the earth, wait and be gone in space. */
const LAP = 17

// The rocket comes up from below and stays for a while. Then its fire grows, and
// it flies off, smaller and smaller, until it is lost among the stars.
const STYLE = `
${lower('planet', 180)}
${lower('high', 95)}
.pass{animation:pass 60s linear infinite}
.pass.near{animation-duration:28s}
.trip{animation:trip ${LAP}s infinite}
.thrust{animation:thrust ${LAP}s ease-in-out infinite}
.ship{animation:float 6s ease-in-out infinite alternate}
.flame{animation:burn 1.5s ease-in-out infinite alternate}
.flame.b{animation-duration:1.2s}
.moon{animation:float 11s ease-in-out infinite alternate}
@keyframes pass{from{transform:translateY(0)}to{transform:translateY(${HEIGHT}px)}}
@keyframes trip{0%{transform:translate(0,820px) scale(1);opacity:1;animation-timing-function:cubic-bezier(0.2,0.6,0.4,1)}24%,46%{transform:translate(0,0) scale(1);opacity:1;animation-timing-function:cubic-bezier(0.6,0,0.85,0.6)}76%{transform:translate(20px,-440px) scale(0.07);opacity:1;animation-timing-function:ease-out}81%{transform:translate(22px,-462px) scale(0.02);opacity:0;animation-timing-function:step-end}100%{transform:translate(0,820px) scale(1);opacity:0}}
@keyframes thrust{0%{transform:scaleY(1.4)}24%,40%{transform:scaleY(1)}50%,80%{transform:scaleY(1.6)}100%{transform:scaleY(1.4)}}
@keyframes float{from{transform:translateY(-14px)}to{transform:translateY(16px)}}
@keyframes burn{from{transform:scaleY(0.84)}to{transform:scaleY(1.12)}}
`

/** Stars that pass by, once in view and once above it, so they never run out. */
const passing = (count: number, size: number, seed: number, name: string) =>
  `<g class="pass ${name}" fill="#eef2ff">${many(count, i => {
    const x = round(hash(i, seed) * WIDTH)
    const y = round(hash(i, seed + 1) * HEIGHT)
    const r = round(size * (0.6 + hash(i, seed + 2)))

    return `<circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x}" cy="${round(y - HEIGHT)}" r="${r}"/>`
  })}</g>`

export const ROCKET_BACKDROP: Backdrop = {
  alt: 'A rocket leaving the earth, past a planet with a ring, and flying off among the stars',
  tint: '#10101c',
  // While it is still near.
  rest: { lap: LAP, start: 5, spans: [[3, 10.2]] },
  draw: () =>
    drawing(
      STYLE,
      [
        linear('space', [0, '#05050f'], [0.6, '#0d0f2a'], [1, '#1b1840']),
        radial('cloud', [0, '#7a3fa0', 0.38], [1, '#7a3fa0', 0]),
        radial('mist', [0, '#2a6fb0', 0.36], [1, '#2a6fb0', 0]),
        linear('planet', [0, '#f0b070'], [0.5, '#d07a4a'], [1, '#6a3040']),
        linear('earth', [0, '#4a9ad8'], [0.3, '#1f5a94'], [1, '#0a1a3a']),
        radial('light', [0, '#ff9a3c', 0.55], [1, '#ff7a1c', 0]),
        linear('fire', [0, '#ffd060'], [0.5, '#ff7a24'], [1, '#e03a14', 0]),
      ],
      [
        fill('url(#space)'),
        '<ellipse cx="1240" cy="300" rx="460" ry="330" fill="url(#cloud)"/><ellipse cx="300" cy="620" rx="440" ry="320" fill="url(#mist)"/>',
        passing(80, 1.1, 91, 'far'),
        passing(26, 2, 95, 'near'),
        // The planet, half its ring before it.
        '<g class="planet">',
        at(LEFT, 300, [
          '<g transform="rotate(-18)"><path fill="none" stroke="#e8cfa0" stroke-width="12" opacity="0.6" d="M-128 0A128 30 0 0 1 128 0"/><circle r="78" fill="url(#planet)"/><path fill="#8a4a44" opacity="0.4" d="M-74 -24Q0 -6 74 -24L77 -8Q0 12 -77 -8ZM-70 34Q0 52 70 34L62 47Q0 64 -62 47Z"/><path fill="none" stroke="#e8cfa0" stroke-width="12" d="M-128 0A128 30 0 0 0 128 0"/></g>',
        ]),
        '</g><g class="high">',
        at(LEFT + 90, 590, ['<g class="moon"><circle r="30" fill="#b8b8c8"/><g fill="#8f90a6"><circle cx="-9" cy="-8" r="7"/><circle cx="10" cy="6" r="9"/><circle cx="-8" cy="14" r="4"/></g></g>']),
        '</g>',
        `<ellipse cx="800" cy="1500" rx="1500" ry="640" fill="#5ab0f0" opacity="0.16"/><ellipse cx="800" cy="1520" rx="1480" ry="620" fill="url(#earth)"/>`,
        '<g class="high">',
        at(RIGHT, 520, [
          '<g transform="rotate(8)"><g class="trip"><g class="ship">',
          '<ellipse cy="170" rx="120" ry="170" fill="url(#light)"/>',
          '<g transform="translate(0 92)"><g class="thrust"><path class="flame" fill="url(#fire)" d="M-28 0C-40 60 -14 110 0 170C14 110 40 60 28 0Z"/><path class="flame b" fill="#fff0b8" d="M-13 0C-18 34 -6 56 0 88C6 56 18 34 13 0Z"/></g></g>',
          '<path fill="#c8372f" d="M-42 20L-86 84V112L-36 84ZM42 20L86 84V112L36 84Z"/>',
          '<path fill="#e9ebf2" d="M0 -160C46 -112 56 -20 36 84H-36C-56 -20 -46 -112 0 -160Z"/><path fill="#b9bfd0" d="M0 -160C46 -112 56 -20 36 84H12C30 -20 26 -112 0 -160Z"/>',
          '<path fill="#c8372f" d="M0 -160C20 -139 33 -112 40 -82Q0 -70 -40 -82C-33 -112 -20 -139 0 -160Z"/>',
          '<circle cy="-32" r="24" fill="#5a6278"/><circle cy="-32" r="17" fill="#7ad0f0"/><path fill="none" stroke="#e8fbff" stroke-width="4" stroke-linecap="round" d="M-9 -36A10 10 0 0 1 -1 -42"/>',
          '<path fill="#5a6278" d="M-30 84H30L24 98H-24Z"/><path fill="#a82a26" d="M-5 28H5V96H-5Z"/>',
          '</g></g></g>',
        ]),
        '</g>',
      ],
    ),
}
