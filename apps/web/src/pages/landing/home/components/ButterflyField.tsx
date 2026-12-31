import type { CSSProperties } from 'react'
import { BUTTERFLY_OUTLINE, BUTTERFLY_VIEW_BOX } from '../lib/butterflyShape.ts'
import './ButterflyField.css'

const PER_ROW = 10
const tilts = [-14, 8, -5, 12, -9, 5, -12, 10, -4, 14, 6]

const butterflies = Array.from({ length: 100 }, (_, index) => {
  const row = Math.floor(index / PER_ROW)
  const column = index % PER_ROW
  return {
    '--aside': `${(row % 2) * 24 - 12 + tilts[(index * 3) % tilts.length] * 0.3}%`,
    '--rise': `${tilts[(index * 5) % tilts.length] * 0.8}%`,
    '--tilt': `${tilts[(index * 7) % tilts.length]}deg`,
    '--wait': `${(row + column) * 45}ms`,
    '--pace': `${3.4 + ((index * 13) % 9) * 0.35}s`,
  } as CSSProperties
})

function ButterflyField({ lit }: { lit: number }) {
  return (
    <div aria-hidden className="butterfly-field">
      <svg className="absolute size-0">
        <symbol id="field-butterfly" viewBox={BUTTERFLY_VIEW_BOX}>
          <path d={BUTTERFLY_OUTLINE} />
        </symbol>
      </svg>
      {butterflies.map((style, index) => (
        <span key={index} style={style} className="field-butterfly">
          <svg viewBox="0 0 110 74" className="unlit-butterfly">
            <use href="#field-butterfly" width="110" height="74" />
          </svg>
          <span data-lit={index < lit} className="lit-butterfly" />
        </span>
      ))}
    </div>
  )
}

export default ButterflyField
