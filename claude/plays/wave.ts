import { hash } from '../../shared/scene'
import { WAVE } from '../../shared/wave'
import { type Draw, HEAT, type Paints, type Play } from './kit'

const DOLPHIN = [
  '       HH           ',
  '       HHH          ',
  '     HHHHHHHHH      ',
  '   HHHHHHHHHHHHH    ',
  '  HHHHHHHHHHHKHHH   ',
  ' HHHHHHWWWWWWWHHHHHH',
  ' HHH  SSWWWWWWWW    ',
  'HHHH   SS           ',
  'H  H                ',
]
const DOLPHIN_PAINTS: Paints = {
  H: [0x8c, 0xa4, 0xc4],
  S: [0x6c, 0x84, 0xa8],
  W: [0xec, 0xf4, 0xff],
  K: [0x1c, 0x22, 0x38],
}

/** The sea of the status line rolls along, and a dolphin leaps out of it. */
const surf: Draw = (stage, time) => {
  const { columns, height } = stage
  const beat = time * 0.4
  const age = beat % 1
  const isBack = Math.floor(beat) % 2 === 1
  const start = hash(Math.floor(beat), 3) * Math.max(1, columns - 50)
  const x = Math.floor(start + 30 * (isBack ? 1 - age : age))
  stage.sprite(DOLPHIN, x, Math.round(-DOLPHIN.length + height * Math.sin(age * Math.PI)), DOLPHIN_PAINTS, isBack)
  const sea = WAVE.at({ time, heat: HEAT })
  // A longer swell than there, on so wide a sea.
  for (let up = 0; up < Math.min(height, 7); up++) stage.line(up, column => sea(column * 0.6, up + 0.5))
}

export const WAVE_PLAY: Play = {
  draw: surf,
  holes: [DOLPHIN_PAINTS.K, DOLPHIN_PAINTS.S],
}
